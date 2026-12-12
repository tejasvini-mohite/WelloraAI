/* ============================================
   WelloraAI — Database Configuration Layer
   Supports:
   - SQLite via sqlite3 (local development)
   - SQLite via sql.js (Vercel serverless — pure JS, no native bindings)  
   - MySQL (cloud database)
   ============================================ */

require('dotenv').config();

const path = require('path');
const DB_TYPE = (process.env.DB_TYPE || 'sqlite').toLowerCase();

// Auto-detect Vercel environment
const IS_VERCEL = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;

let db;
let dbType = DB_TYPE;
let sqlJsDb = null; // For sql.js in-memory database

// =============================================
// SQLITE SETUP (Local — native sqlite3)
// =============================================
function initSQLite() {
    return new Promise((resolve, reject) => {
        const sqlite3 = require('sqlite3').verbose();
        db = new sqlite3.Database(path.join(__dirname, 'wellora.db'), (err) => {
            if (err) {
                reject(err);
            } else {
                console.log('✅ Connected to SQLite database (local)');
                resolve();
            }
        });
    });
}

// =============================================
// SQL.JS SETUP (Vercel — pure JavaScript SQLite)
// =============================================
async function initSqlJs() {
    const initSqlJsModule = require('sql.js/dist/sql-asm.js');
    const SQL = await initSqlJsModule();
    sqlJsDb = new SQL.Database(); // In-memory database
    console.log('✅ Connected to sql.js in-memory database (Vercel serverless)');
}

// =============================================
// MYSQL SETUP (Cloud)
// =============================================
function initMySQL() {
    return new Promise((resolve, reject) => {
        const mysql = require('mysql2');

        const sslConfig = process.env.DB_SSL === 'true'
            ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
            : false;

        const pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '3306'),
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'wellora_db',
            ssl: sslConfig,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 30000,
            charset: 'utf8mb4'
        });

        db = pool.promise();

        // Test connection
        db.query('SELECT 1')
            .then(() => {
                console.log(`✅ Connected to MySQL cloud database (${process.env.DB_HOST})`);
                resolve();
            })
            .catch((err) => {
                reject(err);
            });
    });
}

// =============================================
// SQL.JS HELPER — wrapper to make sql.js API compatible
// =============================================
function sqlJsRun(sql, params = []) {
    try {
        sqlJsDb.run(sql, params);
        // sql.js doesn't expose lastID directly after run
        // We need to get it separately
        const lastID = sqlJsDb.exec("SELECT last_insert_rowid()");
        const changes = sqlJsDb.getRowsModified();
        return {
            lastID: lastID.length > 0 ? lastID[0].values[0][0] : 0,
            changes: changes
        };
    } catch (err) {
        throw err;
    }
}

function sqlJsGet(sql, params = []) {
    const stmt = sqlJsDb.prepare(sql);
    stmt.bind(params);
    let row = undefined;
    if (stmt.step()) {
        row = stmt.getAsObject();
    }
    stmt.free();
    return row;
}

function sqlJsAll(sql, params = []) {
    const stmt = sqlJsDb.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
        rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
}

// =============================================
// UNIFIED DATABASE API
// =============================================

/**
 * Execute a SQL statement (INSERT, UPDATE, DELETE, CREATE)
 * Returns: { lastID, changes }
 */
function dbRun(sql, params = []) {
    // sql.js mode (Vercel)
    if (IS_VERCEL && dbType === 'sqlite') {
        return Promise.resolve(sqlJsRun(sql, params));
    }

    return new Promise((resolve, reject) => {
        if (dbType === 'sqlite') {
            db.run(sql, params, function (err) {
                if (err) return reject(err);
                resolve({ lastID: this.lastID, changes: this.changes });
            });
        } else {
            // Translate SQLite SQL to MySQL if needed
            const mysqlSql = translateSQL(sql);
            db.execute(mysqlSql, params)
                .then(([result]) => {
                    resolve({ lastID: result.insertId, changes: result.affectedRows });
                })
                .catch(reject);
        }
    });
}

/**
 * Fetch a single row
 * Returns: row object or undefined
 */
function dbGet(sql, params = []) {
    // sql.js mode (Vercel)
    if (IS_VERCEL && dbType === 'sqlite') {
        return Promise.resolve(sqlJsGet(sql, params));
    }

    return new Promise((resolve, reject) => {
        if (dbType === 'sqlite') {
            db.get(sql, params, (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        } else {
            const mysqlSql = translateSQL(sql);
            db.execute(mysqlSql, params)
                .then(([rows]) => {
                    resolve(rows[0] || undefined);
                })
                .catch(reject);
        }
    });
}

/**
 * Fetch all matching rows
 * Returns: array of row objects
 */
function dbAll(sql, params = []) {
    // sql.js mode (Vercel)
    if (IS_VERCEL && dbType === 'sqlite') {
        return Promise.resolve(sqlJsAll(sql, params));
    }

    return new Promise((resolve, reject) => {
        if (dbType === 'sqlite') {
            db.all(sql, params, (err, rows) => {
                if (err) return reject(err);
                resolve(rows || []);
            });
        } else {
            const mysqlSql = translateSQL(sql);
            db.execute(mysqlSql, params)
                .then(([rows]) => {
                    resolve(rows || []);
                })
                .catch(reject);
        }
    });
}

/**
 * Execute multiple statements sequentially (replaces db.serialize)
 * Takes an array of { sql, params } objects
 */
async function dbSerialize(operations) {
    for (const op of operations) {
        try {
            await dbRun(op.sql, op.params || []);
        } catch (err) {
            // Silently ignore "duplicate column" ALTER TABLE errors (migration safety)
            if (err.message && (
                err.message.includes('duplicate column') ||
                err.message.includes('Duplicate column') ||
                err.message.includes('ER_DUP_FIELDNAME')
            )) {
                // Column already exists, skip
            } else {
                console.error('DB serialize error:', err.message);
            }
        }
    }
}

/**
 * Translate SQLite-specific SQL to MySQL-compatible SQL
 */
function translateSQL(sql) {
    if (dbType === 'sqlite') return sql;

    let result = sql;

    // AUTOINCREMENT → AUTO_INCREMENT
    result = result.replace(/AUTOINCREMENT/gi, 'AUTO_INCREMENT');

    // INTEGER PRIMARY KEY AUTOINCREMENT → INT AUTO_INCREMENT PRIMARY KEY
    result = result.replace(
        /INTEGER\s+PRIMARY\s+KEY\s+AUTO_INCREMENT/gi,
        'INT AUTO_INCREMENT PRIMARY KEY'
    );

    // SQLite UPSERT → MySQL ON DUPLICATE KEY UPDATE
    const upsertMatch = result.match(
        /ON\s+CONFLICT\s*\((\w+)\)\s*DO\s+UPDATE\s+SET\s+([\s\S]+?)$/i
    );
    if (upsertMatch) {
        const setClauses = upsertMatch[2]
            .replace(/excluded\./gi, 'VALUES(')
            .replace(/VALUES\((\w+)/g, 'VALUES($1)')
            // Clean up: VALUES(col) format
            .trim();

        // Replace the ON CONFLICT clause with ON DUPLICATE KEY UPDATE
        result = result.replace(
            /ON\s+CONFLICT\s*\(\w+\)\s*DO\s+UPDATE\s+SET\s+[\s\S]+$/i,
            `ON DUPLICATE KEY UPDATE ${setClauses}`
        );
    }

    return result;
}

// =============================================
// TABLE INITIALIZATION
// =============================================
async function initDatabase() {
    if (dbType === 'sqlite') {
        // SQLite table creation (works for both sqlite3 and sql.js)
        const tableOps = [
            {
                sql: `CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    age INTEGER,
                    email TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    parentName TEXT DEFAULT '',
                    parentPhone TEXT DEFAULT '',
                    parentEmail TEXT DEFAULT '',
                    isAnonymous INTEGER DEFAULT 0,
                    isGoogle INTEGER DEFAULT 0,
                    isApple INTEGER DEFAULT 0,
                    createdAt TEXT NOT NULL
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS chat_sessions (
                    id TEXT PRIMARY KEY,
                    userId TEXT NOT NULL,
                    title TEXT DEFAULT 'New Conversation',
                    strikeLevel INTEGER DEFAULT 0,
                    createdAt TEXT NOT NULL,
                    updatedAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS chat_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    sessionId TEXT,
                    text TEXT NOT NULL,
                    isUser INTEGER NOT NULL,
                    sentiment TEXT,
                    emotion TEXT,
                    time TEXT NOT NULL,
                    createdAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (sessionId) REFERENCES chat_sessions(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS login_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    method TEXT DEFAULT 'email',
                    loginAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS alerts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    parentName TEXT,
                    parentPhone TEXT,
                    parentEmail TEXT,
                    alertType TEXT,
                    userName TEXT,
                    userEmail TEXT,
                    timestamp TEXT NOT NULL,
                    status TEXT DEFAULT 'sent',
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS mood_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    mood TEXT NOT NULL,
                    date TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS emotion_log (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    sessionId TEXT,
                    emotion TEXT NOT NULL,
                    confidence REAL DEFAULT 0,
                    messageText TEXT,
                    createdAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (sessionId) REFERENCES chat_sessions(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS session_summaries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    sessionId TEXT UNIQUE NOT NULL,
                    userId TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    dominantEmotion TEXT,
                    emotionBreakdown TEXT,
                    totalMessages INTEGER DEFAULT 0,
                    strikeLevel INTEGER DEFAULT 0,
                    createdAt TEXT NOT NULL,
                    FOREIGN KEY (sessionId) REFERENCES chat_sessions(id) ON DELETE CASCADE,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS study_plans (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    title TEXT NOT NULL,
                    subject TEXT DEFAULT '',
                    description TEXT DEFAULT '',
                    date TEXT NOT NULL,
                    startTime TEXT DEFAULT '',
                    endTime TEXT DEFAULT '',
                    priority TEXT DEFAULT 'medium',
                    status TEXT DEFAULT 'pending',
                    createdAt TEXT NOT NULL,
                    updatedAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS study_sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    planId INTEGER,
                    duration INTEGER DEFAULT 0,
                    completedAt TEXT NOT NULL,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (planId) REFERENCES study_plans(id) ON DELETE SET NULL
                )`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS activity_log (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL,
                    date TEXT NOT NULL,
                    wakeUpTime TEXT,
                    sleepTime TEXT,
                    sleepHours REAL,
                    studyHours REAL,
                    exerciseMinutes INTEGER DEFAULT 0,
                    mealsBreakfast INTEGER DEFAULT 0,
                    mealsLunch INTEGER DEFAULT 0,
                    mealsDinner INTEGER DEFAULT 0,
                    screenTimeHours REAL DEFAULT 0,
                    waterGlasses INTEGER DEFAULT 0,
                    mood TEXT,
                    energyLevel INTEGER DEFAULT 5,
                    overallScore REAL,
                    tips TEXT,
                    createdAt TEXT NOT NULL,
                    UNIQUE(userId, date),
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
                )`
            }
        ];

        await dbSerialize(tableOps);

        // Migration ALTERs (safe to fail if columns already exist)
        await dbSerialize([
            { sql: 'ALTER TABLE chat_history ADD COLUMN sessionId TEXT' },
            { sql: 'ALTER TABLE chat_history ADD COLUMN emotion TEXT' },
            { sql: 'ALTER TABLE users ADD COLUMN isApple INTEGER DEFAULT 0' },
            { sql: 'ALTER TABLE chat_sessions ADD COLUMN strikeLevel INTEGER DEFAULT 0' }
        ]);

    } else {
        // MySQL table creation
        const tableOps = [
            {
                sql: `CREATE TABLE IF NOT EXISTS users (
                    id VARCHAR(50) PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    age INT,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    parentName VARCHAR(255) DEFAULT '',
                    parentPhone VARCHAR(50) DEFAULT '',
                    parentEmail VARCHAR(255) DEFAULT '',
                    isAnonymous TINYINT DEFAULT 0,
                    isGoogle TINYINT DEFAULT 0,
                    isApple TINYINT DEFAULT 0,
                    createdAt VARCHAR(50) NOT NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS chat_sessions (
                    id VARCHAR(50) PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    title VARCHAR(255) DEFAULT 'New Conversation',
                    strikeLevel INT DEFAULT 0,
                    createdAt VARCHAR(50) NOT NULL,
                    updatedAt VARCHAR(50) NOT NULL,
                    INDEX idx_cs_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS chat_history (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    sessionId VARCHAR(50),
                    text TEXT NOT NULL,
                    isUser TINYINT NOT NULL,
                    sentiment VARCHAR(50),
                    emotion VARCHAR(50),
                    time VARCHAR(50) NOT NULL,
                    createdAt VARCHAR(50) NOT NULL,
                    INDEX idx_ch_userId (userId),
                    INDEX idx_ch_sessionId (sessionId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS login_history (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    method VARCHAR(50) DEFAULT 'email',
                    loginAt VARCHAR(50) NOT NULL,
                    INDEX idx_lh_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS alerts (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    parentName VARCHAR(255),
                    parentPhone VARCHAR(50),
                    parentEmail VARCHAR(255),
                    alertType VARCHAR(50),
                    userName VARCHAR(255),
                    userEmail VARCHAR(255),
                    timestamp VARCHAR(50) NOT NULL,
                    status VARCHAR(50) DEFAULT 'sent',
                    INDEX idx_alerts_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS mood_history (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    mood VARCHAR(50) NOT NULL,
                    date VARCHAR(50) NOT NULL,
                    INDEX idx_mh_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS emotion_log (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    sessionId VARCHAR(50),
                    emotion VARCHAR(100) NOT NULL,
                    confidence DOUBLE DEFAULT 0,
                    messageText TEXT,
                    createdAt VARCHAR(50) NOT NULL,
                    INDEX idx_el_userId (userId),
                    INDEX idx_el_sessionId (sessionId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS session_summaries (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    sessionId VARCHAR(50) UNIQUE NOT NULL,
                    userId VARCHAR(50) NOT NULL,
                    summary TEXT NOT NULL,
                    dominantEmotion VARCHAR(100),
                    emotionBreakdown TEXT,
                    totalMessages INT DEFAULT 0,
                    strikeLevel INT DEFAULT 0,
                    createdAt VARCHAR(50) NOT NULL,
                    INDEX idx_ss_userId (userId),
                    INDEX idx_ss_sessionId (sessionId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS study_plans (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    subject VARCHAR(100) DEFAULT '',
                    description TEXT DEFAULT '',
                    date VARCHAR(50) NOT NULL,
                    startTime VARCHAR(20) DEFAULT '',
                    endTime VARCHAR(20) DEFAULT '',
                    priority VARCHAR(20) DEFAULT 'medium',
                    status VARCHAR(20) DEFAULT 'pending',
                    createdAt VARCHAR(50) NOT NULL,
                    updatedAt VARCHAR(50) NOT NULL,
                    INDEX idx_sp_userId (userId),
                    INDEX idx_sp_date (date)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS study_sessions (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    planId INT,
                    duration INT DEFAULT 0,
                    completedAt VARCHAR(50) NOT NULL,
                    INDEX idx_ss2_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            },
            {
                sql: `CREATE TABLE IF NOT EXISTS activity_log (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId VARCHAR(50) NOT NULL,
                    date VARCHAR(20) NOT NULL,
                    wakeUpTime VARCHAR(10),
                    sleepTime VARCHAR(10),
                    sleepHours DOUBLE,
                    studyHours DOUBLE,
                    exerciseMinutes INT DEFAULT 0,
                    mealsBreakfast TINYINT DEFAULT 0,
                    mealsLunch TINYINT DEFAULT 0,
                    mealsDinner TINYINT DEFAULT 0,
                    screenTimeHours DOUBLE DEFAULT 0,
                    waterGlasses INT DEFAULT 0,
                    mood VARCHAR(50),
                    energyLevel INT DEFAULT 5,
                    overallScore DOUBLE,
                    tips TEXT,
                    createdAt VARCHAR(50) NOT NULL,
                    UNIQUE KEY unique_user_date (userId, date),
                    INDEX idx_al_userId (userId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
            }
        ];

        await dbSerialize(tableOps);
    }

    console.log('📋 Database tables initialized (with emotion_log + session_summaries + study_plans + activity_log)');
}

// =============================================
// CONNECTION MANAGEMENT
// =============================================

/**
 * Initialize the database connection
 */
async function connectDatabase() {
    if (dbType === 'mysql') {
        await initMySQL();
    } else if (IS_VERCEL) {
        // Use sql.js (pure JavaScript) on Vercel — no native bindings needed
        await initSqlJs();
    } else {
        await initSQLite();
    }
    await initDatabase();
}

/**
 * Close the database connection gracefully
 */
function closeDatabase() {
    return new Promise((resolve, reject) => {
        if (IS_VERCEL && dbType === 'sqlite') {
            // sql.js — close in-memory database
            if (sqlJsDb) sqlJsDb.close();
            resolve();
        } else if (dbType === 'sqlite') {
            db.close((err) => {
                if (err) return reject(err);
                resolve();
            });
        } else {
            db.pool.end()
                .then(resolve)
                .catch(reject);
        }
    });
}

// =============================================
// EXPORTS
// =============================================
module.exports = {
    connectDatabase,
    closeDatabase,
    dbRun,
    dbGet,
    dbAll,
    dbSerialize,
    getDbType: () => dbType
};

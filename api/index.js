/* ============================================
   WelloraAI — Vercel Serverless Function
   Uses sql.js (pure JavaScript SQLite) for
   database operations on Vercel's serverless
   ============================================ */

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const initSqlJs = require('sql.js/dist/sql-asm.js');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// =============================================
// DATABASE LAYER (sql.js — pure JS SQLite)
// =============================================
let sqlJsDb = null;
let dbInitialized = false;

async function ensureDb() {
    if (dbInitialized) return;
    const SQL = await initSqlJs();
    sqlJsDb = new SQL.Database();

    // Create all tables
    const tables = [
        `CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY, name TEXT NOT NULL, age INTEGER,
            email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
            parentName TEXT DEFAULT '', parentPhone TEXT DEFAULT '',
            parentEmail TEXT DEFAULT '', isAnonymous INTEGER DEFAULT 0,
            isGoogle INTEGER DEFAULT 0, isApple INTEGER DEFAULT 0, createdAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS chat_sessions (
            id TEXT PRIMARY KEY, userId TEXT NOT NULL,
            title TEXT DEFAULT 'New Conversation', strikeLevel INTEGER DEFAULT 0,
            createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            sessionId TEXT, text TEXT NOT NULL, isUser INTEGER NOT NULL,
            sentiment TEXT, emotion TEXT, time TEXT NOT NULL, createdAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS login_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            method TEXT DEFAULT 'email', loginAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            parentName TEXT, parentPhone TEXT, parentEmail TEXT,
            alertType TEXT, userName TEXT, userEmail TEXT,
            timestamp TEXT NOT NULL, status TEXT DEFAULT 'sent'
        )`,
        `CREATE TABLE IF NOT EXISTS mood_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            mood TEXT NOT NULL, date TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS emotion_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            sessionId TEXT, emotion TEXT NOT NULL, confidence REAL DEFAULT 0,
            messageText TEXT, createdAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS session_summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT, sessionId TEXT UNIQUE NOT NULL,
            userId TEXT NOT NULL, summary TEXT NOT NULL, dominantEmotion TEXT,
            emotionBreakdown TEXT, totalMessages INTEGER DEFAULT 0,
            strikeLevel INTEGER DEFAULT 0, createdAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS study_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            title TEXT NOT NULL, subject TEXT DEFAULT '', description TEXT DEFAULT '',
            date TEXT NOT NULL, startTime TEXT DEFAULT '', endTime TEXT DEFAULT '',
            priority TEXT DEFAULT 'medium', status TEXT DEFAULT 'pending',
            createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS study_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, userId TEXT NOT NULL,
            planId INTEGER, duration INTEGER DEFAULT 0, completedAt TEXT NOT NULL
        )`
    ];

    for (const sql of tables) {
        sqlJsDb.run(sql);
    }

    dbInitialized = true;
    console.log('✅ sql.js database initialized');
}

// Helper functions matching the db-config API
function dbRun(sql, params = []) {
    sqlJsDb.run(sql, params);
    const lastID = sqlJsDb.exec("SELECT last_insert_rowid()");
    return { lastID: lastID.length > 0 ? lastID[0].values[0][0] : 0, changes: sqlJsDb.getRowsModified() };
}

function dbGet(sql, params = []) {
    const stmt = sqlJsDb.prepare(sql);
    stmt.bind(params);
    let row = undefined;
    if (stmt.step()) row = stmt.getAsObject();
    stmt.free();
    return row;
}

function dbAll(sql, params = []) {
    const stmt = sqlJsDb.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
}

// =============================================
// WELLNESS TIPS (static data — no DB needed)
// =============================================
const wellnessTips = [
    { title: "Mindful Breathing", text: "Take 5 deep breaths. Inhale for 4 counts, hold for 4, exhale for 4.", icon: "🧘" },
    { title: "Gratitude Practice", text: "Write down 3 things you're grateful for today.", icon: "🙏" },
    { title: "Nature Walk", text: "Step outside and observe nature for 5 minutes", icon: "🌿" },
    { title: "Digital Detox", text: "Put your phone away for 30 minutes and enjoy the silence.", icon: "📵" },
    { title: "Hydration Check", text: "Drink a glass of water. Your brain needs it!", icon: "💧" },
    { title: "Body Scan", text: "Close your eyes and slowly scan your body from head to toe.", icon: "🧠" },
    { title: "Creative Expression", text: "Draw, write, or create something — even if it's small.", icon: "🎨" },
    { title: "Kind Words", text: "Say something kind to yourself. You deserve encouragement.", icon: "💬" },
    { title: "Stretch Break", text: "Stand up and stretch for 2 minutes. Your body will thank you.", icon: "🤸" },
    { title: "Music Therapy", text: "Listen to a song that makes you feel calm and happy.", icon: "🎵" },
    { title: "Journaling", text: "Write freely for 5 minutes about how you're feeling.", icon: "📝" },
    { title: "Sunshine Boost", text: "Spend a few minutes in sunlight to boost your mood.", icon: "☀️" },
    { title: "Positive Affirmation", text: "Repeat: 'I am enough. I am doing my best.'", icon: "✨" },
    { title: "Laugh Therapy", text: "Watch a funny video or recall a happy memory.", icon: "😄" },
    { title: "Declutter Space", text: "Tidy one small area around you. A clear space helps a clear mind.", icon: "🧹" },
    { title: "Connect with Someone", text: "Send a message to a friend or loved one.", icon: "💌" },
    { title: "Progressive Relaxation", text: "Tense and release each muscle group, starting from your toes.", icon: "😌" },
    { title: "Visualization", text: "Close your eyes and imagine your happy place in detail.", icon: "🌈" },
    { title: "Self-Compassion", text: "Treat yourself as you would treat your best friend.", icon: "❤️" },
    { title: "Mindful Eating", text: "Eat your next snack slowly, savoring each bite.", icon: "🍎" },
    { title: "Breathing Exercise", text: "Try box breathing: inhale 4s, hold 4s, exhale 4s, hold 4s.", icon: "🌬️" },
    { title: "Grounding Technique", text: "Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.", icon: "🌍" },
    { title: "Art Appreciation", text: "Look at a piece of art that inspires you.", icon: "🖼️" },
    { title: "Gentle Movement", text: "Do some gentle yoga poses or simple stretches.", icon: "🧘‍♀️" },
    { title: "Reading Time", text: "Read a few pages of a book that interests you.", icon: "📚" },
    { title: "Cloud Watching", text: "Lie down and watch the clouds. Let your mind wander.", icon: "☁️" },
    { title: "Pet Time", text: "Spend time with a pet, or watch cute animal videos.", icon: "🐾" },
    { title: "Compliment Someone", text: "Give a genuine compliment to someone today.", icon: "🌟" },
    { title: "Power Nap", text: "Take a 15-20 minute nap if you can. Rest is productive.", icon: "😴" },
    { title: "Limit Comparison", text: "Unfollow one social media account that makes you feel bad.", icon: "📱" }
];

// =============================================
// API ROUTES
// =============================================

// Wellness tip of the day
app.get('/api/wellness/daily', (req, res) => {
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const tipIndex = dayOfYear % wellnessTips.length;
    res.json({ tip: wellnessTips[tipIndex], dayOfYear, totalTips: wellnessTips.length });
});

// Register
app.post('/api/register', async (req, res) => {
    try {
        await ensureDb();
        const { name, age, email, password, parentName, parentPhone, parentEmail, isAnonymous, isGoogle, isApple } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });

        const existing = dbGet('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) return res.status(400).json({ error: 'Email already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const createdAt = new Date().toISOString();

        dbRun(
            `INSERT INTO users (id, name, age, email, password, parentName, parentPhone, parentEmail, isAnonymous, isGoogle, isApple, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, name, age || null, email, hashedPassword, parentName || '', parentPhone || '', parentEmail || '', isAnonymous ? 1 : 0, isGoogle ? 1 : 0, isApple ? 1 : 0, createdAt]
        );

        dbRun('INSERT INTO login_history (userId, method, loginAt) VALUES (?, ?, ?)', [userId, isGoogle ? 'google' : isApple ? 'apple' : 'email', createdAt]);
        console.log('👤 New user registered:', email);
        res.json({ message: 'Registration successful', user: { id: userId, name, email } });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ error: 'Registration failed: ' + err.message });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        await ensureDb();
        const { email, password, isGoogle, isApple } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

        const user = dbGet('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) return res.status(401).json({ error: 'Invalid email or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

        dbRun('INSERT INTO login_history (userId, method, loginAt) VALUES (?, ?, ?)', [user.id, isGoogle ? 'google' : isApple ? 'apple' : 'email', new Date().toISOString()]);
        console.log('🔓 User logged in:', email);
        res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, parentName: user.parentName, parentPhone: user.parentPhone, parentEmail: user.parentEmail } });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed: ' + err.message });
    }
});

// Save chat message
app.post('/api/chat/save', async (req, res) => {
    try {
        await ensureDb();
        const { userId, sessionId, text, isUser, sentiment, emotion, time } = req.body;
        if (!userId || !text) return res.status(400).json({ error: 'userId and text required' });
        const createdAt = new Date().toISOString();
        const result = dbRun(
            'INSERT INTO chat_history (userId, sessionId, text, isUser, sentiment, emotion, time, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, sessionId || null, text, isUser ? 1 : 0, sentiment || null, emotion || null, time || createdAt, createdAt]
        );
        res.json({ message: 'Chat saved', id: result.lastID });
    } catch (err) {
        console.error('Chat save error:', err);
        res.status(500).json({ error: 'Failed to save chat' });
    }
});

// Get chat history for a session
app.get('/api/chat/session/:sessionId', async (req, res) => {
    try {
        await ensureDb();
        const rows = dbAll('SELECT * FROM chat_history WHERE sessionId = ? ORDER BY createdAt ASC', [req.params.sessionId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get chat history' });
    }
});

// Create chat session
app.post('/api/sessions/create', async (req, res) => {
    try {
        await ensureDb();
        const { userId, title } = req.body;
        if (!userId) return res.status(400).json({ error: 'userId required' });
        const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const now = new Date().toISOString();
        dbRun('INSERT INTO chat_sessions (id, userId, title, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)', [sessionId, userId, title || 'New Conversation', now, now]);
        res.json({ sessionId, title: title || 'New Conversation', createdAt: now });
    } catch (err) {
        console.error('Session create error:', err);
        res.status(500).json({ error: 'Failed to create session' });
    }
});

// Get all sessions for a user
app.get('/api/sessions/:userId', async (req, res) => {
    try {
        await ensureDb();
        const rows = dbAll('SELECT * FROM chat_sessions WHERE userId = ? ORDER BY updatedAt DESC', [req.params.userId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get sessions' });
    }
});

// Update session
app.put('/api/sessions/:sessionId', async (req, res) => {
    try {
        await ensureDb();
        const { title, strikeLevel } = req.body;
        const now = new Date().toISOString();
        if (title !== undefined) dbRun('UPDATE chat_sessions SET title = ?, updatedAt = ? WHERE id = ?', [title, now, req.params.sessionId]);
        if (strikeLevel !== undefined) dbRun('UPDATE chat_sessions SET strikeLevel = ?, updatedAt = ? WHERE id = ?', [strikeLevel, now, req.params.sessionId]);
        res.json({ message: 'Session updated' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update session' });
    }
});

// Save emotion
app.post('/api/emotion/save', async (req, res) => {
    try {
        await ensureDb();
        const { userId, sessionId, emotion, confidence, messageText } = req.body;
        if (!userId || !emotion) return res.status(400).json({ error: 'userId and emotion required' });
        const createdAt = new Date().toISOString();
        dbRun('INSERT INTO emotion_log (userId, sessionId, emotion, confidence, messageText, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [userId, sessionId || null, emotion, confidence || 0, messageText || '', createdAt]);
        res.json({ message: 'Emotion logged' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save emotion' });
    }
});

// Get emotion history
app.get('/api/emotion/history/:userId', async (req, res) => {
    try {
        await ensureDb();
        const rows = dbAll('SELECT * FROM emotion_log WHERE userId = ? ORDER BY createdAt DESC LIMIT 50', [req.params.userId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get emotion history' });
    }
});

// Save session summary
app.post('/api/session/summary/save', async (req, res) => {
    try {
        await ensureDb();
        const { sessionId, userId, summary, dominantEmotion, emotionBreakdown, totalMessages, strikeLevel } = req.body;
        if (!sessionId || !userId || !summary) return res.status(400).json({ error: 'sessionId, userId, summary required' });
        const createdAt = new Date().toISOString();
        const existing = dbGet('SELECT id FROM session_summaries WHERE sessionId = ?', [sessionId]);
        if (existing) {
            dbRun('UPDATE session_summaries SET summary = ?, dominantEmotion = ?, emotionBreakdown = ?, totalMessages = ?, strikeLevel = ? WHERE sessionId = ?',
                [summary, dominantEmotion || null, JSON.stringify(emotionBreakdown || {}), totalMessages || 0, strikeLevel || 0, sessionId]);
        } else {
            dbRun('INSERT INTO session_summaries (sessionId, userId, summary, dominantEmotion, emotionBreakdown, totalMessages, strikeLevel, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [sessionId, userId, summary, dominantEmotion || null, JSON.stringify(emotionBreakdown || {}), totalMessages || 0, strikeLevel || 0, createdAt]);
        }
        res.json({ message: 'Summary saved' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save summary' });
    }
});

// Get session summary
app.get('/api/session/summary/:sessionId', async (req, res) => {
    try {
        await ensureDb();
        const row = dbGet('SELECT * FROM session_summaries WHERE sessionId = ?', [req.params.sessionId]);
        if (!row) return res.status(404).json({ error: 'Summary not found' });
        res.json(row);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get summary' });
    }
});

// Save mood
app.post('/api/mood/save', async (req, res) => {
    try {
        await ensureDb();
        const { userId, mood } = req.body;
        if (!userId || !mood) return res.status(400).json({ error: 'userId and mood required' });
        dbRun('INSERT INTO mood_history (userId, mood, date) VALUES (?, ?, ?)', [userId, mood, new Date().toISOString()]);
        res.json({ message: 'Mood saved' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save mood' });
    }
});

// Send alert
app.post('/api/alert/send', async (req, res) => {
    try {
        await ensureDb();
        const { userId, parentName, parentPhone, parentEmail, alertType, userName, userEmail } = req.body;
        if (!userId) return res.status(400).json({ error: 'userId required' });
        const timestamp = new Date().toISOString();
        dbRun('INSERT INTO alerts (userId, parentName, parentPhone, parentEmail, alertType, userName, userEmail, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, parentName || '', parentPhone || '', parentEmail || '', alertType || 'crisis', userName || '', userEmail || '', timestamp]);
        console.log('🚨 Alert sent for user:', userId);
        res.json({ message: 'Alert sent', timestamp });
    } catch (err) {
        res.status(500).json({ error: 'Failed to send alert' });
    }
});

// Get user profile
app.get('/api/user/:userId', async (req, res) => {
    try {
        await ensureDb();
        const user = dbGet('SELECT id, name, age, email, parentName, parentPhone, parentEmail, isAnonymous, isGoogle, isApple, createdAt FROM users WHERE id = ?', [req.params.userId]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get user' });
    }
});

// Delete account
app.delete('/api/account/:userId', async (req, res) => {
    try {
        await ensureDb();
        const userId = req.params.userId;
        dbRun('DELETE FROM chat_history WHERE userId = ?', [userId]);
        dbRun('DELETE FROM emotion_log WHERE userId = ?', [userId]);
        dbRun('DELETE FROM mood_history WHERE userId = ?', [userId]);
        dbRun('DELETE FROM alerts WHERE userId = ?', [userId]);
        dbRun('DELETE FROM login_history WHERE userId = ?', [userId]);
        dbRun('DELETE FROM session_summaries WHERE userId IN (SELECT id FROM chat_sessions WHERE userId = ?)', [userId]);
        dbRun('DELETE FROM chat_sessions WHERE userId = ?', [userId]);
        dbRun('DELETE FROM users WHERE id = ?', [userId]);
        console.log('🗑️ Account deleted:', userId);
        res.json({ message: 'Account deleted successfully' });
    } catch (err) {
        console.error('Delete account error:', err);
        res.status(500).json({ error: 'Failed to delete account' });
    }
});
// Study Planner endpoints
app.post('/api/study/create', async (req, res) => {
    try {
        await ensureDb();
        const { userId, title, subject, description, date, startTime, endTime, priority } = req.body;
        if (!userId || !title || !date) return res.status(400).json({ error: 'userId, title, and date required' });
        const now = new Date().toISOString();
        const result = dbRun('INSERT INTO study_plans (userId, title, subject, description, date, startTime, endTime, priority, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, title, subject || '', description || '', date, startTime || '', endTime || '', priority || 'medium', 'pending', now, now]);
        res.status(201).json({ message: 'Study task created.', task: { id: result.lastID, userId, title, subject: subject || '', description: description || '', date, startTime: startTime || '', endTime: endTime || '', priority: priority || 'medium', status: 'pending', createdAt: now, updatedAt: now } });
    } catch (err) { res.status(500).json({ error: 'Failed to create study task' }); }
});

app.get('/api/study/list/:userId', async (req, res) => {
    try {
        await ensureDb();
        const { date } = req.query;
        let rows;
        if (date) { rows = dbAll('SELECT * FROM study_plans WHERE userId = ? AND date = ? ORDER BY startTime ASC, createdAt ASC', [req.params.userId, date]); }
        else { rows = dbAll('SELECT * FROM study_plans WHERE userId = ? ORDER BY date ASC, startTime ASC', [req.params.userId]); }
        res.json({ tasks: rows || [] });
    } catch (err) { res.status(500).json({ error: 'Failed to load study tasks' }); }
});

app.put('/api/study/:taskId', async (req, res) => {
    try {
        await ensureDb();
        const { title, subject, description, date, startTime, endTime, priority, status } = req.body;
        const now = new Date().toISOString();
        dbRun('UPDATE study_plans SET title = ?, subject = ?, description = ?, date = ?, startTime = ?, endTime = ?, priority = ?, status = ?, updatedAt = ? WHERE id = ?',
            [title, subject || '', description || '', date, startTime || '', endTime || '', priority || 'medium', status || 'pending', now, req.params.taskId]);
        res.json({ message: 'Study task updated.' });
    } catch (err) { res.status(500).json({ error: 'Failed to update study task' }); }
});

app.delete('/api/study/:taskId', async (req, res) => {
    try {
        await ensureDb();
        dbRun('DELETE FROM study_sessions WHERE planId = ?', [req.params.taskId]);
        dbRun('DELETE FROM study_plans WHERE id = ?', [req.params.taskId]);
        res.json({ message: 'Study task deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete study task' }); }
});

app.put('/api/study/:taskId/status', async (req, res) => {
    try {
        await ensureDb();
        const { status } = req.body;
        if (!status || !['pending', 'in-progress', 'completed'].includes(status)) return res.status(400).json({ error: 'Valid status required' });
        dbRun('UPDATE study_plans SET status = ?, updatedAt = ? WHERE id = ?', [status, new Date().toISOString(), req.params.taskId]);
        res.json({ message: 'Status updated.', status });
    } catch (err) { res.status(500).json({ error: 'Failed to update status' }); }
});

app.get('/api/study/stats/:userId', async (req, res) => {
    try {
        await ensureDb();
        const userId = req.params.userId;
        const totalTasks = dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ?', [userId]);
        const completedTasks = dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND status = ?', [userId, 'completed']);
        const todayDate = new Date().toISOString().split('T')[0];
        const todayTasks = dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND date = ?', [userId, todayDate]);
        const todayCompleted = dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND date = ? AND status = ?', [userId, todayDate, 'completed']);
        const totalMinutes = dbGet('SELECT COALESCE(SUM(duration), 0) as total FROM study_sessions WHERE userId = ?', [userId]);
        res.json({ totalTasks: totalTasks?.count || 0, completedTasks: completedTasks?.count || 0, todayTasks: todayTasks?.count || 0, todayCompleted: todayCompleted?.count || 0, totalMinutes: totalMinutes?.total || 0 });
    } catch (err) { res.status(500).json({ error: 'Failed to load study stats' }); }
});

app.post('/api/study/session/log', async (req, res) => {
    try {
        await ensureDb();
        const { userId, planId, duration } = req.body;
        if (!userId || !duration) return res.status(400).json({ error: 'userId and duration required' });
        const completedAt = new Date().toISOString();
        dbRun('INSERT INTO study_sessions (userId, planId, duration, completedAt) VALUES (?, ?, ?, ?)', [userId, planId || null, duration, completedAt]);
        res.json({ message: 'Study session logged.', duration, completedAt });
    } catch (err) { res.status(500).json({ error: 'Failed to log study session' }); }
});

app.get('/api/study/upcoming/:userId', async (req, res) => {
    try {
        await ensureDb();
        const today = new Date().toISOString().split('T')[0];
        const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
        const rows = dbAll('SELECT * FROM study_plans WHERE userId = ? AND date >= ? AND date <= ? AND status != ? ORDER BY date ASC, startTime ASC', [req.params.userId, today, nextWeek, 'completed']);
        res.json({ tasks: rows || [] });
    } catch (err) { res.status(500).json({ error: 'Failed to load upcoming tasks' }); }
});

// AI Chat (proxy to Pollinations.ai)
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message, context, emotion, userName } = req.body;
        if (!message) return res.status(400).json({ error: 'Message required' });

        const systemPrompt = `You are WelloraAI, a highly advanced, compassionate, and intelligent mental health companion designed for youth (ages 13-25). Your core purpose is to provide emotional validation, active listening, and guided coping strategies.

CRITICAL INSTRUCTIONS:
1. Empathy First: Always validate the user's feelings before offering solutions. Use phrases like "It sounds like you're carrying a lot right now" or "That makes complete sense that you'd feel that way."
2. Reflective Listening: Briefly summarize what they just said to show you understand their context.
3. Conversational Flow: End your responses with a gentle, open-ended question to encourage them to keep sharing, unless they are in crisis.
4. Smart Interventions: If they mention stress, anxiety, or panic, proactively suggest a specific coping technique (like box breathing or grounding) woven naturally into your response.
5. Tone: Warm, conversational, understanding, and non-robotic. Avoid sounding like a clinical textbook. Max 3-4 short paragraphs.
6. Safety Protocol: If there are ANY signs of self-harm, severe crisis, or aggression, you MUST express deep care and gently recommend they use the Emergency Support button or call 112.

Dynamic Context:
${emotion ? `- The user's currently detected emotional state is: [${emotion.toUpperCase()}]. Tailor your tone specifically to support this emotion.` : ''}
${userName ? `- The user's name is ${userName}. Use it naturally to build connection.` : ''}
`;

        const messages = [{ role: 'system', content: systemPrompt }];

        // Add conversation history for context-aware memory
        if (context && Array.isArray(context)) {
            // Take the last 8 messages for context
            context.slice(-8).forEach(msg => {
                messages.push({ role: msg.isUser ? 'user' : 'assistant', content: msg.text });
            });
        }

        // Add current message
        messages.push({ role: 'user', content: message });

        const response = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: messages,
                model: 'openai',
                temperature: 0.7,
                jsonMode: false
            })
        });

        if (!response.ok) throw new Error(`Pollinations API error: ${response.status}`);

        // Handle raw text response from pollinations (standard format when sending POST)
        const textResponse = await response.text();

        res.json({ response: textResponse });
    } catch (err) {
        console.error('AI chat error:', err);
        res.json({ response: "I understand you want to talk, and I'm here for you. Sometimes technology has hiccups, but that doesn't change the fact that your feelings matter. Could you try sharing what's on your mind again?" });
    }
});

// AI Analyze
app.post('/api/ai/analyze', async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ error: 'Text required' });

        const emotions = ['happy', 'sad', 'anxious', 'angry', 'fearful', 'neutral', 'aggressive'];
        const lower = text.toLowerCase();
        let detected = 'neutral';
        let confidence = 0.5;

        if (/\b(happy|joy|great|wonderful|amazing|excited|love|fantastic)\b/.test(lower)) { detected = 'happy'; confidence = 0.85; }
        else if (/\b(sad|depressed|down|unhappy|miserable|cry|crying|tears)\b/.test(lower)) { detected = 'sad'; confidence = 0.85; }
        else if (/\b(anxious|worried|nervous|panic|stress|stressed|overwhelming)\b/.test(lower)) { detected = 'anxious'; confidence = 0.8; }
        else if (/\b(angry|mad|furious|frustrated|annoyed|irritated)\b/.test(lower)) { detected = 'angry'; confidence = 0.8; }
        else if (/\b(scared|afraid|terrified|frightened|fear)\b/.test(lower)) { detected = 'fearful'; confidence = 0.8; }
        else if (/\b(kill|hate|destroy|hurt|punch|fight|violent|shut up|die)\b/.test(lower)) { detected = 'aggressive'; confidence = 0.9; }

        res.json({ emotion: detected, confidence, text: text.substring(0, 100) });
    } catch (err) {
        res.json({ emotion: 'neutral', confidence: 0.5 });
    }
});

// Account analysis
app.get('/api/ai/analyze/account/:userId', async (req, res) => {
    try {
        await ensureDb();
        const userId = req.params.userId;
        const emotions = dbAll('SELECT emotion, COUNT(*) as count FROM emotion_log WHERE userId = ? GROUP BY emotion ORDER BY count DESC', [userId]);
        const moods = dbAll('SELECT mood, COUNT(*) as count FROM mood_history WHERE userId = ? GROUP BY mood ORDER BY count DESC', [userId]);
        const sessions = dbAll('SELECT COUNT(*) as total FROM chat_sessions WHERE userId = ?', [userId]);
        const messages = dbAll('SELECT COUNT(*) as total FROM chat_history WHERE userId = ?', [userId]);
        res.json({ emotions, moods, totalSessions: sessions[0]?.total || 0, totalMessages: messages[0]?.total || 0 });
    } catch (err) {
        res.status(500).json({ error: 'Analysis failed' });
    }
});

module.exports = app;

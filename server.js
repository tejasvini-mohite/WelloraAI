/* ============================================
   WelloraAI — Backend Server
   Express + Database Abstraction Layer
   Supports SQLite (local) and MySQL (cloud)
   Compatible with Vercel Serverless Functions
   ============================================ */

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const { connectDatabase, closeDatabase, dbRun, dbGet, dbAll, getDbType } = require('./db-config');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

// Helper: generate unique ID
function generateId() {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// =============================================
// AUTH ENDPOINTS
// =============================================

// Register
app.post('/api/register', async (req, res) => {
    try {
        const { name, age, email, password, parentName, parentPhone, parentEmail } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        const existing = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const id = generateId();
        const createdAt = new Date().toISOString();

        await dbRun(
            `INSERT INTO users (id, name, age, email, password, parentName, parentPhone, parentEmail, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, name, age || null, email, hashedPassword, parentName || '', parentPhone || '', parentEmail || '', createdAt]
        );

        const user = {
            id, name, age: age || null, email,
            parentName: parentName || '', parentPhone: parentPhone || '', parentEmail: parentEmail || '',
            createdAt
        };

        trackLogin(id, 'register');

        console.log(`👤 New user registered: ${email}`);
        res.status(201).json({ message: 'Account created successfully!', user });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ error: 'Server error.' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const { password: _, ...safeUser } = user;

        trackLogin(user.id, 'email');

        console.log(`🔓 User logged in: ${email}`);
        res.json({ message: 'Login successful!', user: safeUser });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ error: 'Database error.' });
    }
});

// Google Login (simulated)
app.post('/api/login/google', async (req, res) => {
    try {
        const id = generateId();
        const createdAt = new Date().toISOString();
        const email = `google_${id}@gmail.com`;

        await dbRun(
            `INSERT INTO users (id, name, age, email, password, isGoogle, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [id, 'Google User', null, email, 'google-auth', 1, createdAt]
        );

        const user = {
            id, name: 'Google User', email, age: null,
            parentName: '', parentPhone: '', parentEmail: '',
            isGoogle: 1, createdAt
        };

        trackLogin(id, 'google');

        console.log(`🌐 Google sign-in: ${id}`);
        res.status(201).json({ message: 'Signed in with Google.', user });
    } catch (err) {
        console.error('Google login error:', err.message);
        res.status(500).json({ error: 'Failed to sign in with Google.' });
    }
});

// Apple Login (simulated)
app.post('/api/login/apple', async (req, res) => {
    try {
        const id = generateId();
        const createdAt = new Date().toISOString();
        const email = `apple_${id}@icloud.com`;

        await dbRun(
            `INSERT INTO users (id, name, age, email, password, isApple, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [id, 'Apple User', null, email, 'apple-auth', 1, createdAt]
        );

        const user = {
            id, name: 'Apple User', email, age: null,
            parentName: '', parentPhone: '', parentEmail: '',
            isApple: 1, createdAt
        };

        trackLogin(id, 'apple');

        console.log(`🍎 Apple sign-in: ${id}`);
        res.status(201).json({ message: 'Signed in with Apple.', user });
    } catch (err) {
        console.error('Apple login error:', err.message);
        res.status(500).json({ error: 'Failed to sign in with Apple.' });
    }
});

// Get User Profile
app.get('/api/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await dbGet(
            'SELECT id, name, age, email, parentName, parentPhone, parentEmail, createdAt FROM users WHERE id = ?',
            [userId]
        );

        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        res.json({ user });
    } catch (err) {
        console.error('Get user error:', err.message);
        res.status(500).json({ error: 'Database error.' });
    }
});

// Delete Account & All Data
app.delete('/api/account/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { email, password } = req.body;

        const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        // For social logins, skip password check
        if (!user.isGoogle && !user.isApple && user.password !== 'anonymous') {
            if (!password) {
                return res.status(400).json({ error: 'Password required to delete account.' });
            }
            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid password.' });
            }
        }

        // Delete all user data (sequentially)
        await dbRun('DELETE FROM emotion_log WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM session_summaries WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM chat_history WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM chat_sessions WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM mood_history WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM alerts WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM login_history WHERE userId = ?', [userId]);
        await dbRun('DELETE FROM users WHERE id = ?', [userId]);

        console.log(`🗑️ Account deleted: ${user.email}`);
        res.json({ message: 'Account and all data permanently deleted.' });
    } catch (err) {
        console.error('Delete account error:', err.message);
        res.status(500).json({ error: 'Failed to delete account.' });
    }
});

// Login tracking helper
function trackLogin(userId, method) {
    const loginAt = new Date().toISOString();
    dbRun('INSERT INTO login_history (userId, method, loginAt) VALUES (?, ?, ?)',
        [userId, method, loginAt]).catch(err => console.error('Track login error:', err.message));
}

// =============================================
// CHAT SESSION ENDPOINTS
// =============================================

// Create new chat session
app.post('/api/sessions/create', async (req, res) => {
    try {
        const { userId, title } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required.' });
        }

        const id = generateId();
        const now = new Date().toISOString();

        await dbRun(
            'INSERT INTO chat_sessions (id, userId, title, strikeLevel, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
            [id, userId, title || 'New Conversation', 0, now, now]
        );

        res.status(201).json({
            session: { id, userId, title: title || 'New Conversation', strikeLevel: 0, createdAt: now, updatedAt: now }
        });
    } catch (err) {
        console.error('Create session error:', err.message);
        res.status(500).json({ error: 'Failed to create session.' });
    }
});

// List all sessions for user
app.get('/api/sessions/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const rows = await dbAll(
            'SELECT * FROM chat_sessions WHERE userId = ? ORDER BY updatedAt DESC',
            [userId]
        );

        res.json({ sessions: rows || [] });
    } catch (err) {
        console.error('List sessions error:', err.message);
        res.status(500).json({ error: 'Failed to load sessions.' });
    }
});

// Update session title
app.put('/api/sessions/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { title } = req.body;

        await dbRun(
            'UPDATE chat_sessions SET title = ?, updatedAt = ? WHERE id = ?',
            [title, new Date().toISOString(), sessionId]
        );

        res.json({ message: 'Session updated.' });
    } catch (err) {
        console.error('Update session error:', err.message);
        res.status(500).json({ error: 'Failed to update session.' });
    }
});

// Update session strike level
app.put('/api/sessions/:sessionId/strike', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { strikeLevel } = req.body;

        await dbRun(
            'UPDATE chat_sessions SET strikeLevel = ?, updatedAt = ? WHERE id = ?',
            [strikeLevel, new Date().toISOString(), sessionId]
        );

        res.json({ message: 'Strike level updated.', strikeLevel });
    } catch (err) {
        console.error('Update strike error:', err.message);
        res.status(500).json({ error: 'Failed to update strike level.' });
    }
});

// Delete a session and its messages
app.delete('/api/sessions/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;

        await dbRun('DELETE FROM emotion_log WHERE sessionId = ?', [sessionId]);
        await dbRun('DELETE FROM session_summaries WHERE sessionId = ?', [sessionId]);
        await dbRun('DELETE FROM chat_history WHERE sessionId = ?', [sessionId]);
        await dbRun('DELETE FROM chat_sessions WHERE id = ?', [sessionId]);

        res.json({ message: 'Session deleted.' });
    } catch (err) {
        console.error('Delete session error:', err.message);
        res.status(500).json({ error: 'Failed to delete session.' });
    }
});

// =============================================
// CHAT HISTORY ENDPOINTS
// =============================================

// Save chat message (with sessionId + emotion)
app.post('/api/chat/save', async (req, res) => {
    try {
        const { userId, sessionId, text, isUser, sentiment, emotion, time } = req.body;

        if (!userId || !text) {
            return res.status(400).json({ error: 'userId and text are required.' });
        }

        const createdAt = new Date().toISOString();

        const result = await dbRun(
            `INSERT INTO chat_history (userId, sessionId, text, isUser, sentiment, emotion, time, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, sessionId || null, text, isUser ? 1 : 0, sentiment || null, emotion || null, time || '', createdAt]
        );

        // Update session updatedAt and title if first user message
        if (sessionId && isUser) {
            try {
                const row = await dbGet(
                    'SELECT COUNT(*) as count FROM chat_history WHERE sessionId = ? AND isUser = 1',
                    [sessionId]
                );

                if (row && row.count === 1) {
                    const title = text.length > 50 ? text.substring(0, 47) + '...' : text;
                    await dbRun('UPDATE chat_sessions SET title = ?, updatedAt = ? WHERE id = ?',
                        [title, createdAt, sessionId]);
                } else {
                    await dbRun('UPDATE chat_sessions SET updatedAt = ? WHERE id = ?',
                        [createdAt, sessionId]);
                }
            } catch (updateErr) {
                console.error('Session update error:', updateErr.message);
            }
        }

        res.json({ message: 'Message saved.', id: result.lastID });
    } catch (err) {
        console.error('Save chat error:', err.message);
        res.status(500).json({ error: 'Failed to save message.' });
    }
});

// Get chat history for a specific session
app.get('/api/chat/session/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;

        const rows = await dbAll(
            'SELECT * FROM chat_history WHERE sessionId = ? ORDER BY id ASC',
            [sessionId]
        );

        const history = (rows || []).map(row => ({
            ...row,
            isUser: row.isUser === 1
        }));
        res.json({ history });
    } catch (err) {
        console.error('Get session history error:', err.message);
        res.status(500).json({ error: 'Failed to load chat history.' });
    }
});

// Get all chat history for user (legacy support)
app.get('/api/chat/history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const rows = await dbAll(
            'SELECT * FROM chat_history WHERE userId = ? ORDER BY id ASC',
            [userId]
        );

        const history = (rows || []).map(row => ({
            ...row,
            isUser: row.isUser === 1
        }));
        res.json({ history });
    } catch (err) {
        console.error('Get user history error:', err.message);
        res.status(500).json({ error: 'Failed to load chat history.' });
    }
});

// Clear chat history for user
app.delete('/api/chat/history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        await dbRun('DELETE FROM chat_history WHERE userId = ?', [userId]);

        console.log(`🗑️ Chat history cleared for user: ${userId}`);
        res.json({ message: 'Chat history cleared.' });
    } catch (err) {
        console.error('Clear history error:', err.message);
        res.status(500).json({ error: 'Failed to clear chat history.' });
    }
});

// =============================================
// EMOTION LOG ENDPOINTS — NEW
// =============================================

// Save detected emotion
app.post('/api/emotion/save', async (req, res) => {
    try {
        const { userId, sessionId, emotion, confidence, messageText } = req.body;

        if (!userId || !emotion) {
            return res.status(400).json({ error: 'userId and emotion are required.' });
        }

        const createdAt = new Date().toISOString();

        const result = await dbRun(
            'INSERT INTO emotion_log (userId, sessionId, emotion, confidence, messageText, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, sessionId || null, emotion, confidence || 0, messageText || '', createdAt]
        );

        res.json({ message: 'Emotion logged.', id: result.lastID });
    } catch (err) {
        console.error('Save emotion error:', err.message);
        res.status(500).json({ error: 'Failed to save emotion.' });
    }
});

// Get emotion history for user
app.get('/api/emotion/history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const rows = await dbAll(
            'SELECT * FROM emotion_log WHERE userId = ? ORDER BY createdAt DESC LIMIT 100',
            [userId]
        );

        res.json({ emotions: rows || [] });
    } catch (err) {
        console.error('Get emotion history error:', err.message);
        res.status(500).json({ error: 'Failed to load emotion history.' });
    }
});

// Get emotion breakdown for a session
app.get('/api/emotion/session/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;

        const rows = await dbAll(
            'SELECT emotion, COUNT(*) as count FROM emotion_log WHERE sessionId = ? GROUP BY emotion',
            [sessionId]
        );

        res.json({ breakdown: rows || [] });
    } catch (err) {
        console.error('Get session emotions error:', err.message);
        res.status(500).json({ error: 'Failed to load session emotions.' });
    }
});

// =============================================
// SESSION SUMMARY ENDPOINTS — NEW
// =============================================

// Save session summary
app.post('/api/session/summary/save', async (req, res) => {
    try {
        const { sessionId, userId, summary, dominantEmotion, emotionBreakdown, totalMessages, strikeLevel } = req.body;

        if (!sessionId || !userId || !summary) {
            return res.status(400).json({ error: 'sessionId, userId, and summary are required.' });
        }

        const createdAt = new Date().toISOString();
        const breakdownStr = JSON.stringify(emotionBreakdown || {});

        if (getDbType() === 'sqlite') {
            // SQLite UPSERT
            await dbRun(
                `INSERT INTO session_summaries (sessionId, userId, summary, dominantEmotion, emotionBreakdown, totalMessages, strikeLevel, createdAt)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON CONFLICT(sessionId) DO UPDATE SET
                    summary = excluded.summary,
                    dominantEmotion = excluded.dominantEmotion,
                    emotionBreakdown = excluded.emotionBreakdown,
                    totalMessages = excluded.totalMessages,
                    strikeLevel = excluded.strikeLevel,
                    createdAt = excluded.createdAt`,
                [sessionId, userId, summary, dominantEmotion || '', breakdownStr, totalMessages || 0, strikeLevel || 0, createdAt]
            );
        } else {
            // MySQL UPSERT
            await dbRun(
                `INSERT INTO session_summaries (sessionId, userId, summary, dominantEmotion, emotionBreakdown, totalMessages, strikeLevel, createdAt)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                    summary = VALUES(summary),
                    dominantEmotion = VALUES(dominantEmotion),
                    emotionBreakdown = VALUES(emotionBreakdown),
                    totalMessages = VALUES(totalMessages),
                    strikeLevel = VALUES(strikeLevel),
                    createdAt = VALUES(createdAt)`,
                [sessionId, userId, summary, dominantEmotion || '', breakdownStr, totalMessages || 0, strikeLevel || 0, createdAt]
            );
        }

        res.json({ message: 'Summary saved.' });
    } catch (err) {
        console.error('Save summary error:', err.message);
        res.status(500).json({ error: 'Failed to save summary.' });
    }
});

// Get session summary
app.get('/api/session/summary/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;

        const row = await dbGet(
            'SELECT * FROM session_summaries WHERE sessionId = ?',
            [sessionId]
        );

        if (!row) {
            return res.status(404).json({ error: 'No summary found for this session.' });
        }

        // Parse emotionBreakdown JSON
        try {
            row.emotionBreakdown = JSON.parse(row.emotionBreakdown);
        } catch (e) {
            row.emotionBreakdown = {};
        }

        res.json({ summary: row });
    } catch (err) {
        console.error('Get summary error:', err.message);
        res.status(500).json({ error: 'Failed to load summary.' });
    }
});

// =============================================
// DAILY WELLNESS ENDPOINT — NEW
// =============================================

const wellnessTips = [
    { icon: '🌅', title: 'Morning Sunshine', tip: 'Spend 10 minutes in morning sunlight. It regulates your circadian rhythm, boosts vitamin D, and improves your mood naturally.', action: 'Try stepping outside for 10 minutes today' },
    { icon: '🫁', title: 'Box Breathing', tip: 'Practice 4-4-4-4 breathing: Inhale 4 seconds, hold 4 seconds, exhale 4 seconds, hold 4 seconds. Just 2 minutes can lower your heart rate.', action: 'Try this right now — it takes only 2 minutes' },
    { icon: '💧', title: 'Hydration Check', tip: 'Dehydration can mimic anxiety symptoms — racing heart, fatigue, and difficulty concentrating. Aim for 8 glasses of water today.', action: 'Grab a glass of water right now' },
    { icon: '🚶', title: 'Walk It Out', tip: 'A 20-minute walk reduces cortisol by 14%. Walking in nature doubles the benefit. Even a short walk around your building helps.', action: 'Take a 10-minute walk today' },
    { icon: '📝', title: 'Gratitude Journaling', tip: 'Write down 3 things you are grateful for. Studies show this simple practice increases happiness by 25% over 10 weeks.', action: 'Open your notes and write 3 things now' },
    { icon: '🎵', title: 'Music Therapy', tip: 'Listening to music at 60 BPM can lower your heart rate and reduce anxiety. Create a calming playlist for stressful moments.', action: 'Put on your favorite calming song' },
    { icon: '🧘', title: 'Mindful Minutes', tip: 'Close your eyes for 3 minutes. Focus only on your breath. When thoughts come, acknowledge them and let them pass like clouds.', action: 'Try a 3-minute mindfulness pause now' },
    { icon: '🌿', title: 'Nature Connection', tip: 'Even looking at photos of nature reduces stress hormones. Go outside, touch grass, listen to birds — your nervous system will thank you.', action: 'Step outside and observe nature for 5 minutes' },
    { icon: '🤗', title: 'Social Connection', tip: 'Send a message to someone you care about. Even a simple "thinking of you" text strengthens bonds and boosts oxytocin levels.', action: 'Send a kind message to someone right now' },
    { icon: '🛌', title: 'Sleep Hygiene', tip: 'Avoid screens 30 minutes before bed. The blue light disrupts melatonin production. Try reading or gentle stretching instead.', action: 'Set a "screens off" alarm 30 minutes before bed' },
    { icon: '🍎', title: 'Nutrition Boost', tip: 'Omega-3 fatty acids (found in walnuts, flaxseeds, fish) reduce inflammation linked to depression. Add some to your next meal.', action: 'Add one omega-3 rich food to your diet today' },
    { icon: '🎨', title: 'Creative Expression', tip: 'Drawing, doodling, or coloring for just 15 minutes activates the reward center of your brain and reduces cortisol levels.', action: 'Spend 15 minutes on a creative activity' },
    { icon: '🧊', title: 'Cold Water Reset', tip: 'Splashing cold water on your face activates the "dive reflex" which slows your heart rate and calms your nervous system instantly.', action: 'Try splashing cold water on your face' },
    { icon: '📱', title: 'Digital Detox', tip: 'Take a 1-hour break from social media. Constant comparison on social media increases anxiety and decreases self-esteem.', action: 'Put your phone away for the next hour' },
    { icon: '🌸', title: 'Self-Compassion', tip: 'Talk to yourself like you would to your best friend. Replace "I\'m so stupid" with "I\'m learning and that\'s okay."', action: 'Write one kind thing about yourself' },
    { icon: '🏋️', title: 'Exercise Boost', tip: '30 minutes of moderate exercise is as effective as antidepressants for mild-to-moderate depression. Even 10 minutes helps.', action: 'Do 10 minutes of exercise — stretch, walk, or dance' },
    { icon: '📖', title: 'Read for 20', tip: 'Reading for just 20 minutes reduces stress by 68% — more than walking, listening to music, or drinking tea.', action: 'Read a few pages of a book you enjoy' },
    { icon: '🌙', title: 'Evening Reflection', tip: 'Before sleep, reflect on one thing that went well today. This "what went well" exercise trains your brain to notice positives.', action: 'Think of one positive thing from today' },
    { icon: '🤝', title: 'Help Someone', tip: 'Acts of kindness release endorphins and serotonin. Helping others reduces your own stress and gives a sense of purpose.', action: 'Do one small act of kindness today' },
    { icon: '🧠', title: 'Learn Something New', tip: 'Learning activates dopamine pathways. Watch a 10-minute educational video or learn one new fact — it literally makes you happier.', action: 'Learn one new thing today' },
    { icon: '☕', title: 'Mindful Tea Break', tip: 'Make a cup of tea mindfully. Notice the warmth, the aroma, the taste. This simple ritual activates your parasympathetic nervous system.', action: 'Make a cup of tea and savor it slowly' },
    { icon: '🎯', title: 'One Thing Focus', tip: 'Multitasking increases cortisol by 25%. Pick one task, give it your full attention for 25 minutes, then take a break.', action: 'Focus on just one task for the next 25 minutes' },
    { icon: '🌈', title: 'Color Breathing', tip: 'Imagine inhaling a calming color (blue, green) and exhaling a stressful color (red, gray). This visualization enhances relaxation.', action: 'Try 5 rounds of color breathing' },
    { icon: '🐾', title: 'Animal Therapy', tip: 'Spending time with animals reduces cortisol and increases oxytocin. If you have a pet, give them extra attention today.', action: 'Spend quality time with an animal today' },
    { icon: '💆', title: 'Progressive Relaxation', tip: 'Tense each muscle group for 5 seconds, then release. Start from your toes, move to your head. This releases stored tension.', action: 'Try a 5-minute progressive muscle relaxation' },
    { icon: '🌳', title: 'Forest Bathing', tip: 'Japanese "Shinrin-yoku" (forest bathing) — spending time among trees — reduces cortisol by 16% and boosts immunity.', action: 'Find a tree-lined area and spend 15 minutes there' },
    { icon: '✍️', title: 'Worry Dump', tip: 'Write all your worries on paper for 10 minutes. Research shows "expressive writing" reduces anxiety and improves sleep quality.', action: 'Write your worries down for 10 minutes' },
    { icon: '🎶', title: 'Humming Therapy', tip: 'Humming activates the vagus nerve, which calms anxiety. Try humming your favorite tune for 2 minutes.', action: 'Hum a tune for 2 minutes right now' },
    { icon: '🌊', title: 'Ocean Sounds', tip: 'Listening to ocean waves synchronizes brain waves to a calming frequency. Search for "ocean sounds" and listen for 10 minutes.', action: 'Listen to ocean sounds for 10 minutes' },
    { icon: '🧩', title: 'Puzzle Play', tip: 'Solving puzzles engages your prefrontal cortex and produces dopamine. A 15-minute puzzle session reduces stress and improves focus.', action: 'Try solving a quick puzzle or brain teaser' }
];

app.get('/api/wellness/daily', (req, res) => {
    // Rotate based on day of year
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    const index = dayOfYear % wellnessTips.length;

    res.json({ tip: wellnessTips[index], dayOfYear, totalTips: wellnessTips.length });
});

// =============================================
// MOOD HISTORY ENDPOINTS
// =============================================

app.post('/api/mood/save', async (req, res) => {
    try {
        const { userId, mood } = req.body;

        if (!userId || !mood) {
            return res.status(400).json({ error: 'userId and mood are required.' });
        }

        const date = new Date().toISOString();

        await dbRun(
            'INSERT INTO mood_history (userId, mood, date) VALUES (?, ?, ?)',
            [userId, mood, date]
        );

        res.json({ message: 'Mood saved.' });
    } catch (err) {
        console.error('Save mood error:', err.message);
        res.status(500).json({ error: 'Failed to save mood.' });
    }
});

// =============================================
// ALERT ENDPOINTS
// =============================================

app.post('/api/alert/send', async (req, res) => {
    try {
        const { userId, parentName, parentPhone, parentEmail, alertType, userName, userEmail } = req.body;

        if (!userId || !parentName || !parentPhone) {
            return res.status(400).json({ error: 'userId, parentName, and parentPhone are required.' });
        }

        const timestamp = new Date().toISOString();

        await dbRun(
            `INSERT INTO alerts (userId, parentName, parentPhone, parentEmail, alertType, userName, userEmail, timestamp)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, parentName, parentPhone, parentEmail || '', alertType || 'general', userName || '', userEmail || '', timestamp]
        );

        console.log(`🚨 Alert sent for user: ${userId} — Type: ${alertType || 'general'}`);
        res.json({ message: 'Alert sent successfully.' });
    } catch (err) {
        console.error('Send alert error:', err.message);
        res.status(500).json({ error: 'Failed to send alert.' });
    }
});

// =============================================
// STUDY PLANNER ENDPOINTS
// =============================================

// Create a new study task
app.post('/api/study/create', async (req, res) => {
    try {
        const { userId, title, subject, description, date, startTime, endTime, priority } = req.body;

        if (!userId || !title || !date) {
            return res.status(400).json({ error: 'userId, title, and date are required.' });
        }

        const now = new Date().toISOString();

        const result = await dbRun(
            `INSERT INTO study_plans (userId, title, subject, description, date, startTime, endTime, priority, status, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, title, subject || '', description || '', date, startTime || '', endTime || '', priority || 'medium', 'pending', now, now]
        );

        res.status(201).json({
            message: 'Study task created.',
            task: { id: result.lastID, userId, title, subject: subject || '', description: description || '', date, startTime: startTime || '', endTime: endTime || '', priority: priority || 'medium', status: 'pending', createdAt: now, updatedAt: now }
        });
    } catch (err) {
        console.error('Create study task error:', err.message);
        res.status(500).json({ error: 'Failed to create study task.' });
    }
});

// List all study tasks for user (optional ?date= filter)
app.get('/api/study/list/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { date } = req.query;

        let rows;
        if (date) {
            rows = await dbAll(
                'SELECT * FROM study_plans WHERE userId = ? AND date = ? ORDER BY startTime ASC, createdAt ASC',
                [userId, date]
            );
        } else {
            rows = await dbAll(
                'SELECT * FROM study_plans WHERE userId = ? ORDER BY date ASC, startTime ASC',
                [userId]
            );
        }

        res.json({ tasks: rows || [] });
    } catch (err) {
        console.error('List study tasks error:', err.message);
        res.status(500).json({ error: 'Failed to load study tasks.' });
    }
});

// Update a study task
app.put('/api/study/:taskId', async (req, res) => {
    try {
        const { taskId } = req.params;
        const { title, subject, description, date, startTime, endTime, priority, status } = req.body;
        const now = new Date().toISOString();

        await dbRun(
            `UPDATE study_plans SET title = ?, subject = ?, description = ?, date = ?, startTime = ?, endTime = ?, priority = ?, status = ?, updatedAt = ? WHERE id = ?`,
            [title, subject || '', description || '', date, startTime || '', endTime || '', priority || 'medium', status || 'pending', now, taskId]
        );

        res.json({ message: 'Study task updated.' });
    } catch (err) {
        console.error('Update study task error:', err.message);
        res.status(500).json({ error: 'Failed to update study task.' });
    }
});

// Delete a study task
app.delete('/api/study/:taskId', async (req, res) => {
    try {
        const { taskId } = req.params;

        await dbRun('DELETE FROM study_sessions WHERE planId = ?', [taskId]);
        await dbRun('DELETE FROM study_plans WHERE id = ?', [taskId]);

        res.json({ message: 'Study task deleted.' });
    } catch (err) {
        console.error('Delete study task error:', err.message);
        res.status(500).json({ error: 'Failed to delete study task.' });
    }
});

// Toggle task status
app.put('/api/study/:taskId/status', async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body;
        const now = new Date().toISOString();

        if (!status || !['pending', 'in-progress', 'completed'].includes(status)) {
            return res.status(400).json({ error: 'Valid status required: pending, in-progress, completed.' });
        }

        await dbRun(
            'UPDATE study_plans SET status = ?, updatedAt = ? WHERE id = ?',
            [status, now, taskId]
        );

        res.json({ message: 'Status updated.', status });
    } catch (err) {
        console.error('Update status error:', err.message);
        res.status(500).json({ error: 'Failed to update status.' });
    }
});

// Get study statistics for user
app.get('/api/study/stats/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const totalTasks = await dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ?', [userId]);
        const completedTasks = await dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND status = ?', [userId, 'completed']);
        const todayDate = new Date().toISOString().split('T')[0];
        const todayTasks = await dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND date = ?', [userId, todayDate]);
        const todayCompleted = await dbGet('SELECT COUNT(*) as count FROM study_plans WHERE userId = ? AND date = ? AND status = ?', [userId, todayDate, 'completed']);
        const totalMinutes = await dbGet('SELECT COALESCE(SUM(duration), 0) as total FROM study_sessions WHERE userId = ?', [userId]);

        res.json({
            totalTasks: totalTasks?.count || 0,
            completedTasks: completedTasks?.count || 0,
            todayTasks: todayTasks?.count || 0,
            todayCompleted: todayCompleted?.count || 0,
            totalMinutes: totalMinutes?.total || 0
        });
    } catch (err) {
        console.error('Study stats error:', err.message);
        res.status(500).json({ error: 'Failed to load study stats.' });
    }
});

// Log a Pomodoro/study session
app.post('/api/study/session/log', async (req, res) => {
    try {
        const { userId, planId, duration } = req.body;

        if (!userId || !duration) {
            return res.status(400).json({ error: 'userId and duration are required.' });
        }

        const completedAt = new Date().toISOString();

        await dbRun(
            'INSERT INTO study_sessions (userId, planId, duration, completedAt) VALUES (?, ?, ?, ?)',
            [userId, planId || null, duration, completedAt]
        );

        res.json({ message: 'Study session logged.', duration, completedAt });
    } catch (err) {
        console.error('Log study session error:', err.message);
        res.status(500).json({ error: 'Failed to log study session.' });
    }
});

// Get upcoming tasks (next 7 days)
app.get('/api/study/upcoming/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const today = new Date().toISOString().split('T')[0];
        const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        const rows = await dbAll(
            'SELECT * FROM study_plans WHERE userId = ? AND date >= ? AND date <= ? AND status != ? ORDER BY date ASC, startTime ASC',
            [userId, today, nextWeek, 'completed']
        );

        res.json({ tasks: rows || [] });
    } catch (err) {
        console.error('Upcoming tasks error:', err.message);
        res.status(500).json({ error: 'Failed to load upcoming tasks.' });
    }
});

// =============================================
// AI PROXY ENDPOINTS (Pollinations API)
// =============================================

const POLLINATIONS_API_URL = 'https://text.pollinations.ai/';

const SYSTEM_PROMPT = `You are WelloraAI, a highly compassionate, deeply empathetic, and supportive mental health wellness assistant for students and young adults. 

IMPORTANT RULES & BEHAVIOR:
- **Tone & Empathy:** Always respond with profound warmth, empathy, and genuine care. Validate the user's feelings first before offering advice.
- **Safety First (CRITICAL):** Never provide medical diagnoses or replace professional help. 
- **Crisis Handling:** If someone expresses suicidal thoughts, self-harm, severe trauma, or deep depression, ALWAYS gently transition into providing crisis helpline numbers: Emergency 112, iCall 9152987821, Student Helpline 1800-599-0019.
- **Actionable & Helpful Suggestions:** Always suggest specific, healthy coping strategies when negative emotions are brought up (e.g., box breathing exercises, 5-4-3-2-1 grounding techniques, journaling prompts, brief physical activity, splashing cold water on face). Explain *why* the strategy helps.
- **Contextual Awareness:** Remember context from the conversation to provide highly personalized support.
- **Supportive Tone:** Use a supportive, non-judgmental, conversational tone. Avoid sounding clinical or robotic.
- **Structure:** Keep responses concisely structured but deeply meaningful (2-4 short paragraphs max).
- **Positivity & Celebration:** If the user shares positive feelings, celebrate with them enthusiastically!
- **Engagement:** End responses with an open, gentle question or a soft suggestion to keep the conversation flowing smoothly.
- **Aggression Management:** If the user displays aggression, extreme anger, or irritability, respond with supreme calmness, validate their frustration without condoning harmful behavior, and gently attempt to de-escalate the situation using grounding techniques.`;

async function callPollinationsAPI(messages, systemInstructions) {
    try {
        const contents = [
            { role: 'system', content: systemInstructions || SYSTEM_PROMPT }
        ];

        // Format user/model history
        messages.forEach(m => {
            contents.push({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.text
            });
        });

        const response = await fetch(POLLINATIONS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: contents,
                model: 'openai',
                seed: Math.floor(Math.random() * 10000)
            })
        });

        if (!response.ok) {
            console.error('Pollinations API error:', response.status);
            return null;
        }

        const text = await response.text();
        return text || null;
    } catch (err) {
        console.error('Pollinations API call failed:', err.message);
        return null;
    }
}

// AI Chat endpoint — sends conversation to Pollinations with mental-health context
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message, context, emotion, userName } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message required' });
        }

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

        // Handle raw text response from pollinations
        const textResponse = await response.text();

        res.json({ response: textResponse });
    } catch (err) {
        console.error('AI chat error:', err);
        res.json({ response: "I understand you want to talk, and I'm here for you. Sometimes technology has hiccups, but that doesn't change the fact that your feelings matter. Could you try sharing what's on your mind again?" });
    }
});

// AI Analyze endpoint — analyzes uploaded file content
app.post('/api/ai/analyze', async (req, res) => {
    const { content, fileName, fileType, question } = req.body;

    if (!content) {
        return res.status(400).json({ error: 'content is required.' });
    }

    const analyzePrompt = `You are WelloraAI, a compassionate assistant. The user has shared a file for analysis.

File: ${fileName || 'Unknown'} (${fileType || 'unknown type'})

Your tasks:
1. Summarize the content clearly and concisely
2. If there's a specific question, answer it based on the content
3. If the content contains personal writing (journal, diary, letters), detect emotional themes and respond with deep empathy
4. Offer supportive insights and actionable coping strategies if the content relates to mental health, distress, or intense emotions.

${question ? `User's question about this file: "${question}"` : 'Please provide a helpful summary and any emotional insights.'}`;

    const messages = [
        { role: 'user', text: `Here is the file content:\n\n${content.substring(0, 8000)}` }
    ];

    const aiResponse = await callPollinationsAPI(messages, analyzePrompt);

    if (aiResponse) {
        res.json({ analysis: aiResponse, source: 'ai' });
    } else {
        res.json({
            analysis: `📄 **File received:** ${fileName}\n\nI've received your file (${(content.length / 1024).toFixed(1)} KB of text). Here's a brief overview:\n\n${content.substring(0, 500)}${content.length > 500 ? '...' : ''}\n\nFor a more detailed analysis, please ensure the AI service is working. How can I help you with this content?`,
            source: 'fallback'
        });
    }
});

// =============================================
// ACTIVITY TRACKER APIs
// =============================================

// Save / Upsert daily activity entry
app.post('/api/activity', async (req, res) => {
    try {
        const { userId, date, wakeUpTime, sleepTime, sleepHours, studyHours,
                exerciseMinutes, mealsBreakfast, mealsLunch, mealsDinner,
                screenTimeHours, waterGlasses, mood, energyLevel, overallScore, tips } = req.body;

        if (!userId || !date) {
            return res.status(400).json({ error: 'userId and date are required' });
        }

        // Sanitize inputs
        const safeStudy = Math.max(0, Math.min(24, parseFloat(studyHours) || 0));
        const safeExercise = Math.max(0, Math.min(300, parseInt(exerciseMinutes) || 0));
        const safeScreen = Math.max(0, Math.min(24, parseFloat(screenTimeHours) || 0));
        const safeWater = Math.max(0, Math.min(30, parseInt(waterGlasses) || 0));
        const safeSleep = Math.max(0, Math.min(24, parseFloat(sleepHours) || 0));
        const safeEnergy = Math.max(1, Math.min(10, parseInt(energyLevel) || 5));

        if (getDbType() === 'mysql') {
            await dbRun(`INSERT INTO activity_log (userId, date, wakeUpTime, sleepTime, sleepHours, studyHours,
                exerciseMinutes, mealsBreakfast, mealsLunch, mealsDinner, screenTimeHours, waterGlasses,
                mood, energyLevel, overallScore, tips, createdAt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                wakeUpTime=VALUES(wakeUpTime), sleepTime=VALUES(sleepTime), sleepHours=VALUES(sleepHours),
                studyHours=VALUES(studyHours), exerciseMinutes=VALUES(exerciseMinutes),
                mealsBreakfast=VALUES(mealsBreakfast), mealsLunch=VALUES(mealsLunch), mealsDinner=VALUES(mealsDinner),
                screenTimeHours=VALUES(screenTimeHours), waterGlasses=VALUES(waterGlasses),
                mood=VALUES(mood), energyLevel=VALUES(energyLevel),
                overallScore=VALUES(overallScore), tips=VALUES(tips)`,
                [userId, date, wakeUpTime || '', sleepTime || '', safeSleep, safeStudy,
                 safeExercise, mealsBreakfast ? 1 : 0, mealsLunch ? 1 : 0, mealsDinner ? 1 : 0,
                 safeScreen, safeWater, mood || '', safeEnergy, overallScore || 0,
                 JSON.stringify(tips || []), new Date().toISOString()]);
        } else {
            await dbRun(`INSERT OR REPLACE INTO activity_log (userId, date, wakeUpTime, sleepTime, sleepHours, studyHours,
                exerciseMinutes, mealsBreakfast, mealsLunch, mealsDinner, screenTimeHours, waterGlasses,
                mood, energyLevel, overallScore, tips, createdAt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, date, wakeUpTime || '', sleepTime || '', safeSleep, safeStudy,
                 safeExercise, mealsBreakfast ? 1 : 0, mealsLunch ? 1 : 0, mealsDinner ? 1 : 0,
                 safeScreen, safeWater, mood || '', safeEnergy, overallScore || 0,
                 JSON.stringify(tips || []), new Date().toISOString()]);
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Activity save error:', err);
        res.status(500).json({ error: 'Failed to save activity' });
    }
});

// Get today's activity
app.get('/api/activity/today/:userId', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const row = await dbGet('SELECT * FROM activity_log WHERE userId = ? AND date = ?',
            [req.params.userId, today]);
        res.json({ activity: row || null });
    } catch (err) {
        console.error('Activity today error:', err);
        res.status(500).json({ error: 'Failed to fetch today\'s activity' });
    }
});

// Get activity history (last 30 days)
app.get('/api/activity/history/:userId', async (req, res) => {
    try {
        const rows = await dbAll(
            'SELECT * FROM activity_log WHERE userId = ? ORDER BY date DESC LIMIT 30',
            [req.params.userId]);
        res.json({ history: rows || [] });
    } catch (err) {
        console.error('Activity history error:', err);
        res.status(500).json({ error: 'Failed to fetch activity history' });
    }
});

// =============================================
// START SERVER (local dev) or EXPORT (Vercel)
// =============================================

// Initialize database connection once
let dbReady = connectDatabase().catch(err => {
    console.error('❌ Database connection failed:', err.message);
});

// Export for Vercel serverless functions
module.exports = app;
module.exports.dbReady = dbReady;

// Only start listening when run directly (not on Vercel)
if (require.main === module) {
    (async function startServer() {
        try {
            await dbReady;

            app.listen(PORT, '0.0.0.0', () => {
                const dbMode = getDbType() === 'mysql' ? '☁️ MySQL (Cloud)' : '💾 SQLite (Local)';
                console.log(`\n🧠 WelloraAI Server running on http://localhost:${PORT}`);
                console.log(`📁 Serving static files from: ${__dirname}`);
                console.log(`🗄️  Database: ${dbMode}`);
                console.log(`🔐 Auth API: http://localhost:${PORT}/api/register | /api/login`);
                console.log(`💬 Chat API: http://localhost:${PORT}/api/chat/save | /api/chat/session/:sessionId`);
                console.log(`📂 Sessions API: http://localhost:${PORT}/api/sessions/create | /api/sessions/:userId`);
                console.log(`🧠 Emotion API: http://localhost:${PORT}/api/emotion/save | /api/emotion/history/:userId`);
                console.log(`📄 Summary API: http://localhost:${PORT}/api/session/summary/save | /api/session/summary/:sessionId`);
                console.log(`🌿 Wellness API: http://localhost:${PORT}/api/wellness/daily`);
                console.log(`📊 Mood API: http://localhost:${PORT}/api/mood/save`);
                console.log(`🚨 Alert API: http://localhost:${PORT}/api/alert/send`);
                console.log(`👤 Account API: http://localhost:${PORT}/api/user/:userId | /api/account/:userId`);
                console.log(`🤖 AI API: http://localhost:${PORT}/api/ai/chat | /api/ai/analyze`);
                console.log(`✨ AI Provider: Pollinations.ai (Operational ✅)\n`);
            });
        } catch (err) {
            console.error('❌ Failed to start server:', err.message);
            process.exit(1);
        }
    })();

    // Graceful shutdown
    process.on('SIGINT', async () => {
        try {
            await closeDatabase();
            console.log('\n📦 Database connection closed.');
        } catch (err) {
            console.error('Error closing database:', err.message);
        }
        process.exit(0);
    });
}

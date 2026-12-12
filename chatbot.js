/* ============================================
   WelloraAI — Chatbot Engine v2
   Sentiment Analysis + Strike-Based Responses
   Session Summaries + Voice I/O + Gemini UI
   ============================================ */

const API_BASE = window.location.origin;

document.addEventListener('DOMContentLoaded', () => {

    // Check if user is logged in
    let currentUser = null;
    try {
        const stored = localStorage.getItem('wellora_user');
        if (stored && stored !== 'undefined') {
            currentUser = JSON.parse(stored);
        } else {
            localStorage.removeItem('wellora_user');
        }
    } catch (e) {
        localStorage.removeItem('wellora_user');
    }

    if (!currentUser) {
        window.location.href = 'auth.html';
        return;
    }

    // --- DOM Elements ---
    const chatMessages = document.getElementById('chatMessages');
    const chatWelcome = document.getElementById('chatWelcome');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const micBtn = document.getElementById('micBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const attachBtn = document.getElementById('attachBtn');
    const fileInput = document.getElementById('fileInput');
    const emergencyBtn = document.getElementById('emergencyBtn');
    const emergencyModal = document.getElementById('emergencyModal');
    const closeEmergencyModal = document.getElementById('closeEmergencyModal');
    const viewHelplinesBtn = document.getElementById('viewHelplinesBtn');
    const keywordAlert = document.getElementById('keywordAlert');
    const dismissAlert = document.getElementById('dismissAlert');
    const newChatBtn = document.getElementById('newChatBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const chatList = document.getElementById('chatList');
    const searchChats = document.getElementById('searchChats');
    const welcomeChips = document.querySelectorAll('.welcome-chip');
    const moodEmojis = document.querySelectorAll('.mood-emoji');
    const userAvatar = document.getElementById('userAvatar');
    const userNameEl = document.getElementById('userName');
    const userProfileDisplay = document.getElementById('userProfileDisplay');
    const userDropdown = document.getElementById('userDropdown');
    const userAvatarLarge = document.getElementById('userAvatarLarge');
    const dropdownUserName = document.getElementById('dropdownUserName');
    const dropdownUserEmail = document.getElementById('dropdownUserEmail');
    const dropdownLogoutBtn = document.getElementById('dropdownLogoutBtn');
    const strikeLevelEl = document.getElementById('strikeLevel');
    const strikeFill = document.getElementById('strikeFill');
    const strikeLabel = document.getElementById('strikeLabel');

    // New UI Elements
    const dailyTipText = document.getElementById('dailyTipText');
    const trendMorning = document.getElementById('trendMorning');
    const trendAfternoon = document.getElementById('trendAfternoon');
    const trendEvening = document.getElementById('trendEvening');
    const archToggleBtn = document.getElementById('archToggleBtn');
    const archWorkflow = document.getElementById('archWorkflow');

    let conversationHistory = [];
    let currentSessionId = null;
    let sessions = [];
    let isRecording = false;
    let recognition = null;

    // =============================================
    // STRIKE SYSTEM STATE
    // =============================================
    let strikeLevel = 0;
    const MAX_STRIKE = 8;

    function updateStrikeUI() {
        if (!strikeFill || !strikeLabel) return;
        const pct = Math.min((strikeLevel / MAX_STRIKE) * 100, 100);
        strikeFill.style.width = pct + '%';

        // Color gradient based on severity
        if (strikeLevel <= 1) {
            strikeFill.style.background = 'linear-gradient(90deg, #4CAF50, #66BB6A)';
            strikeLabel.textContent = 'Calm';
            strikeLabel.style.color = '#4CAF50';
        } else if (strikeLevel <= 3) {
            strikeFill.style.background = 'linear-gradient(90deg, #FFC107, #FFB300)';
            strikeLabel.textContent = 'Elevated';
            strikeLabel.style.color = '#F57F17';
        } else if (strikeLevel <= 5) {
            strikeFill.style.background = 'linear-gradient(90deg, #FF9800, #F57C00)';
            strikeLabel.textContent = 'High';
            strikeLabel.style.color = '#E65100';
        } else {
            strikeFill.style.background = 'linear-gradient(90deg, #F44336, #D32F2F)';
            strikeLabel.textContent = 'Emergency';
            strikeLabel.style.color = '#D32F2F';
        }

        // Persist to server  
        if (currentSessionId) {
            fetch(`${API_BASE}/api/sessions/${currentSessionId}/strike`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ strikeLevel })
            }).catch(() => { });
        }
    }

    // =============================================
    // SENTIMENT ANALYSIS ENGINE
    // =============================================
    const emotionKeywords = {
        happy: {
            words: ['happy', 'joy', 'joyful', 'great', 'wonderful', 'amazing', 'fantastic', 'excited',
                'grateful', 'thankful', 'blessed', 'love', 'loving', 'proud', 'confident', 'optimistic',
                'motivated', 'inspired', 'accomplished', 'achieved', 'winning', 'celebrate', 'awesome',
                'brilliant', 'cheerful', 'delighted', 'ecstatic', 'elated', 'thrilled', 'pleased',
                'satisfied', 'content', 'peaceful', 'serene', 'calm', 'relaxed', 'comfortable',
                'feeling good', 'feeling great', 'best day', 'love life', 'feeling better',
                'improving', 'getting better', 'thank you', 'thanks', 'helpful', 'feel supported'],
            weight: 1.0
        },
        neutral: {
            words: ['okay', 'fine', 'alright', 'normal', 'average', 'usual', 'regular',
                'nothing special', 'not bad', 'so-so', 'meh', 'whatever', 'same as always',
                'just asking', 'curious', 'wondering', 'thinking about', 'hello', 'hi',
                'hey', 'good morning', 'good evening', 'how are you', 'what can you do'],
            weight: 0.3
        },
        stressed: {
            words: ['stressed', 'stress', 'overwhelmed', 'pressure', 'burnout', 'burned out',
                'exhausted', 'overworked', 'deadline', 'assignments', 'exams', 'frustrated',
                'irritated', 'angry', 'annoyed', 'confused', 'stuck', 'procrastinating',
                'can\'t focus', 'distracted', 'worried', 'worrying', 'overthinking',
                'anxious', 'anxiety', 'nervous', 'restless', 'tense', 'panic',
                'heart racing', 'can\'t breathe', 'hyperventilating', 'exam stress',
                'test anxiety', 'performance anxiety', 'social anxiety', 'fear',
                'scared', 'terrified', 'under pressure', 'too much work'],
            weight: 0.7
        },
        sad: {
            words: ['sad', 'unhappy', 'down', 'low', 'blue', 'melancholy', 'gloomy',
                'miserable', 'upset', 'hurt', 'pain', 'suffering', 'crying', 'tears',
                'heartbreak', 'breakup', 'lonely', 'loneliness', 'alone', 'isolated',
                'no friends', 'nobody understands', 'disconnected', 'miss', 'missing',
                'lost someone', 'grief', 'mourning', 'disappointed', 'let down',
                'betrayed', 'rejected', 'abandoned', 'excluded', 'outsider',
                'don\'t belong', 'feel empty', 'numb', 'lost motivation',
                'no energy', 'can\'t sleep', 'insomnia', 'nightmares', 'bad day'],
            weight: 0.85
        },
        depressed: {
            words: ['depressed', 'depression', 'hopeless', 'worthless', 'give up', 'can\'t go on',
                'no hope', 'no point', 'nothing matters', 'tired of living', 'exhausted of life',
                'can\'t take anymore', 'breaking down', 'falling apart', 'mental breakdown',
                'losing my mind', 'trapped', 'no escape', 'suffocating', 'drowning',
                'unbearable', 'suicide', 'kill myself', 'end my life', 'want to die',
                'self harm', 'self-harm', 'cut myself', 'hurt myself', 'overdose',
                'not worth living', 'better off dead', 'nobody cares', 'hate my life',
                'hate myself', 'life is meaningless', 'ending it all', 'final goodbye',
                'last message', 'goodbye forever', 'take my life', 'planning to end',
                'want to disappear', 'bully', 'bullied', 'abused', 'harassment',
                'violence', 'hit me', 'beaten', 'ragging'],
            weight: 1.0
        },
        aggression: {
            words: ['angry', 'mad', 'furious', 'hate', 'rage', 'pissed', 'annoyed', 'screw',
                'stupid', 'idiot', 'shut up', 'bullshit', 'frustrated', 'want to hit',
                'want to break', 'losing temper', 'violent', 'kill', 'destroy',
                'irritated', 'fed up', 'done with this', 'outrage'],
            weight: 0.9
        }
    };

    function analyzeEmotion(text) {
        const lowerText = text.toLowerCase();
        const scores = { happy: 0, neutral: 0, stressed: 0, sad: 0, depressed: 0, aggression: 0 };

        for (const [emotion, data] of Object.entries(emotionKeywords)) {
            for (const word of data.words) {
                if (lowerText.includes(word)) {
                    scores[emotion] += data.weight;
                }
            }
        }

        // Find dominant emotion
        let maxScore = 0;
        let dominantEmotion = 'neutral';
        for (const [emotion, score] of Object.entries(scores)) {
            if (score > maxScore) {
                maxScore = score;
                dominantEmotion = emotion;
            }
        }

        // Calculate confidence
        const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
        const confidence = totalScore > 0 ? (maxScore / totalScore) : 0;

        return {
            emotion: dominantEmotion,
            confidence: Math.round(confidence * 100) / 100,
            scores,
            isCrisis: scores.depressed >= 1.0 && lowerText.match(/(suicide|kill myself|end my life|want to die|self.harm|hurt myself|overdose|take my life)/i)
        };
    }

    // =============================================
    // STRIKE-BASED RESPONSE SYSTEM
    // =============================================
    function updateStrike(emotion) {
        const prevLevel = strikeLevel;

        switch (emotion) {
            case 'depressed':
                strikeLevel = Math.min(strikeLevel + 2, MAX_STRIKE);
                break;
            case 'aggression':
                strikeLevel = Math.min(strikeLevel + 1.5, MAX_STRIKE);
                break;
            case 'sad':
                strikeLevel = Math.min(strikeLevel + 1, MAX_STRIKE);
                break;
            case 'stressed':
                strikeLevel = Math.min(strikeLevel + 1, MAX_STRIKE);
                break;
            case 'neutral':
                strikeLevel = Math.max(strikeLevel - 0.5, 0);
                break;
            case 'happy':
                strikeLevel = Math.max(strikeLevel - 1, 0);
                break;
        }

        strikeLevel = Math.round(strikeLevel * 10) / 10; // Avoid float drift
        updateStrikeUI();

        // Auto parent contact at strike 6+
        if (strikeLevel >= 6 && prevLevel < 6) {
            autoContactParent();
        }

        return getStrikeRange();
    }

    function getStrikeRange() {
        if (strikeLevel <= 1) return 'normal';
        if (strikeLevel <= 3) return 'elevated';
        if (strikeLevel <= 5) return 'high';
        return 'emergency';
    }

    function autoContactParent() {
        // Use stored parent info from registration
        const parentName = currentUser.parentName;
        const parentPhone = currentUser.parentPhone;
        const parentEmail = currentUser.parentEmail;

        if (!parentName || !parentPhone) {
            console.log('⚠️ No parent contact info available for auto-alert');
            return;
        }

        fetch(`${API_BASE}/api/alert/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser.id,
                parentName,
                parentPhone,
                parentEmail: parentEmail || '',
                alertType: 'auto_strike_6',
                userName: currentUser.name,
                userEmail: currentUser.email
            })
        }).then(() => {
            console.log('🚨 Auto parent alert sent — Strike Level 6+');
        }).catch(err => {
            console.error('Failed to send auto alert:', err);
        });
    }

    // =============================================
    // KEYWORD DETECTION + RESPONSE GENERATION
    // =============================================
    const crisisHelplines = `\n\n**🆘 Helpline Numbers (Free & Confidential):**\n• **Emergency:** 112 (24/7)\n• **iCall:** 9152987821 (Mon-Sat, 8am-10pm)\n• **Student Helpline:** 1800-599-0019 (Toll-free)\n• **Childline:** 1098 (24/7)`;

    const calmingExercises = {
        breathing: '🫁 **Box Breathing:** Inhale slowly for 4 seconds → Hold for 4 → Exhale for 4 → Hold for 4. Repeat 4 times. This activates your calm response.',
        grounding: '🌍 **5-4-3-2-1 Grounding:** Name 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste. This anchors you to the present.',
        muscle: '💆 **Progressive Relaxation:** Squeeze your fists tight for 5 seconds, then release. Feel the tension melt away. Move to shoulders, face, and feet.',
        visualization: '🌊 **Safe Place Visualization:** Close your eyes. Imagine your safest, calmest place. Notice every detail — colors, sounds, feelings. Stay there for 2 minutes.',
        cold_reset: '🧊 **Cold Water Reset:** Splash cold water on your face or hold an ice cube. This activates the "dive reflex" and instantly calms your nervous system.'
    };

    // Strike-sensitive response templates
    const strikeResponses = {
        normal: {
            prefix: '',
            suffix: '',
            copingLevel: 'light'
        },
        elevated: {
            prefix: 'I want you to know that I really hear you, and your feelings are completely valid. ',
            suffix: '\n\n🌿 **Quick Wellness Tip:** Take a moment to stretch, hydrate, or step outside for a minute. Small actions make a meaningful difference.',
            copingLevel: 'medium'
        },
        high: {
            prefix: 'I sense you\'ve been going through a really tough time, and I\'m here for you. Please remember — reaching out to someone you trust can make a world of difference. ',
            suffix: '\n\n🤝 **Consider reaching out to:**\n• A trusted friend or family member\n• A school/college counselor\n• **Student Helpline:** 1800-599-0019 (free, confidential)',
            copingLevel: 'full'
        },
        emergency: {
            prefix: '⚠️ **I\'m very concerned about you, and I want to make sure you\'re safe.** Your well-being is the top priority right now. You matter deeply, and there are people who are ready to help you through this. ',
            suffix: crisisHelplines + '\n\n💚 **Please talk to someone you trust right now — a parent, teacher, friend, or counselor.** You don\'t have to face this alone.',
            copingLevel: 'full'
        }
    };

    // Emotion-specific responses
    const emotionResponses = {
        happy: [
            "That's wonderful to hear! 🌟 Your positive energy is truly uplifting. What sparked this great feeling?",
            "I'm so happy for you! 😊 These moments of joy are precious — try to really savor them. Tell me more!",
            "That's amazing! 💚 You deserve this happiness. What's been the highlight of your day?",
            "Your positivity is contagious! 🎉 Remember this feeling on tougher days. What are you celebrating?",
            "Love hearing this! 🌈 Acknowledging good feelings is just as important as processing tough ones. Keep shining!"
        ],
        neutral: [
            "I appreciate you sharing with me. I'm here to chat about anything on your mind — what's on your thoughts today? 💚",
            "I hear you. Sometimes a normal day is a good day. Is there anything specific you'd like to explore or talk about? 🌿",
            "Thank you for reaching out. I'm here without judgment — what would feel most helpful for you right now? 🤗",
            "I'm listening. Would you like to try a quick mood check-in, or is there something else on your mind? 💙",
            "Glad you're here! Even checking in is a positive step. What's been on your mind lately? 🌸"
        ],
        stressed: [
            "I can sense the pressure you're under, and I want you to know — it's completely natural to feel overwhelmed. Let's work through this together. 🌱\n\nHere's a quick stress-relief technique:\n\n" + calmingExercises.breathing,
            "It sounds like you've got a lot on your plate. Recognizing stress is actually the first healthy step. 🧘\n\nTry this right now:\n\n" + calmingExercises.grounding,
            "Stress is your body saying \"slow down.\" You're not alone in feeling this way — let me help. 💙\n\nQuick relief:\n\n" + calmingExercises.muscle,
            "I hear you — the weight of everything can feel crushing. But you've gotten through tough times before, and you will again. 🌿\n\nLet's try this:\n\n" + calmingExercises.visualization
        ],
        sad: [
            "I'm really sorry you're feeling this way. Your feelings are valid, and it takes courage to express them. I'm genuinely here for you. 💙\n\nSomething that might help:\n\n" + calmingExercises.visualization,
            "That sounds really heavy, and I appreciate you trusting me with this. You don't have to carry it all alone. 🌸\n\nLet's try together:\n\n" + calmingExercises.breathing,
            "Feeling sad is part of being human — it shows you care deeply. Let me sit with you in this moment. 💛\n\nGentle exercise:\n\n" + calmingExercises.grounding,
            "I hear the pain in your words, and I want you to know — brighter days are ahead. Let's take one small step together right now. 🌿\n\nTry this:\n\n" + calmingExercises.muscle
        ],
        depressed: [
            "I hear you, and I want you to know that your life matters. What you're going through right now is temporary, even though it doesn't feel that way. 💚\n\n**Please reach out for support — you deserve help:**" + crisisHelplines + "\n\n" + calmingExercises.cold_reset,
            "I'm deeply concerned about what you're sharing, and I genuinely care about you. You are not a burden — you are important. 🌟\n\n**Talk to someone you trust right now — a parent, teacher, friend, or counselor.**" + crisisHelplines + "\n\n" + calmingExercises.breathing,
            "Your pain is real, and you deserve support. This feeling won't last forever, even though it feels endless right now. Help is available. 💙\n\n**Reach out now:**" + crisisHelplines + "\n\n" + calmingExercises.visualization,
            "You are stronger than you think, and there are people who love you. Please don't face this alone. 🛡️\n\n**Immediate support:**" + crisisHelplines + "\n\n" + calmingExercises.grounding
        ],
        aggression: [
            "I can hear how intensely frustrated and angry you are right now. It is completely okay to feel furious. Let's take a deep breath together. 🌿\n\n" + calmingExercises.breathing,
            "Your anger is valid, and I understand why you're feeling this way. When anger peaks like this, our body goes into overdrive. 🧘\n\nTry this specifically to cool down:\n\n" + calmingExercises.cold_reset,
            "I hear your frustration loud and clear. It's really hard when things feel this infuriating. Let's redirect some of that heavy energy safely. 💙\n\n" + calmingExercises.muscle,
            "It sounds like you are dealing with a lot of heavy, frustrating moments right now. I'm listening to you calmly, and I'm here. 🌊\n\nPerhaps try this to anchor yourself:\n\n" + calmingExercises.grounding
        ]
    };

    // Coping strategy pool (for coping cards)
    const copingStrategies = {
        breathing: { icon: '🫁', text: 'Breathing Exercise', detail: calmingExercises.breathing },
        grounding: { icon: '🌍', text: '5-4-3-2-1 Grounding', detail: calmingExercises.grounding },
        muscle: { icon: '💆', text: 'Muscle Relaxation', detail: calmingExercises.muscle },
        visualization: { icon: '🌊', text: 'Safe Place Visualization', detail: calmingExercises.visualization },
        coldReset: { icon: '🧊', text: 'Cold Water Reset', detail: calmingExercises.cold_reset },
        journaling: { icon: '📝', text: 'Quick Journaling', detail: '📝 **Thought Release:** Grab your phone notes. Write 3 emotions you\'re feeling right now — don\'t judge them, just let them flow. Naming emotions reduces their intensity by up to 50%.' },
        music: { icon: '🎵', text: 'Music Therapy', detail: '🎵 **Music Reset:** Put on your favorite calming song and close your eyes for 2 minutes. Music activates the brain\'s reward system and can shift your mood within minutes.' },
        movement: { icon: '🚶', text: 'Gentle Walk', detail: '🚶 **Movement Break:** Stand up and walk for 5 minutes, even around your room. Stretch your arms, roll your shoulders. Movement releases endorphins — your brain\'s natural mood lifters.' },
        meditation: { icon: '🧘', text: 'Quick Meditation', detail: '🧘 **Mindful Minute:** Close your eyes. Take 5 deep breaths. Focus on the sensation of air entering and leaving. Thoughts will come — imagine them as clouds floating by.' }
    };

    // =============================================
    // HINDI FALLBACK RESPONSES
    // =============================================
    const emotionResponsesHi = {
        happy: [
            "यह सुनकर बहुत अच्छा लगा! 🌟 आपकी सकारात्मक ऊर्जा वाकई प्रेरणादायक है। इस खुशी को किसने जगाया?",
            "मैं आपके लिए बहुत खुश हूं! 😊 ये पल बहुत कीमती हैं — इन्हें मन में संजो कर रखें। और बताइए!",
            "बहुत बढ़िया! 💚 आप इस खुशी के हकदार हैं। आज की सबसे अच्छी बात क्या रही?",
            "आपकी सकारात्मकता संक्रामक है! 🎉 इस एहसास को याद रखिए। क्या जश्न मना रहे हैं?",
        ],
        neutral: [
            "आपसे बात करके अच्छा लगा। मैं यहाँ हूं बिना किसी निर्णय के — आज क्या चल रहा है मन में? 💚",
            "मैं सुन रहा हूं। कभी-कभी एक सामान्य दिन भी अच्छा दिन होता है। कुछ खास बात करना चाहेंगे? 🌿",
            "आपका यहाँ आना अच्छा लगा। क्या कुछ ऐसा है जो आप दिल से कहना चाहते हैं? 🤗",
            "मैं ध्यान से सुन रहा हूं। आपके मन में क्या चल रहा है? 💙",
        ],
        stressed: [
            `मैं समझ सकता हूं कि आप पर बहुत दबाव है। यह बिल्कुल स्वाभाविक है। चलिए साथ मिलकर इससे निपटते हैं। 🌱

🫁 **बॉक्स ब्रीदिंग आजमाएं:** 4 सेकंड श्वास लें → 4 सेकंड रोकें → 4 सेकंड छोड़ें → 4 सेकंड रोकें। 4 बार दोहराएं।`,
            `लगता है आपके कंधों पर बहुत बोझ है। तनाव महसूस करना पहला स्वस्थ कदम है। 🧘

🌍 **5-4-3-2-1 ग्राउंडिंग:** 5 चीज़ें जो दिखती हैं, 4 जो सुनाई देती हैं, 3 जो छू सकते हैं, 2 जो सूंघ सकते हैं, 1 जो चख सकते हैं।`,
            `तनाव आपका शरीर कह रहा है "थोड़ा रुको।" आप इसमें अकेले नहीं हैं — मैं मदद करने के लिए यहाँ हूं। 💙

💆 **मांसपेशी शिथिलता:** अपनी मुट्ठियां 5 सेकंड के लिए कसें, फिर छोड़ें। कंधों और चेहरे पर भी दोहराएं।`,
        ],
        sad: [
            `मुझे सच में खेद है कि आप ऐसा महसूस कर रहे हैं। आपकी भावनाएं बिल्कुल सच्ची हैं, और इन्हें व्यक्त करने में साहस लगता है। 💙

🌊 **सुरक्षित जगह की कल्पना:** आंखें बंद करें। अपनी सबसे शांत जगह की कल्पना करें। वहाँ के रंग, आवाज़ें, एहसास नोटिस करें।`,
            `यह सुनना भारी लगा, और आपने मुझ पर भरोसा किया इसके लिए शुक्रिया। यह बोझ अकेले मत उठाइए। 🌸

🫁 **साथ मिलकर करें:** 4 सेकंड श्वास लें → 4 सेकंड रोकें → 4 सेकंड छोड़ें → 4 सेकंड रोकें।`,
            `उदास होना इंसान होने का हिस्सा है — यह दिखाता है कि आप गहराई से महसूस करते हैं। मैं इस पल में आपके साथ हूं। 💛

🌍 **ग्राउंडिंग:** अभी 5 चीज़ें नाम बताइए जो आप देख सकते हैं।`,
        ],
        depressed: [
            `मैं आपकी बात सुन रहा हूं, और आपकी ज़िंदगी बेहद कीमती है। जो आप अभी महसूस कर रहे हैं वो अस्थायी है, भले ही ऐसा न लगे। 💚

**कृपया अभी किसी से मदद लें:**
• आपातकाल: 112 (24/7)
• iCall: 9152987821 (सोमवार-शनिवार)
• छात्र हेल्पलाइन: 1800-599-0019 (टोल-फ्री)`,
            `मुझे आपकी बहुत चिंता है, और मैं सच में परवाह करता हूं। आप बोझ नहीं हैं — आप महत्वपूर्ण हैं। 🌟

**अभी किसी विश्वसनीय व्यक्ति से बात करें:**
• iCall: 9152987821
• छात्र हेल्पलाइन: 1800-599-0019
• आपातकाल: 112`,
        ],
        aggression: [
            `मैं समझ सकता हूं कि आप कितने गुस्से में हैं अभी। गुस्सा महसूस करना बिल्कुल ठीक है। चलिए एक गहरी सांस लेते हैं। 🌿

🫁 **बॉक्स ब्रीदिंग:** 4 सेकंड श्वास लें → 4 सेकंड रोकें → 4 सेकंड छोड़ें → 4 रोकें।`,
            `आपका गुस्सा सही है, और मैं समझता हूं क्यों। जब गुस्सा बहुत बढ़ जाए तो शरीर overdrive में चला जाता है। 🧘

🧊 **ठंडे पानी से रीसेट:** चेहरे पर ठंडा पानी छिड़कें — यह तुरंत शांत प्रतिक्रिया सक्रिय करता है।`,
        ]
    };

    // =============================================
    // HINDI CHAT QUICK-REPLY BUTTONS (inject after welcome chips)
    // =============================================
    function injectHindiChatButtons() {
        const lang = localStorage.getItem('wellora_lang') || 'en';
        const container = document.querySelector('.welcome-chips');
        if (!container) return;

        // Remove old dynamic buttons if any
        container.querySelectorAll('.welcome-chip-dynamic').forEach(b => b.remove());

        if (lang !== 'hi') return;

        const hindiChips = [
            { label: '📚 परीक्षा का तनाव', message: 'मुझे परीक्षा की वजह से बहुत तनाव हो रहा है' },
            { label: '💙 अकेलापन', message: 'मुझे अकेलापन और असंबद्धता महसूस हो रही है' },
            { label: '🧘 मुकाबला रणनीतियां', message: 'मुझे तनाव से निपटने की रणनीतियां चाहिए' },
            { label: '😊 सकारात्मक महसूस', message: 'आज मैं बहुत अच्छा महसूस कर रहा हूं!' },
        ];

        // Replace existing chip text content in Hindi
        const existingChips = container.querySelectorAll('.welcome-chip:not(.welcome-chip-dynamic)');
        hindiChips.forEach((chip, i) => {
            if (existingChips[i]) {
                existingChips[i].setAttribute('data-message', chip.message);
            }
        });
    }

    // Fallback response generator (keyword-based)
    function generateFallbackResponse(userMessage) {
        const analysis = analyzeEmotion(userMessage);
        const strikeRange = updateStrike(analysis.emotion);
        const strikeConfig = strikeResponses[strikeRange];

        // Save emotion to server
        saveEmotion(analysis.emotion, analysis.confidence, userMessage);

        // Get emotion-specific response (Hindi or English)
        const lang = localStorage.getItem('wellora_lang') || 'en';
        const pool = lang === 'hi' ? emotionResponsesHi : emotionResponses;
        const responses = pool[analysis.emotion] || emotionResponses[analysis.emotion];
        let responseText = responses[Math.floor(Math.random() * responses.length)];

        // Apply strike-level modifications
        responseText = strikeConfig.prefix + responseText + strikeConfig.suffix;

        // Show keyword alert for high/emergency
        if (strikeRange === 'high' || strikeRange === 'emergency') {
            showKeywordAlert();
        }

        // Show emergency modal for crisis
        if (analysis.isCrisis) {
            setTimeout(() => {
                emergencyModal.classList.add('active');
            }, 2000);
        }

        // Determine coping cards
        let showCoping = false;
        if (strikeConfig.copingLevel === 'light' && analysis.emotion !== 'happy') {
            showCoping = true;
        } else if (strikeConfig.copingLevel === 'medium' || strikeConfig.copingLevel === 'full') {
            showCoping = true;
        }

        return {
            text: responseText,
            emotion: analysis.emotion,
            confidence: analysis.confidence,
            sentiment: mapEmotionToSentiment(analysis.emotion),
            showCoping,
            isCrisis: analysis.isCrisis
        };
    }

    // AI-powered response generator with fallback
    async function generateResponse(userMessage) {
        console.log('🔄 generateResponse called with:', userMessage);

        const analysis = analyzeEmotion(userMessage);
        console.log('🎭 Emotion analysis in generateResponse:', analysis);

        const strikeRange = updateStrike(analysis.emotion);
        console.log('📊 Strike range:', strikeRange, 'Strike level:', strikeLevel);

        const strikeConfig = strikeResponses[strikeRange];

        // Save emotion to server
        saveEmotion(analysis.emotion, analysis.confidence, userMessage);

        // Show keyword alert for high/emergency
        if (strikeRange === 'high' || strikeRange === 'emergency') {
            showKeywordAlert();
        }

        // Show emergency modal for crisis
        if (analysis.isCrisis) {
            setTimeout(() => {
                emergencyModal.classList.add('active');
            }, 2000);
        }

        // Determine coping cards
        let showCoping = false;
        if (strikeConfig.copingLevel === 'light' && analysis.emotion !== 'happy') {
            showCoping = true;
        } else if (strikeConfig.copingLevel === 'medium' || strikeConfig.copingLevel === 'full') {
            showCoping = true;
        }

        // Try AI-powered response
        try {
            console.log('🌐 Attempting AI API call...');

            // Build conversation context (last 8 messages for context)
            const context = conversationHistory.slice(-8);
            console.log('📚 Context messages:', context.length);

            const currentLang = localStorage.getItem('wellora_lang') || 'en';
            const apiUrl = `${API_BASE}/api/ai/chat`;
            console.log('🔗 API URL:', apiUrl);

            const requestBody = {
                message: userMessage,
                context: context,
                emotion: analysis.emotion,
                userName: currentUser.name || 'Friend'
            };
            console.log('📤 Request body:', requestBody);

            const aiResult = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            console.log('📥 API response status:', aiResult.status, aiResult.statusText);

            if (!aiResult.ok) {
                throw new Error(`API returned ${aiResult.status}: ${aiResult.statusText}`);
            }

            const aiData = await aiResult.json();
            console.log('✅ AI data received:', aiData);

            if (aiData && aiData.response) {
                // Use AI response
                let responseText = aiData.response;

                // Still apply emergency suffix for crisis situations
                if (analysis.isCrisis || strikeRange === 'emergency') {
                    responseText += strikeConfig.suffix;
                }

                console.log('✅ Returning AI response');
                return {
                    text: responseText,
                    emotion: analysis.emotion,
                    confidence: analysis.confidence,
                    sentiment: mapEmotionToSentiment(analysis.emotion),
                    showCoping,
                    isCrisis: analysis.isCrisis
                };
            } else {
                console.warn('⚠️ AI response missing, using fallback');
                throw new Error('AI response was empty');
            }
        } catch (err) {
            console.error('❌ AI API error:', err);
            console.error('Error details:', err.message);
            console.log('🔄 Falling back to keyword-based responses');
        }

        // Fallback to keyword-based responses (Hindi or English)
        console.log('📝 Using fallback response system');
        const lang = localStorage.getItem('wellora_lang') || 'en';
        const pool = lang === 'hi' ? emotionResponsesHi : emotionResponses;
        const responses = pool[analysis.emotion] || emotionResponses[analysis.emotion];
        let responseText = responses[Math.floor(Math.random() * responses.length)];
        responseText = strikeConfig.prefix + responseText + strikeConfig.suffix;

        console.log('✅ Returning fallback response');
        return {
            text: responseText,
            emotion: analysis.emotion,
            confidence: analysis.confidence,
            sentiment: mapEmotionToSentiment(analysis.emotion),
            showCoping,
            isCrisis: analysis.isCrisis
        };
    }

    function mapEmotionToSentiment(emotion) {
        const map = { happy: 'positive', neutral: 'neutral', stressed: 'low', sad: 'moderate', depressed: 'critical' };
        return map[emotion] || 'neutral';
    }

    // =============================================
    // USER PROFILE
    // =============================================
    function initUserProfile() {
        const name = currentUser.name || 'User';
        const email = currentUser.email || '';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = Math.abs(hash % 360);
        const color = `hsl(${hue}, 65%, 45%)`;
        const gradient = `linear-gradient(135deg, ${color}, hsl(${hue + 30}, 65%, 55%))`;

        // Set navbar avatar
        userAvatar.textContent = initials;
        userAvatar.style.background = gradient;
        userNameEl.textContent = name;

        // Set dropdown avatar
        userAvatarLarge.textContent = initials;
        userAvatarLarge.style.background = gradient;
        dropdownUserName.textContent = name;
        dropdownUserEmail.textContent = email;
    }

    initUserProfile();

    // User Profile Dropdown Toggle
    userProfileDisplay.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!userDropdown.contains(e.target) && !userProfileDisplay.contains(e.target)) {
            userDropdown.classList.remove('show');
        }
    });

    // Dropdown logout button
    dropdownLogoutBtn.addEventListener('click', () => {
        localStorage.removeItem('wellora_user');
        window.location.href = 'auth.html';
    });

    function getUserInitials() {
        const name = currentUser.name || 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    function getUserAvatarStyle() {
        const name = currentUser.name || 'U';
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = Math.abs(hash % 360);
        return `background: linear-gradient(135deg, hsl(${hue}, 65%, 45%), hsl(${hue + 30}, 65%, 55%)); color: white; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 0.7rem;`;
    }

    // =============================================
    // SPEECH-TO-TEXT
    // =============================================
    function initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            micBtn.style.display = 'none';
            return;
        }

        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = localStorage.getItem('wellora_lang') === 'hi' ? 'hi-IN' : 'en-US';

        recognition.onstart = () => {
            isRecording = true;
            micBtn.classList.add('recording');
            voiceStatus.style.display = 'inline';
        };

        recognition.onresult = (event) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            chatInput.value = transcript;
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
        };

        recognition.onend = () => {
            isRecording = false;
            micBtn.classList.remove('recording');
            voiceStatus.style.display = 'none';
        };

        recognition.onerror = () => {
            isRecording = false;
            micBtn.classList.remove('recording');
            voiceStatus.style.display = 'none';
        };
    }

    initSpeechRecognition();

    micBtn.addEventListener('click', () => {
        if (!recognition) return;
        if (isRecording) recognition.stop();
        else recognition.start();
    });

    // =============================================
    // TEXT-TO-SPEECH
    // =============================================
    function speakText(text) {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();

        const cleanText = text
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/[•🫁🧊📞🌅🌿📝🤝🤗💚💙💛🌸🌱🌍📱🎨📖🛡️🔒🌐🤖📊🚨⚠️😊😐😟😔⚠🎉🌟🏃📅💬🧩📋📈🆘❤️💡🎵🚶🧘🍵🌊💆🐾🌳✍️🎶🌈🎯☕🧠🛌🍎🎨🏋️🌙🤝🌸🧊🫁🌿🌱]/g, '')
            .replace(/\n/g, '. ')
            .trim();

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v =>
            v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')
        ) || voices.find(v => v.lang.startsWith('en'));
        if (preferredVoice) utterance.voice = preferredVoice;

        window.speechSynthesis.speak(utterance);
    }

    if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }

    // =============================================
    // FILE SHARING & MEDIA ANALYSIS
    // =============================================
    attachBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fileSize = (file.size / 1024).toFixed(1);
        const fileExt = file.name.split('.').pop().toLowerCase();

        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (ev) => addImageMessage(ev.target.result, file.name);
            reader.readAsDataURL(file);
        } else if (fileExt === 'txt' || fileExt === 'md' || fileExt === 'csv' || fileExt === 'json') {
            // Text-based files — extract and analyze
            addMessage(`📄 Uploaded: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const content = ev.target.result;
                await analyzeFileContent(content, file.name, 'text');
            };
            reader.readAsText(file);
        } else if (fileExt === 'pdf') {
            // PDF — attempt text extraction
            addMessage(`📑 Uploaded PDF: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            const reader = new FileReader();
            reader.onload = async (ev) => {
                try {
                    // Try basic PDF text extraction
                    const text = extractTextFromPDF(ev.target.result);
                    if (text && text.length > 20) {
                        await analyzeFileContent(text, file.name, 'pdf');
                    } else {
                        removeTypingIndicator();
                        addMessage(`📑 **PDF received:** ${file.name}\n\nI received your PDF file. For the best analysis, you can also paste the key text content directly in the chat, and I'll help you understand, summarize, or discuss it. 💚`, false, 'neutral', false, null);
                    }
                } catch {
                    removeTypingIndicator();
                    addMessage(`📑 **PDF received:** ${file.name}\n\nI received your PDF. You can paste specific text from it here, and I'll help analyze, summarize, or answer questions about it! 💚`, false, 'neutral', false, null);
                }
            };
            reader.readAsArrayBuffer(file);
        } else if (file.type.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a'].includes(fileExt)) {
            addMessage(`🎵 Uploaded audio: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addMessage(`🎵 **Audio file received:** ${file.name}\n\nI've noted your audio file. While I can't play audio directly, I'm here to discuss anything related to it. Is this a voice note, music, or a recording you'd like to talk about? 💚`, false, 'neutral', false, null);
            }, 1000);
        } else if (file.type.startsWith('video/') || ['mp4', 'webm', 'avi', 'mov'].includes(fileExt)) {
            addMessage(`🎬 Uploaded video: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addMessage(`🎬 **Video file received:** ${file.name}\n\nI've noted your video file. Would you like to tell me about what's in it? I'm happy to discuss the content or how it made you feel. 💚`, false, 'neutral', false, null);
            }, 1000);
        } else if (['ppt', 'pptx'].includes(fileExt)) {
            addMessage(`📊 Uploaded presentation: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addMessage(`📊 **Presentation received:** ${file.name}\n\nI've received your PowerPoint file. If you'd like me to help with it, you can paste the slide content or key points here, and I'll help summarize, review, or provide feedback! 💚`, false, 'neutral', false, null);
            }, 1000);
        } else {
            addMessage(`📎 Shared file: ${file.name} (${fileSize} KB)`, true);
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addMessage(`📎 **File received:** ${file.name}\n\nI've noted your file. If it contains text content you'd like me to analyze, feel free to paste it in the chat! 💚`, false, 'neutral', false, null);
            }, 1000);
        }
        fileInput.value = '';
    });

    // Basic PDF text extraction (works for text-based PDFs)
    function extractTextFromPDF(arrayBuffer) {
        try {
            const bytes = new Uint8Array(arrayBuffer);
            const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
            // Extract readable text between stream markers
            const textParts = [];
            const streamRegex = /stream\s*([\s\S]*?)\s*endstream/g;
            let match;
            while ((match = streamRegex.exec(text)) !== null) {
                const cleaned = match[1].replace(/[^\x20-\x7E\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
                if (cleaned.length > 5) textParts.push(cleaned);
            }
            // Also try extracting parenthesized text (PDF text objects)
            const parenRegex = /\(([^)]+)\)/g;
            while ((match = parenRegex.exec(text)) !== null) {
                if (match[1].length > 3 && /[a-zA-Z]/.test(match[1])) {
                    textParts.push(match[1]);
                }
            }
            return textParts.join(' ').substring(0, 10000);
        } catch {
            return '';
        }
    }

    // Send extracted file content to AI for analysis
    async function analyzeFileContent(content, fileName, fileType) {
        try {
            const result = await fetch(`${API_BASE}/api/ai/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, fileName, fileType })
            });
            const data = await result.json();
            removeTypingIndicator();
            addMessage(data.analysis, false, 'neutral', false, null);
        } catch {
            removeTypingIndicator();
            // Fallback: show a preview of the content
            const preview = content.substring(0, 500);
            addMessage(`📄 **File: ${fileName}**\n\nHere's a preview of the content:\n\n${preview}${content.length > 500 ? '...' : ''}\n\nFeel free to ask me any questions about this content! 💚`, false, 'neutral', false, null);
        }
    }

    function addImageMessage(dataUrl, fileName) {
        if (chatWelcome) chatWelcome.style.display = 'none';
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message message-user';
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const initials = getUserInitials();

        messageDiv.innerHTML = `
            <div class="message-avatar user-msg-avatar" style="${getUserAvatarStyle()}">${initials}</div>
            <div class="message-content">
                <div class="message-bubble">
                    <img src="${dataUrl}" alt="${fileName}" class="chat-image" onclick="window.open('${dataUrl}')">
                    <p class="file-name">📸 ${fileName}</p>
                </div>
                <div class="message-time">${timeStr}</div>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage("Thank you for sharing that image! 📸 I can see you've shared something. Would you like to tell me about what's in the image, or is there something on your mind you'd like to talk about? 💚", false, 'neutral', false, 'neutral');
        }, 1200);
    }

    // =============================================
    // MESSAGE DISPLAY
    // =============================================
    function addMessage(text, isUser = false, sentiment = null, showCoping = false, emotion = null, saveToServer = true) {
        console.log('💬 addMessage called:', { text: text.substring(0, 50) + '...', isUser, sentiment, emotion });

        if (chatWelcome) {
            console.log('👋 Hiding welcome screen');
            chatWelcome.style.display = 'none';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'message-user' : 'message-bot'}`;
        console.log('📦 Message div created with class:', messageDiv.className);

        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let avatarHTML;
        if (isUser) {
            avatarHTML = `<div class="message-avatar user-msg-avatar" style="${getUserAvatarStyle()}">${getUserInitials()}</div>`;
        } else {
            avatarHTML = `<div class="message-avatar ai-avatar">AI</div>`;
        }

        // Emotion badge for user messages
        let emotionBadgeHTML = '';
        if (emotion && isUser) {
            const emotionConfig = {
                happy: { emoji: '😊', label: 'Happy', class: 'emotion-happy' },
                neutral: { emoji: '😐', label: 'Neutral', class: 'emotion-neutral' },
                stressed: { emoji: '😰', label: 'Stressed', class: 'emotion-stressed' },
                sad: { emoji: '😢', label: 'Sad', class: 'emotion-sad' },
                depressed: { emoji: '😞', label: 'Depressed', class: 'emotion-depressed' },
                aggression: { emoji: '😡', label: 'Aggression', class: 'emotion-aggression' },
                anxious: { emoji: '😥', label: 'Anxious', class: 'emotion-anxious' } // Added anxious
            };
            const ec = emotionConfig[emotion] || emotionConfig.neutral;
            // Add confidence score if available via global or argument (passed in generateResponse)
            const confString = window.lastDetectedConfidence ? ` <span class="emotion-conf">(${Math.round(window.lastDetectedConfidence * 100)}%)</span>` : '';
            emotionBadgeHTML = `<div class="emotion-badge ${ec.class}">${ec.emoji} ${ec.label}${confString}</div>`;
        }

        // Sentiment indicator for bot messages
        let sentimentHTML = '';
        if (sentiment && !isUser) {
            const sentimentEmojis = {
                positive: { emoji: '😊', label: 'Positive mood', class: 'sentiment-positive' },
                neutral: { emoji: '😐', label: 'Processing...', class: 'sentiment-neutral' },
                low: { emoji: '😟', label: 'Stress detected', class: 'sentiment-neutral' },
                moderate: { emoji: '😔', label: 'Sadness detected', class: 'sentiment-negative' },
                high: { emoji: '⚠️', label: 'Severe distress', class: 'sentiment-negative' },
                critical: { emoji: '🚨', label: 'CRISIS — Help suggested', class: 'sentiment-critical' }
            };
            const s = sentimentEmojis[sentiment] || sentimentEmojis.neutral;
            sentimentHTML = `<div class="sentiment-indicator ${s.class}">${s.emoji} ${s.label}</div>`;
        }

        // Coping cards
        let copingHTML = '';
        // --- SMART COPING STRATEGIES INJECTION ---
        // If it's a bot message and the user's last detected emotion was negative, append coping cards
        // The `emotion` parameter here refers to the user's emotion that triggered this bot response
        if (!isUser && emotion && ['stressed', 'sad', 'depressed', 'aggression', 'anxious'].includes(emotion.toLowerCase())) {
            copingHTML = generateCopingCardsHTML(emotion);
        } else if (showCoping && !isUser) { // Fallback to original showCoping logic if no specific negative emotion
            copingHTML = generateCopingCardsHTML(); // Generate random if no specific emotion
        }
        // -----------------------------------------

        // --- MUSIC THERAPY INJECTION ---
        let musicHTML = '';
        if (!isUser && emotion && typeof window.welloraGetMusicHTML === 'function' &&
            ['stressed', 'sad', 'depressed', 'aggression', 'anxious', 'lonely', 'angry'].includes(emotion.toLowerCase())) {
            musicHTML = window.welloraGetMusicHTML(emotion);
        }
        // -----------------------------------------

        // TTS button for bot messages
        let ttsHTML = '';
        if (!isUser) {
            ttsHTML = `<button class="tts-btn" title="Listen to this response">🔊</button>`;
        }

        // Format text
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        messageDiv.innerHTML = `
            ${avatarHTML}
            <div class="message-content">
                <div class="message-bubble">${formattedText}</div>
                ${emotionBadgeHTML}
                ${sentimentHTML}
                ${copingHTML}
                ${musicHTML}
                <div class="message-meta">
                    <span class="message-time">${timeStr}</span>
                    ${ttsHTML}
                </div>
            </div>
        `;

        console.log('➕ Appending message to chatMessages');
        chatMessages.appendChild(messageDiv);
        console.log('✅ Message appended successfully');

        console.log('📜 Scrolling to bottom');
        chatMessages.scrollTop = chatMessages.scrollHeight;
        console.log('✅ Scrolled to bottom');

        // Coping card clicks
        messageDiv.querySelectorAll('.coping-card').forEach(card => {
            card.addEventListener('click', () => {
                addMessage(card.getAttribute('data-detail'), false, 'positive', false, null);
            });
        });

        // TTS button
        const ttsBtn = messageDiv.querySelector('.tts-btn');
        if (ttsBtn) {
            ttsBtn.addEventListener('click', () => {
                speakText(text);
                ttsBtn.classList.add('speaking');
                const checkDone = setInterval(() => {
                    if (!window.speechSynthesis.speaking) {
                        clearInterval(checkDone);
                        ttsBtn.classList.remove('speaking');
                    }
                }, 200);
            });
        }

        // History
        console.log('📚 Adding to conversation history');
        conversationHistory.push({ text, isUser, sentiment, emotion, time: timeStr });
        console.log('✅ Conversation history updated, total messages:', conversationHistory.length);

        // Save to server
        if (saveToServer) {
            console.log('💾 Saving message to server');
            saveChatMessage(text, isUser, sentiment, emotion, timeStr);
        }

        console.log('✅ addMessage completed successfully');
    }

    // Helper function to generate coping cards HTML
    function generateCopingCardsHTML(emotion = null) {
        const strategies = Object.values(copingStrategies);
        let selectedStrategies = [];

        if (emotion) {
            // Filter strategies by emotion if available, otherwise pick random
            const relevantStrategies = strategies.filter(s => s.emotions && s.emotions.includes(emotion.toLowerCase()));
            if (relevantStrategies.length > 0) {
                selectedStrategies = relevantStrategies.sort(() => 0.5 - Math.random()).slice(0, 3);
            } else {
                selectedStrategies = strategies.sort(() => 0.5 - Math.random()).slice(0, 3);
            }
        } else {
            selectedStrategies = strategies.sort(() => 0.5 - Math.random()).slice(0, 3);
        }

        if (selectedStrategies.length === 0) return '';

        let html = '<div class="coping-cards">';
        selectedStrategies.forEach(s => {
            html += `<button class="coping-card" data-detail="${s.detail.replace(/"/g, '&quot;')}">${s.icon} ${s.text}</button>`;
        });
        html += '</div>';
        return html;
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message message-bot';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="message-avatar ai-avatar">AI</div>
            <div class="message-content">
                <div class="typing-indicator" style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                    <div id="typingStatusText" style="font-size: 0.75rem; color: var(--gemini-text-secondary); margin-top: 4px; font-style: italic;">Analyzing emotional state...</div>
                </div>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Multi-step thinking simulation
        const statusText = document.getElementById('typingStatusText');
        if (statusText) {
            setTimeout(() => {
                if (document.getElementById('typingIndicator')) statusText.textContent = "Detecting signals...";
            }, 800);
            setTimeout(() => {
                if (document.getElementById('typingIndicator')) statusText.textContent = "Generating supportive response...";
            }, 1800);
        }
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    // =============================================
    // SEND MESSAGE
    // =============================================
    async function sendMessage(text) {
        console.log('💬 sendMessage called with:', text);

        if (!text || !text.trim()) {
            console.log('⚠️ Empty message, returning');
            return;
        }

        const trimmed = text.trim();
        console.log('✅ Processing message:', trimmed);

        // Analyze emotion for user message
        const analysis = analyzeEmotion(trimmed);
        console.log('🎭 Emotion analysis:', analysis);

        // Store for UI display
        window.lastDetectedConfidence = analysis.confidence;
        window.lastDetectedEmotion = analysis.emotion; // Store last detected emotion for bot response

        // Add user message with emotion badge
        console.log('📝 Adding user message to chat...');
        addMessage(trimmed, true, null, false, analysis.emotion);
        console.log('✅ User message added');

        chatInput.value = '';
        chatInput.style.height = 'auto';

        console.log('⏳ Showing typing indicator...');
        showTypingIndicator();

        // Crisis Detection UI trigger
        if (['depressed', 'aggression', 'sad', 'stressed', 'anxious'].includes(analysis.emotion.toLowerCase())) {
            if (keywordAlert) keywordAlert.style.display = 'flex';
            // Automatically show emergency modal on high strike levels detected
            if (strikeLevel >= MAX_STRIKE - 2) {
                emergencyModal.classList.add('active');
            }
        }

        try {
            console.log('🤖 Generating AI response...');
            const response = await generateResponse(trimmed);
            console.log('✅ AI response received:', response);
            console.log('📝 Response text preview:', response.text.substring(0, 100) + '...');

            removeTypingIndicator();
            console.log('💬 Adding bot message to chat...');

            // Pass the user's detected emotion to addMessage for smart coping card injection
            addMessage(response.text, false, response.sentiment, false, analysis.emotion);
            console.log('✅ Bot message added successfully');
        } catch (err) {
            console.error('❌ Error generating response:', err);
            console.error('Error stack:', err.stack);
            removeTypingIndicator();

            console.log('🔄 Using fallback response...');
            // Ultimate fallback
            const fallback = generateFallbackResponse(trimmed);
            console.log('✅ Fallback response generated:', fallback.text.substring(0, 50) + '...');
            addMessage(fallback.text, false, fallback.sentiment, false, analysis.emotion); // Pass emotion for coping cards
            console.log('✅ Fallback message added');
        }
    }

    // =============================================
    // SESSION SUMMARY GENERATOR
    // =============================================
    async function generateSessionSummary() {
        if (!currentSessionId || conversationHistory.length < 2) return null;

        // Analyze all user messages
        const userMessages = conversationHistory.filter(m => m.isUser);
        if (userMessages.length === 0) return null;

        const emotionCounts = { happy: 0, neutral: 0, stressed: 0, sad: 0, depressed: 0, aggression: 0, anxious: 0 }; // Added anxious
        userMessages.forEach(msg => {
            const analysis = analyzeEmotion(msg.text);
            emotionCounts[analysis.emotion]++;
        });

        // Find dominant emotion
        let dominantEmotion = 'neutral';
        let maxCount = 0;
        for (const [emotion, count] of Object.entries(emotionCounts)) {
            if (count > maxCount) {
                maxCount = count;
                dominantEmotion = emotion;
            }
        }

        // Calculate percentages
        const total = userMessages.length;
        const breakdown = {};
        for (const [emotion, count] of Object.entries(emotionCounts)) {
            if (count > 0) {
                breakdown[emotion] = Math.round((count / total) * 100);
            }
        }

        // Generate textual summary
        const emotionNames = { happy: 'Happy', neutral: 'Neutral', stressed: 'Stressed', sad: 'Sad', depressed: 'Depressed', aggression: 'Aggression', anxious: 'Anxious' }; // Added anxious
        let summaryText = `**Session Summary**\n\n`;
        summaryText += `**Messages exchanged:** ${conversationHistory.length} (${userMessages.length} from you)\n`;
        summaryText += `**Dominant mood:** ${emotionNames[dominantEmotion]}\n`;
        summaryText += `**Final wellness proxy:** ${strikeLevel}/${MAX_STRIKE}\n\n`;
        summaryText += `**Emotion Breakdown:**\n`;
        for (const [emotion, pct] of Object.entries(breakdown)) {
            summaryText += `• ${emotionNames[emotion]}: ${pct}%\n`;
        }

        if (strikeLevel >= 4) {
            summaryText += `\n**Important:** Elevated distress was detected during this session. Consider reaching out to a trusted person or calling Student Helpline: 1800-599-0019.`;
        }

        // Save to server
        try {
            await fetch(`${API_BASE}/api/session/summary/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: currentSessionId,
                    userId: currentUser.id,
                    summary: summaryText,
                    dominantEmotion,
                    emotionBreakdown: breakdown,
                    totalMessages: conversationHistory.length,
                    strikeLevel: Math.round(strikeLevel)
                })
            });
        } catch (err) {
            console.error('Failed to save session summary:', err);
        }

        return {
            text: summaryText,
            dominantEmotion,
            breakdown,
            totalMessages: conversationHistory.length,
            strikeLevel: Math.round(strikeLevel)
        };
    }

    function showSessionSummary(summary) {
        if (!summary) return;

        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'session-summary-card';

        const formattedText = summary.text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        // Build emotion bar chart
        let barHTML = '<div class="summary-bars">';
        const emotionColors = { happy: '#4CAF50', neutral: '#9E9E9E', stressed: '#FF9800', sad: '#42A5F5', depressed: '#F44336', aggression: '#D32F2F', anxious: '#FFEB3B' }; // Added anxious
        for (const [emotion, pct] of Object.entries(summary.breakdown)) {
            barHTML += `<div class="summary-bar-row">
                <span class="bar-label">${emotion}</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${pct}%; background: ${emotionColors[emotion]}"></div></div>
                <span class="bar-pct">${pct}%</span>
            </div>`;
        }
        barHTML += '</div>';

        summaryDiv.innerHTML = `
            <div class="summary-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 8px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                <strong>Chat Session Summary</strong>
            </div>
            <div class="summary-body">
                ${formattedText}
                ${barHTML}
            </div>
        `;

        chatMessages.appendChild(summaryDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // =============================================
    // KEYWORD ALERT
    // =============================================
    function showKeywordAlert() {
        keywordAlert.style.display = 'block';
    }

    // =============================================
    // CHAT SESSIONS
    // =============================================
    async function createNewSession() {
        try {
            const response = await fetch(`${API_BASE}/api/sessions/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id })
            });
            const data = await response.json();
            if (data.session) {
                currentSessionId = data.session.id;
                strikeLevel = 0;
                updateStrikeUI();
                sessions.unshift(data.session);
                renderSessionList();
                return data.session;
            }
        } catch (err) {
            console.error('Failed to create session:', err);
        }
        return null;
    }

    async function loadSessions() {
        try {
            const response = await fetch(`${API_BASE}/api/sessions/${currentUser.id}`);
            const data = await response.json();
            sessions = data.sessions || [];

            if (sessions.length > 0) {
                currentSessionId = sessions[0].id;
                strikeLevel = sessions[0].strikeLevel || 0;
                updateStrikeUI();
                renderSessionList();
                await loadSessionChat(sessions[0].id);
            } else {
                await createNewSession();
            }
        } catch (err) {
            console.error('Failed to load sessions:', err);
            await createNewSession();
        }
    }

    async function loadSessionChat(sessionId) {
        try {
            const response = await fetch(`${API_BASE}/api/chat/session/${sessionId}`);
            const data = await response.json();

            chatMessages.innerHTML = '';
            chatMessages.appendChild(chatWelcome);
            conversationHistory = [];

            if (data.history && data.history.length > 0) {
                chatWelcome.style.display = 'none';
                data.history.forEach(msg => {
                    addMessage(msg.text, msg.isUser, msg.sentiment, false, msg.emotion, false);
                });
            } else {
                chatWelcome.style.display = 'flex';
            }

            currentSessionId = sessionId;

            // Restore strike level
            const session = sessions.find(s => s.id === sessionId);
            strikeLevel = session?.strikeLevel || 0;
            updateStrikeUI();

            highlightActiveSession(sessionId);
        } catch (err) {
            console.error('Failed to load session chat:', err);
        }
    }

    function renderSessionList() {
        chatList.innerHTML = '';
        sessions.forEach(session => {
            const item = document.createElement('div');
            item.className = `chat-list-item ${session.id === currentSessionId ? 'active' : ''}`;
            item.dataset.sessionId = session.id;

            const date = new Date(session.updatedAt);
            const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

            // Strike indicator dot
            const sl = session.strikeLevel || 0;
            let dotColor = '#4CAF50';
            if (sl > 1 && sl <= 3) dotColor = '#FFC107';
            else if (sl > 3 && sl <= 5) dotColor = '#FF9800';
            else if (sl > 5) dotColor = '#F44336';

            item.innerHTML = `
                <div class="chat-list-icon" style="position: relative;">💬
                    <span class="session-strike-dot" style="background: ${dotColor}"></span>
                </div>
                <div class="chat-list-info">
                    <span class="chat-list-title">${session.title || 'New Conversation'}</span>
                    <span class="chat-list-preview">${dateStr}</span>
                </div>
                <button class="session-delete-btn" data-session-id="${session.id}" title="Delete session">×</button>
            `;

            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('session-delete-btn')) return;
                loadSessionChat(session.id);
            });

            const deleteBtn = item.querySelector('.session-delete-btn');
            deleteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (sessions.length <= 1) return;
                try {
                    await fetch(`${API_BASE}/api/sessions/${session.id}`, { method: 'DELETE' });
                    sessions = sessions.filter(s => s.id !== session.id);
                    if (currentSessionId === session.id) {
                        currentSessionId = sessions[0]?.id;
                        if (currentSessionId) await loadSessionChat(currentSessionId);
                    }
                    renderSessionList();
                } catch (err) {
                    console.error('Failed to delete session:', err);
                }
            });

            chatList.appendChild(item);
        });
    }

    function highlightActiveSession(sessionId) {
        document.querySelectorAll('.chat-list-item').forEach(item => {
            item.classList.toggle('active', item.dataset.sessionId === sessionId);
        });
    }

    // Search sessions
    searchChats.addEventListener('input', () => {
        const query = searchChats.value.toLowerCase();
        document.querySelectorAll('.chat-list-item').forEach(item => {
            const title = item.querySelector('.chat-list-title').textContent.toLowerCase();
            item.style.display = title.includes(query) ? '' : 'none';
        });
    });

    // =============================================
    // EVENT LISTENERS
    // =============================================

    console.log('🎯 Chatbot initialized. Elements:', {
        chatInput: !!chatInput,
        chatInputElement: chatInput,
        sendBtn: !!sendBtn,
        sendBtnElement: sendBtn,
        chatMessages: !!chatMessages,
        chatInputDisabled: chatInput?.disabled,
        chatInputReadOnly: chatInput?.readOnly,
        chatInputValue: chatInput?.value,
        chatInputType: chatInput?.type,
        chatInputTagName: chatInput?.tagName
    });

    // Test if we can set value programmatically
    if (chatInput) {
        setTimeout(() => {
            console.log('🧪 Testing programmatic value set...');
            chatInput.value = 'TEST';
            console.log('✅ Value set to:', chatInput.value);
            setTimeout(() => {
                chatInput.value = '';
                console.log('✅ Value cleared');
            }, 1000);
        }, 2000);
    }

    // Focus the input on page load
    if (chatInput) {
        setTimeout(() => {
            chatInput.focus();
            console.log('✅ Input focused');
        }, 500);
    }

    sendBtn.addEventListener('click', () => {
        console.log('📤 Send button clicked, input value:', chatInput.value);
        sendMessage(chatInput.value);
    });

    chatInput.addEventListener('keydown', (e) => {
        console.log('⌨️ Key pressed:', e.key);
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            console.log('⌨️ Enter pressed, input value:', chatInput.value);
            sendMessage(chatInput.value);
        }
    });

    chatInput.addEventListener('input', (e) => {
        console.log('📝 Input event fired, value:', e.target.value);
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
    });

    chatInput.addEventListener('focus', () => {
        console.log('🎯 Input focused');
    });

    chatInput.addEventListener('blur', () => {
        console.log('👋 Input blurred');
    });

    chatInput.addEventListener('click', () => {
        console.log('🖱️ Input clicked');
    });

    chatInput.addEventListener('mousedown', () => {
        console.log('🖱️ Input mousedown');
    });

    chatInput.addEventListener('mouseup', () => {
        console.log('🖱️ Input mouseup');
    });

    welcomeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            sendMessage(chip.getAttribute('data-message'));
        });
    });

    moodEmojis.forEach(emoji => {
        emoji.addEventListener('click', () => {
            moodEmojis.forEach(e => e.classList.remove('selected'));
            emoji.classList.add('selected');
            const mood = emoji.getAttribute('data-mood');
            const moodMessages = {
                great: "I'm feeling great today! 😊",
                good: "I'm feeling pretty good today 🙂",
                okay: "I'm feeling okay, just a normal day 😐",
                low: "I'm feeling a bit low today 😔",
                bad: "I'm not feeling well at all today 😢"
            };
            sendMessage(moodMessages[mood]);

            fetch(`${API_BASE}/api/mood/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, mood })
            }).catch(() => { });
        });
    });

    emergencyBtn.addEventListener('click', () => emergencyModal.classList.add('active'));
    closeEmergencyModal.addEventListener('click', () => emergencyModal.classList.remove('active'));
    emergencyModal.addEventListener('click', (e) => {
        if (e.target === emergencyModal) emergencyModal.classList.remove('active');
    });

    viewHelplinesBtn.addEventListener('click', () => {
        keywordAlert.style.display = 'none';
        emergencyModal.classList.add('active');
    });

    dismissAlert.addEventListener('click', () => {
        keywordAlert.style.display = 'none';
    });

    // Architecture Panel Toggle
    if (archToggleBtn && archWorkflow) {
        archToggleBtn.addEventListener('click', () => {
            const isHidden = archWorkflow.style.display === 'none';
            archWorkflow.style.display = isHidden ? 'block' : 'none';
            archToggleBtn.innerHTML = isHidden ?
                `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg> Hide Architecture` :
                `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg> How WelloraAI Works`;
        });
    }

    // New chat — generate summary of old, then start fresh
    newChatBtn.addEventListener('click', async () => {
        // Generate summary of current session before switching
        if (conversationHistory.length >= 4) {
            const summary = await generateSessionSummary();
            if (summary) {
                showSessionSummary(summary);
                // Wait a moment for user to see summary
                await new Promise(r => setTimeout(r, 500));
            }
        }

        conversationHistory = [];
        chatMessages.innerHTML = '';
        chatMessages.appendChild(chatWelcome);
        chatWelcome.style.display = 'flex';
        keywordAlert.style.display = 'none';
        strikeLevel = 0;
        updateStrikeUI();

        await createNewSession();
    });

    // Logout — generate summary
    logoutBtn.addEventListener('click', async () => {
        if (conversationHistory.length >= 4) {
            await generateSessionSummary();
        }
        localStorage.removeItem('wellora_user');
        window.location.href = 'auth.html';
    });

    // =============================================
    // SERVER COMMUNICATION
    // =============================================
    async function saveChatMessage(text, isUser, sentiment, emotion, time) {
        try {
            await fetch(`${API_BASE}/api/chat/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    sessionId: currentSessionId,
                    text, isUser, sentiment, emotion, time
                })
            });
        } catch (err) {
            console.error('Failed to save message:', err);
        }
    }

    async function saveEmotion(emotion, confidence, messageText) {
        try {
            await fetch(`${API_BASE}/api/emotion/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    sessionId: currentSessionId,
                    emotion, confidence, messageText
                })
            });
        } catch (err) {
            console.error('Failed to save emotion:', err);
        }
    }

    // =============================================
    // DASHBOARD DATA FETCHING
    // =============================================
    async function loadDailyTip() {
        try {
            const response = await fetch(`${API_BASE}/api/wellness/daily`);
            const data = await response.json();
            if (data && data.tip && dailyTipText) {
                dailyTipText.innerHTML = `<strong>${data.tip.title}:</strong> ${data.tip.text}`;
            }
        } catch (err) {
            console.error('Failed to load daily tip:', err);
        }
    }

    async function loadMoodTrends() {
        try {
            // Fetch recent mood history to populate trends
            const response = await fetch(`${API_BASE}/api/emotion/history/${currentUser.id}`);
            const data = await response.json();

            if (data && data.length > 0) {
                // Determine morning, afternoon, evening based on timestamps
                const today = new Date().toDateString();
                const todayEmotions = data.filter(e => new Date(e.createdAt).toDateString() === today);

                let morningEmotions = [];
                let afternoonEmotions = [];
                let eveningEmotions = [];

                todayEmotions.forEach(e => {
                    const hour = new Date(e.createdAt).getHours();
                    if (hour >= 5 && hour < 12) morningEmotions.push(e.emotion);
                    else if (hour >= 12 && hour < 17) afternoonEmotions.push(e.emotion);
                    else eveningEmotions.push(e.emotion);
                });

                const getDominant = (arr) => {
                    if (arr.length === 0) return null;
                    const counts = arr.reduce((acc, val) => { acc[val] = (acc[val] || 0) + 1; return acc; }, {});
                    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
                };

                const renderEmoji = (emotion) => {
                    const map = {
                        happy: '😄', neutral: '😐', stressed: '😰', sad: '😢', depressed: '😞', aggression: '😡'
                    };
                    return map[emotion] || '--';
                };

                if (trendMorning) trendMorning.textContent = renderEmoji(getDominant(morningEmotions));
                if (trendAfternoon) trendAfternoon.textContent = renderEmoji(getDominant(afternoonEmotions));
                if (trendEvening) trendEvening.textContent = renderEmoji(getDominant(eveningEmotions));
            }
        } catch (err) {
            console.error('Failed to load mood trends:', err);
        }
    }

    // =============================================
    // INIT
    // =============================================
    loadSessions();
    updateStrikeUI();
    loadDailyTip();
    loadMoodTrends();
    injectHindiChatButtons();

    // Re-inject Hindi buttons when language toggles
    window.addEventListener('langChanged', () => {
        injectHindiChatButtons();
        // Update speech recognition lang
        if (recognition) {
            const lang = localStorage.getItem('wellora_lang') || 'en';
            recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
        }
    });

    // =============================================
    // EXPOSE FUNCTIONS FOR VOICE ASSISTANT
    // =============================================
    window.welloraAddMessage = addMessage;
    window.welloraAnalyzeEmotion = analyzeEmotion;
    window.welloraUpdateStrike = updateStrike;
    window.welloraSaveEmotion = saveEmotion;
    window.welloraGenerateResponse = generateResponse;
    Object.defineProperty(window, 'welloraCurrentUser', { get: () => currentUser });
    Object.defineProperty(window, 'welloraCurrentSessionId', { get: () => currentSessionId });

    console.log('🤖 WelloraAI v2 — Loaded');
    console.log('🧠 Sentiment Analysis Engine Active');
    console.log('⚡ Strike-Based Response System Active');
    console.log('📋 Session Summary Generator Ready');
    console.log('🎤 Voice I/O Ready');
    console.log('📂 Chat Sessions Active');
    console.log('🎙️ Voice Assistant Bridge Ready');
});

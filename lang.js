// ============================================================
// WelloraAI — Polyglot Multilingual Engine (13 Languages)
// Seamless real-time translation, speech STT/TTS mappings,
// and dynamic language switching across the entire platform.
// ============================================================

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', speechLang: 'en-US' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', speechLang: 'hi-IN' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', speechLang: 'es-ES' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', speechLang: 'fr-FR' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪', speechLang: 'de-DE' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵', speechLang: 'ja-JP' },
  { code: 'zh', name: 'Chinese', native: '简体中文', flag: '🇨🇳', speechLang: 'zh-CN' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦', speechLang: 'ar-SA', dir: 'rtl' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳', speechLang: 'mr-IN' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', speechLang: 'gu-IN' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳', speechLang: 'bn-IN' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', speechLang: 'ta-IN' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', speechLang: 'te-IN' }
];

const translations = {
  // ── ENGLISH ──────────────────────────────────────────
  en: {
    brand_name: "WelloraAI",
    nav_home: "Home",
    nav_about: "About",
    nav_features: "Features",
    nav_chat: "💬 AI Chat",
    nav_planner: "📅 Study Planner",
    nav_tracker: "🏃 Activity Tracker",
    nav_benefits: "Benefits",
    nav_emergency: "🆘 Emergency Help",
    nav_login: "Login / Register",
    nav_logout: "Logout",
    
    // Hero
    hero_badge: "🌿 AI-Powered Mental Wellness & Life Companion",
    hero_h1_1: "Your Safe Space for",
    hero_h1_2: "Mental Wellness & Growth",
    hero_desc: "A confidential, empathetic AI platform designed to provide secure emotional support for youth. Speak freely in 13+ languages. Heal gently.",
    hero_btn_chat: "💬 Start AI Chat",
    hero_btn_features: "Explore Features",
    hero_btn_breathe: "🫁 Quick Breath",
    hero_stat1_num: "24/7",
    hero_stat1_label: "AI Support",
    hero_stat2_num: "100%",
    hero_stat2_label: "Confidential",
    hero_stat3_num: "Polyglot",
    hero_stat3_label: "13+ Languages",
    hero_card1: "Voice & Speech AI",
    hero_card2: "Real-Time Mood Tracking",
    hero_card3: "100% Private & Encrypted",
    hero_scroll: "Scroll to explore",

    // Interactive Widgets
    quick_breathe_title: "Quick Box Breathing Reset",
    quick_breathe_desc: "Inhale, hold, exhale, and pause. 2 minutes lowers stress instantly.",
    quick_breathe_start: "Start Breathing Session",
    quick_breathe_stop: "Stop",
    quick_mood_title: "How are you feeling right now?",
    quick_mood_subtitle: "Tap an emotion for instant AI wellness advice",
    mood_great: "Ecstatic 😄",
    mood_good: "Good 🙂",
    mood_okay: "Okay 😐",
    mood_stressed: "Stressed 😰",
    mood_sad: "Down / Sad 😢",
    challenge_title: "Daily Wellness Affirmation",
    challenge_btn: "✨ Complete Today's Challenge",
    challenge_completed: "🎉 Awesome! Challenge Completed!",

    // About
    about_tag: "About WelloraAI",
    about_h2_1: "Transforming Youth Wellness with",
    about_h2_2: "Empathetic Intelligence",
    about_subtitle: "Empowering students worldwide with polyglot conversational AI, emotional resilience tools, and supportive guidance.",
    about_card1_title: "What is WelloraAI?",
    about_card1_text: "WelloraAI is an intelligent, confidential wellness and productivity platform built for youth. It combines natural language emotion detection, polyglot speech interaction, and evidence-based coping strategies to provide non-judgmental emotional care.",
    about_card2_title: "The Problem We Solve",
    about_card2_text: "Over 75% of young people experiencing mental distress do not seek help due to stigma, cost, and language barriers. WelloraAI breaks these obstacles with immediate, anonymous, polyglot support.",
    about_card3_title: "How WelloraAI Helps",
    about_card3_text: "Our intelligent conversational agent detects sentiment in real time, recommends personalized breathing and grounding exercises, plays therapeutic soundscapes, and seamlessly switches languages.",
    about_stat1: "Always Available",
    about_stat2: "Private & Secure",
    about_stat3: "Polyglot AI",
    about_stat4: "Coping Exercises",
    about_h1_private: "100% Private",
    about_h1_voice: "Voice Enabled",
    about_h1_ai: "AI-Powered",
    about_h1_empathetic: "Empathetic",
    about_h1_247: "24/7 Support",
    about_h1_multilingual: "Polyglot 13+",

    // Features Section
    features_tag: "Comprehensive Toolkit",
    features_h2_1: "Everything You Need for",
    features_h2_2: "Mental Well-Being",
    features_subtitle: "A complete suite of AI-powered tools tailored for emotional health, study harmony, and daily balance.",
    f1_title: "Polyglot AI Chat Support",
    f1_desc: "24/7 empathetic conversational companion supporting 13+ languages, voice interaction, and real-time emotion detection.",
    f1_tip1: "💡 Speak freely: Chat anytime in your mother tongue.",
    f1_tip2: "🌙 Night companion: Calms racing thoughts before sleep.",
    f1_tip3: "🎙️ Voice Mode: Natural spoken conversations.",
    f2_title: "Mood & Sentiment Tracker",
    f2_desc: "Log daily moods with visual emotion trend analysis and AI pattern detection to understand emotional cycles.",
    f2_tip1: "💡 Daily check-in: Track morning and evening feelings.",
    f2_tip2: "📊 Visual analytics: View mood shifts over time.",
    f2_tip3: "🎯 Trigger insights: Identify factors boosting your mood.",
    f3_title: "Self-Assessment Screening",
    f3_desc: "Confidential emotional screening quizzes with AI suggestions for early intervention and self-discovery.",
    f3_tip1: "💡 Regular audit: Check in once a week.",
    f3_tip2: "📈 Progress tracking: Observe positive improvements.",
    f3_tip3: "🩺 Safe guidance: Connect to resources if needed.",
    f4_title: "Progress & Wellness Journey",
    f4_desc: "Self-improvement graphs, emotional stability charts, and weekly milestone summaries.",
    f4_tip1: "💡 Celebrate steps: Every mindful minute counts!",
    f4_tip2: "📈 Clear goals: Set manageable weekly targets.",
    f5_title: "Emergency Crisis Helplines",
    f5_desc: "Direct access to 24/7 national emergency contacts, student support helplines, and crisis counselors.",
    f5_tip1: "💡 Save contacts: National Emergency (112), Student Helpline (1800-599-0019).",
    f5_tip2: "🚨 Instant SOS: One-tap connection in emergencies.",
    f6_title: "Holistic Activity Tracker",
    f6_desc: "Monitor sleep quality, study hours, workout routines, screen balance, and hydration with AI insights.",
    f6_tip1: "💡 Sleep priority: Aim for 7-8 hours restful sleep.",
    f6_tip2: "🧘 Daily movement: 15 mins of physical activity lifts mood.",
    f6_tip3: "💧 Hydration: Drink 8 glasses of water daily.",
    f7_title: "Smart Study Planner & Pomodoro",
    f7_desc: "Task scheduling, Pomodoro focus timer with chimes, exam countdowns, and anti-burnout study plans.",
    f7_tip1: "💡 Pomodoro power: 25 mins focus, 5 mins refresh.",
    f7_tip2: "📋 Priority sorting: Tackle high-impact tasks first.",
    f8_title: "Interpersonal Energy Tracker",
    f8_desc: "Observe how social interactions at home, college, and work impact your mental energy and boundaries.",
    f8_tip1: "💡 Energy awareness: Note uplifting vs draining chats.",
    f8_tip2: "⏸️ Solo recharge: Take 5 mins peace after meetings.",
    f9_title: "Focus Training & Mindfulness Games",
    f9_desc: "Interactive Memory Match, Breath Bubble Guide, and Color Stroop tests to boost concentration and de-stress.",
    f9_tip1: "💡 Brain warm-up: 3-min puzzle before study sessions.",
    f9_tip2: "🎮 Dopamine reset: Play Stroop game for focus.",

    // Daily Wellness
    wellness_tag: "Daily Wisdom",
    wellness_h2_1: "Today's",
    wellness_h2_2: "Wellness Suggestion",
    wellness_subtitle: "A fresh evidence-based wellness practice every day.",
    wellness_btn: "Try it now",

    // Benefits
    benefits_tag: "Why WelloraAI",
    benefits_h2_1: "Holistic Benefits &",
    benefits_h2_2: "Positive Outcomes",
    adv_title: "✨ Core Advantages",
    adv1_title: "Stigma-Free Safe Space",
    adv1_desc: "Express vulnerable thoughts freely without fear of judgment.",
    adv2_title: "Encrypted & Confidential",
    adv2_desc: "Strict data privacy with zero unconsented data sharing.",
    adv3_title: "Universal Polyglot Access",
    adv3_desc: "Speak naturally in your mother tongue across 13+ languages.",
    adv4_title: "Free & Accessible",
    adv4_desc: "Immediate emotional support for students anywhere, anytime.",
    adv5_title: "Early Stress Prevention",
    adv5_desc: "AI detects distress signals early and provides grounding tools.",
    out_title: "🎯 Expected Outcomes",
    out1_title: "Higher Emotional Resilience",
    out1_desc: "Build sustainable habits to manage pressure and anxiety.",
    out2_title: "Better Academic Focus",
    out2_desc: "Smart study planning and Pomodoro focus routines.",
    out3_title: "Healthier Daily Habits",
    out3_desc: "Balanced sleep, movement, hydration, and screen time.",
    out4_title: "Safe Emergency Guidance",
    out4_desc: "Immediate help channels when urgent support is needed.",
    out5_title: "Mindful Living",
    out5_desc: "Cultivate calmness and self-compassion every day.",

    // Emergency
    emergency_h2: "Need Immediate Crisis Support?",
    emergency_desc: "If you or a friend is in distress or crisis, please connect with these verified helplines immediately. You are never alone.",
    emergency_icall: "iCall Helpline",
    emergency_icall_hours: "Mon-Sat, 8am-10pm",
    emergency_num: "National Emergency",
    emergency_national: "Emergency Services (24/7)",
    emergency_student: "Student Helpline (KIRAN)",
    emergency_student_desc: "Toll-free, 24/7 Student Support",
    emergency_childline: "Childline Support",
    emergency_childline_desc: "Toll-Free, 24/7 Youth Care",
    emergency_note: "💚 Asking for help is an act of courage and strength.",

    // Footer
    footer_brand_desc: "WelloraAI — Intelligent, Polyglot Mental Wellness & Productivity Platform for Youth. Bridging emotional care and active support worldwide.",
    footer_quick: "Quick Links",
    footer_platform: "Platform Apps",
    footer_ethical: "Ethical AI Principles",
    footer_eth1: "🔒 End-to-end data encryption",
    footer_eth2: "🚫 Zero unauthorized sharing",
    footer_eth3: "🆘 Immediate crisis redirection",
    footer_eth4: "⚖️ Culturally aware & bias-checked AI",
    footer_copy: "© 2026 WelloraAI — All rights reserved.",

    // Chatbot Specific
    chat_title: "WelloraAI — Empathetic Chat Companion",
    chat_welcome_title: "Hello there,",
    chat_welcome_sub: "I'm your confidential WelloraAI companion. What's on your mind today?",
    chat_input_placeholder: "Message WelloraAI in any language...",
    chat_voice_mode: "Voice Mode",
    chat_disclaimer: "WelloraAI provides supportive guidance — not medical diagnosis. In crisis, dial 112.",
    chip_exam: "Exam & academic stress",
    chip_lonely: "Feeling lonely / disconnected",
    chip_coping: "Teach me a calming exercise",
    chip_positive: "I accomplished a goal today!",
    chip_sleep: "Can't sleep / racing mind",
    chip_anxiety: "Feeling overwhelmed with anxiety",
    wellness_status: "Wellness Meter",
    summary_export: "📥 Export Summary",

    // Study Planner Specific
    planner_title: "Study Planner & Pomodoro",
    planner_sub: "Organize your study goals, defeat procrastination, and build consistent habits.",
    stat_total_tasks: "Total Tasks",
    stat_completed_tasks: "Completed",
    stat_today_tasks: "Today's Tasks",
    stat_study_hours: "Focus Hours",
    btn_add_task: "+ Add Study Task",
    pomodoro_title: "🍅 Pomodoro Focus Timer",
    pomodoro_start: "Start Focus",
    pomodoro_pause: "Pause",
    pomodoro_reset: "Reset",

    // Activity Tracker Specific
    tracker_title: "Student Daily Activity Tracker",
    tracker_sub: "Track your daily lifestyle metrics and receive personalized wellness scores.",
    routine_today: "Today's Routine",
    routine_score: "Daily Balance Score",
    sleep_schedule: "🌙 Sleep Schedule",
    study_time: "📚 Study Focus",
    exercise_time: "🏃 Physical Activity",
    screen_time: "📱 Screen Usage",
    water_intake: "💧 Water Hydration",
    meals_check: "🥗 Balanced Meals",
    btn_save_activity: "Save Today's Entry",

    // Auth Specific
    auth_welcome_back: "Welcome Back 👋",
    auth_signin_sub: "Sign in to access your confidential WelloraAI space",
    auth_register_title: "Create Your Account ✨",
    auth_register_sub: "Join WelloraAI for personalized mental wellness support",
    auth_email_lbl: "Email Address",
    auth_pass_lbl: "Password",
    auth_name_lbl: "Your Name / Nickname",
    auth_age_lbl: "Age",
    auth_btn_login: "Sign In",
    auth_btn_register: "Create Free Account",
    auth_no_account: "Don't have an account?",
    auth_have_account: "Already have an account?",
    auth_signup_link: "Register here",
    auth_signin_link: "Sign in here",

    // Focus Games
    game_memory_title: "Memory Match",
    game_breath_title: "Breath Bubble",
    game_color_title: "Color Stroop Test",
    game_start: "▶ Start Game",
    game_moves: "Moves",
    game_matches: "Matches",
    game_time: "Time",
    game_score: "Score",
    game_streak: "Streak",
    game_lives: "Lives"
  },

  // ── HINDI (हिन्दी) ───────────────────────────────────
  hi: {
    brand_name: "वेलोरा एआई (WelloraAI)",
    nav_home: "होम",
    nav_about: "परिचय",
    nav_features: "सुविधाएं",
    nav_chat: "💬 एआई चैट",
    nav_planner: "📅 स्टडी प्लानर",
    nav_tracker: "🏃 एक्टिविटी ट्रैकर",
    nav_benefits: "लाभ",
    nav_emergency: "🆘 आपातकालीन मदद",
    nav_login: "लॉगिन / रजिस्टर",
    nav_logout: "लॉग आउट",

    // Hero
    hero_badge: "🌿 एआई-संचालित मानसिक स्वास्थ्य और जीवन साथी",
    hero_h1_1: "मानसिक स्वास्थ्य के लिए",
    hero_h1_2: "आपका सुरक्षित और निजी मंच",
    hero_desc: "युवाओं और छात्रों के लिए डिज़ाइन किया गया एक गोपनीय, संवेदनशील एआई प्लेटफॉर्म। बेझिझक अपनी भाषा में बात करें और मानसिक शांति पाएं।",
    hero_btn_chat: "💬 एआई चैट शुरू करें",
    hero_btn_features: "सभी सुविधाएं देखें",
    hero_btn_breathe: "🫁 त्वरित श्वास अभ्यास",
    hero_stat1_num: "24/7",
    hero_stat1_label: "एआई सहायता",
    hero_stat2_num: "100%",
    hero_stat2_label: "गोपनीय",
    hero_stat3_num: "बहुभाषी",
    hero_stat3_label: "13+ भाषाएं",
    hero_card1: "वॉइस और स्पीच एआई",
    hero_card2: "रियल-टाइम मूड ट्रैकिंग",
    hero_card3: "100% सुरक्षित और निजी",
    hero_scroll: "नीचे स्क्रॉल करें",

    // Interactive Widgets
    quick_breathe_title: "त्वरित बॉक्स ब्रीदिंग (Box Breathing)",
    quick_breathe_desc: "सांस लें, रोकें, छोड़ें और ठहरें। 2 मिनट में तनाव कम करें।",
    quick_breathe_start: "श्वास अभ्यास शुरू करें",
    quick_breathe_stop: "रोकें",
    quick_mood_title: "आप अभी कैसा महसूस कर रहे हैं?",
    quick_mood_subtitle: "तुरंत एआई सुझाव के लिए अपनी भावना चुनें",
    mood_great: "बहुत खुश 😄",
    mood_good: "अच्छा 🙂",
    mood_okay: "सामान्य 😐",
    mood_stressed: "तनावग्रस्त 😰",
    mood_sad: "उदास / दुखी 😢",
    challenge_title: "आज का सकारात्मक संकल्प",
    challenge_btn: "✨ आज की चुनौती पूरी करें",
    challenge_completed: "🎉 बहुत बढ़िया! चुनौती पूरी हुई!",

    // About
    about_tag: "वेलोरा एआई के बारे में",
    about_h2_1: "सहानुभूतिपूर्ण एआई तकनीक से",
    about_h2_2: "मानसिक स्वास्थ्य में क्रांति",
    about_subtitle: "बहुभाषी एआई, तनाव प्रबंधन और सकारात्मक मार्गदर्शन के साथ छात्रों को सशक्त बनाना।",
    about_card1_title: "वेलोरा एआई क्या है?",
    about_card1_text: "वेलोरा एआई युवाओं और छात्रों के लिए बनाया गया एक सुरक्षित मानसिक स्वास्थ्य प्लेटफॉर्म है। यह भावनाओं को समझकर बिना किसी निर्णय के संवेदनशील मार्गदर्शन प्रदान करता है।",
    about_card2_title: "समस्या जिसका समाधान हम करते हैं",
    about_card2_text: "75% से अधिक युवा संकोच, खर्च और भाषा की बाधाओं के कारण मदद नहीं मांग पाते। वेलोरा एआई इन सभी बाधाओं को समाप्त करता है।",
    about_card3_title: "एआई चैटबॉट कैसे मदद करता है",
    about_card3_text: "हमारा चैटबॉट आपकी भावनाओं को रियल-टाइम में समझता है और प्राणायाम, श्वास अभ्यास और सकारात्मक सुझाव तुरंत प्रदान करता है।",
    about_stat1: "सदैव उपलब्ध",
    about_stat2: "पूर्णतः निजी",
    about_stat3: "बहुभाषी एआई",
    about_stat4: "तनाव प्रबंधन",
    about_h1_private: "100% निजी",
    about_h1_voice: "वॉइस सक्षम",
    about_h1_ai: "एआई-संचालित",
    about_h1_empathetic: "संवेदनशील",
    about_h1_247: "24/7 उपलब्ध",
    about_h1_multilingual: "13+ भाषाएं",

    // Features Section
    features_tag: "समग्र टूल्स",
    features_h2_1: "मानसिक कल्याण के लिए",
    features_h2_2: "सब कुछ एक स्थान पर",
    features_subtitle: "छात्रों के भावनात्मक स्वास्थ्य और दैनिक संतुलन के लिए एआई-संचालित आधुनिक टूल्स।",
    f1_title: "बहुभाषी एआई चैट सहायता",
    f1_desc: "13+ भाषाओं में 24/7 बातचीत, आवाज से संवाद और रियल-टाइम भावना पहचान।",
    f1_tip1: "💡 मातृभाषा में बात करें: जब भी तनाव हो चैट करें।",
    f1_tip2: "🌙 रात का सहारा: सोने से पहले मन को शांत करें।",
    f1_tip3: "🎙️ वॉइस मोड: बोलकर अपनी बात कहें।",
    f2_title: "मूड और भावना ट्रैकर",
    f2_desc: "दैनिक मूड लॉगिंग और भावनात्मक प्रवृत्तियों का ग्राफिकल विश्लेषण।",
    f2_tip1: "💡 दैनिक रिकॉर्ड: सुबह और शाम का मूड दर्ज करें।",
    f2_tip2: "📊 ट्रेंड्स देखें: समय के साथ बदलाव समझें।",
    f2_tip3: "🎯 सकारात्मक कारण पहचानें।",
    f3_title: "आत्म-मूल्यांकन प्रश्नावली",
    f3_desc: "मानसिक स्वास्थ्य स्क्रीनिंग और एआई-आधारित प्रारंभिक सुझाव।",
    f3_tip1: "💡 साप्ताहिक चेक-इन अवश्य करें।",
    f3_tip2: "📈 अपने सुधार को ट्रैक करें।",
    f3_tip3: "🩺 आवश्यकता पड़ने पर विशेषज्ञों से जुड़ें।",
    f4_title: "प्रगति और सुधार चार्ट",
    f4_desc: "व्यक्तिगत सुधार ग्राफ और साप्ताहिक लक्ष्य ट्रैकिंग।",
    f4_tip1: "💡 हर छोटी सफलता का जश्न मनाएं।",
    f4_tip2: "📈 छोटे साप्ताहिक लक्ष्य बनाएं।",
    f5_title: "आपातकालीन हेल्पलाइन",
    f5_desc: "24/7 आपातकालीन नंबर और प्रशिक्षित काउंसलर्स तक त्वरित पहुंच।",
    f5_tip1: "💡 राष्ट्रीय आपातकाल (112), छात्र हेल्पलाइन (1800-599-0019)।",
    f5_tip2: "🚨 संकट में एक टैप से सीधे कॉल करें।",
    f6_title: "दैनिक गतिविधि ट्रैकर",
    f6_desc: "नींद, पढ़ाई, व्यायाम, स्क्रीन टाइम और पानी का समग्र संतुलन ट्रैक करें।",
    f6_tip1: "💡 7-8 घंटे की पर्याप्त नींद लें।",
    f6_tip2: "🧘 रोजाना 15 मिनट व्यायाम तनाव घटाता है।",
    f6_tip3: "💧 प्रतिदिन 8 गिलास पानी पिएं।",
    f7_title: "स्मार्ट स्टडी प्लानर और पोमोडोरो",
    f7_desc: "अध्ययन समय सारिणी, पोमोडोरो फोकस टाइमर और परीक्षा योजना।",
    f7_tip1: "💡 25 मिनट पढ़ाई, 5 मिनट का विश्राम।",
    f7_tip2: "📋 महत्वपूर्ण कार्यों को प्राथमिकता दें।",
    f8_title: "सामाजिक ऊर्जा ट्रैकर",
    f8_desc: "घर, कॉलेज और समाज में बातचीत से मानसिक ऊर्जा का विश्लेषण।",
    f8_tip1: "💡 सकारात्मक बातचीत को पहचानें।",
    f8_tip2: "⏸️ थकान के बाद 5 मिनट का शांत ब्रेक लें।",
    f9_title: "एकाग्रता और माइंडफुलनेस गेम्स",
    f9_desc: "मेमोरी मैच, ब्रीदिंग बबल और कलर स्ट्रूप एकाग्रता खेल।",
    f9_tip1: "💡 पढ़ाई से पहले 3 मिनट का गेम खेलें।",
    f9_tip2: "🎮 दिमाग को सक्रिय और तनावमुक्त करें।",

    // Daily Wellness
    wellness_tag: "दैनिक ज्ञान",
    wellness_h2_1: "आज का",
    wellness_h2_2: "कल्याणकारी सुझाव",
    wellness_subtitle: "हर दिन एक नया वैज्ञानिक और व्यावहारिक सुझाव।",
    wellness_btn: "अभी आज़माएं",

    // Benefits
    benefits_tag: "वेलोरा एआई क्यों चुनें",
    benefits_h2_1: "मुख्य लाभ और",
    benefits_h2_2: "सकारात्मक परिणाम",
    adv_title: "✨ प्रमुख लाभ",
    adv1_title: "संकोच-मुक्त वातावरण",
    adv1_desc: "बिना किसी झिझक के अपनी बात रखने की स्वतंत्रता।",
    adv2_title: "100% सुरक्षित और गोपनीय",
    adv2_desc: "आपका डेटा कभी किसी के साथ साझा नहीं किया जाता।",
    adv3_title: "13+ भाषाओं में बहुभाषी समर्थन",
    adv3_desc: "अपनी मनपसंद भाषा में स्वाभाविक रूप से बात करें।",
    adv4_title: "छात्रों के लिए निःशुल्क व सुलभ",
    adv4_desc: "कभी भी, कहीं भी मानसिक स्वास्थ्य सहायता उपलब्ध।",
    adv5_title: "तनाव का प्रारंभिक निदान",
    adv5_desc: "तनाव के संकेतों को पहले ही पहचानकर समाधान देना।",
    out_title: "🎯 अपेक्षित परिणाम",
    out1_title: "भावनात्मक मजबूती",
    out1_desc: "तनाव और चिंता का मुकाबला करने की शक्ति।",
    out2_title: "बेहतर शैक्षणिक ध्यान",
    out2_desc: "स्मार्ट प्लानिंग और पोमोडोरो से बेहतर रिजल्ट्स।",
    out3_title: "स्वस्थ जीवनशैली",
    out3_desc: "नींद, पानी और कसरत का उत्तम संतुलन।",
    out4_title: "आपातकालीन सुरक्षा",
    out4_desc: "कठिन समय में सही मार्गदर्शन और हेल्पलाइन।",
    out5_title: "सजग और शांत जीवन",
    out5_desc: "रोजमर्रा के जीवन में सकारात्मकता और शांति।",

    // Emergency
    emergency_h2: "तुरंत सहायता की आवश्यकता है?",
    emergency_desc: "यदि आप या आपका कोई साथी संकट में हैं, तो कृपया तुरंत इन नंबरों पर संपर्क करें। आप अकेले नहीं हैं।",
    emergency_icall: "आईकॉल हेल्पलाइन",
    emergency_icall_hours: "सोम-शनि, 8am-10pm",
    emergency_num: "राष्ट्रीय आपातकालीन नंबर",
    emergency_national: "आपातकालीन सेवाएं (24/7)",
    emergency_student: "छात्र हेल्पलाइन (किरण)",
    emergency_student_desc: "टोल-फ्री, 24/7 छात्र सहायता",
    emergency_childline: "चाइल्डलाइन इंडिया",
    emergency_childline_desc: "टोल-फ्री, 24/7 सहायता",
    emergency_note: "💚 मदद मांगना कमजोरी नहीं, बल्कि साहस की निशानी है।",

    // Footer
    footer_brand_desc: "वेलोरा एआई (WelloraAI) — युवाओं के लिए बुद्धिमान बहुभाषी मानसिक कल्याण और उत्पादकता मंच।",
    footer_quick: "त्वरित लिंक",
    footer_platform: "प्लेटफॉर्म ऐप्स",
    footer_ethical: "नैतिक सिद्धांत",
    footer_eth1: "🔒 एन्क्रिप्टेड डेटा सुरक्षा",
    footer_eth2: "🚫 बिना अनुमति डेटा साझा नहीं",
    footer_eth3: "🆘 संकट में तुरंत हेल्पलाइन रिडायरेक्शन",
    footer_eth4: "⚖️ पक्षपातरहित व सांस्कृतिक संवेदनशील एआई",
    footer_copy: "© 2026 वेलोरा एआई — सर्वाधिकार सुरक्षित।",

    // Chatbot Specific
    chat_title: "वेलोरा एआई — संवेदनशील चैट साथी",
    chat_welcome_title: "नमस्ते,",
    chat_welcome_sub: "मैं आपका वेलोरा एआई साथी हूँ। आज आपके मन में क्या चल रहा है?",
    chat_input_placeholder: "किसी भी भाषा में वेलोरा एआई को संदेश भेजें...",
    chat_voice_mode: "वॉइस मोड",
    chat_disclaimer: "वेलोरा एआई भावनात्मक समर्थन प्रदान करता है — यह डॉक्टरी सलाह नहीं है। आपातकाल में 112 डायल करें।",
    chip_exam: "परीक्षा और पढ़ाई का तनाव",
    chip_lonely: "अकेलापन महसूस हो रहा है",
    chip_coping: "मुझे कोई शांत करने वाला अभ्यास सिखाएं",
    chip_positive: "आज मैंने एक लक्ष्य पूरा किया!",
    chip_sleep: "नींद नहीं आ रही, विचार चल रहे हैं",
    chip_anxiety: "बहुत अधिक घबराहट हो रही है",
    wellness_status: "कल्याण मीटर",
    summary_export: "📥 सारांश डाउनलोड करें",

    // Study Planner Specific
    planner_title: "स्टडी प्लानर और पोमोडोरो",
    planner_sub: "अपनी पढ़ाई का शेड्यूल बनाएं, समय बचाएं और सफलता पाएं।",
    stat_total_tasks: "कुल कार्य",
    stat_completed_tasks: "पूर्ण कार्य",
    stat_today_tasks: "आज के कार्य",
    stat_study_hours: "अध्ययन घंटे",
    btn_add_task: "+ नया कार्य जोड़ें",
    pomodoro_title: "🍅 पोमोडोरो टाइमर",
    pomodoro_start: "शुरू करें",
    pomodoro_pause: "रोकें",
    pomodoro_reset: "रीसेट",

    // Activity Tracker Specific
    tracker_title: "दैनिक गतिविधि ट्रैकर",
    tracker_sub: "अपनी दैनिक दिनचर्या दर्ज करें और एआई स्वास्थ्य स्कोर पाएं।",
    routine_today: "आज की दिनचर्या",
    routine_score: "दैनिक संतुलन स्कोर",
    sleep_schedule: "🌙 नींद का समय",
    study_time: "📚 पढ़ाई का समय",
    exercise_time: "🏃 शारीरिक गतिविधि",
    screen_time: "📱 स्क्रीन उपयोग",
    water_intake: "💧 पानी की मात्रा",
    meals_check: "🥗 संतुलित भोजन",
    btn_save_activity: "आज का डेटा सहेजें",

    // Auth Specific
    auth_welcome_back: "वापसी पर स्वागत है 👋",
    auth_signin_sub: "अपने सुरक्षित वेलोरा एआई खाते में साइन इन करें",
    auth_register_title: "नया खाता बनाएं ✨",
    auth_register_sub: "व्यक्तिगत मानसिक स्वास्थ्य सहायता के लिए जुड़ें",
    auth_email_lbl: "ईमेल पता",
    auth_pass_lbl: "पासवर्ड",
    auth_name_lbl: "आपका नाम / उपनाम",
    auth_age_lbl: "उम्र",
    auth_btn_login: "साइन इन करें",
    auth_btn_register: "मुफ़्त खाता बनाएं",
    auth_no_account: "खाता नहीं है?",
    auth_have_account: "पहले से खाता है?",
    auth_signup_link: "यहाँ रजिस्टर करें",
    auth_signin_link: "यहाँ साइन इन करें",

    // Focus Games
    game_memory_title: "मेमोरी मैच",
    game_breath_title: "ब्रीदिंग बबल",
    game_color_title: "कलर स्ट्रूप टेस्ट",
    game_start: "▶ खेल शुरू करें",
    game_moves: "चालें",
    game_matches: "जोड़े",
    game_time: "समय",
    game_score: "स्कोर",
    game_streak: "स्ट्रिक",
    game_lives: "जीवन"
  },

  // ── SPANISH (Español) ────────────────────────────────
  es: {
    brand_name: "WelloraAI",
    nav_home: "Inicio",
    nav_about: "Acerca de",
    nav_features: "Funciones",
    nav_chat: "💬 Chat IA",
    nav_planner: "📅 Planificador",
    nav_tracker: "🏃 Rastreador",
    nav_benefits: "Beneficios",
    nav_emergency: "🆘 Ayuda de Emergencia",
    nav_login: "Acceso / Registro",
    nav_logout: "Cerrar sesión",
    hero_badge: "🌿 Bienestar Mental y Compañero de Vida con IA",
    hero_h1_1: "Tu Espacio Seguro para el",
    hero_h1_2: "Bienestar y Crecimiento",
    hero_desc: "Una plataforma confidencial y empática impulsada por IA diseñada para jóvenes y estudiantes. Habla libremente en 13+ idiomas y sana con calma.",
    hero_btn_chat: "💬 Iniciar Chat IA",
    hero_btn_features: "Explorar Funciones",
    hero_btn_breathe: "🫁 Respiración Rápida",
    hero_stat1_num: "24/7",
    hero_stat1_label: "Soporte IA",
    hero_stat2_num: "100%",
    hero_stat2_label: "Confidencial",
    hero_stat3_num: "Políglota",
    hero_stat3_label: "13+ Idiomas",
    chat_title: "WelloraAI — Compañero Empático",
    chat_welcome_title: "Hola,",
    chat_welcome_sub: "¿Qué tienes en mente hoy? Estoy aquí para escucharte.",
    chat_input_placeholder: "Escribe a WelloraAI en cualquier idioma...",
    chat_voice_mode: "Modo Voz",
    emergency_h2: "¿Necesitas Ayuda Inmediata?",
    emergency_desc: "Si tú o alguien que conoces está en crisis, comunícate con estas líneas de ayuda de inmediato. No estás solo."
  },

  // ── FRENCH (Français) ────────────────────────────────
  fr: {
    brand_name: "WelloraAI",
    nav_home: "Accueil",
    nav_about: "À propos",
    nav_features: "Fonctionnalités",
    nav_chat: "💬 Chat IA",
    nav_planner: "📅 Planning d'études",
    nav_tracker: "🏃 Suivi d'activité",
    nav_benefits: "Avantages",
    nav_emergency: "🆘 Aide d'urgence",
    nav_login: "Connexion / Inscription",
    nav_logout: "Déconnexion",
    hero_badge: "🌿 Bien-être mental et compagnon de vie propulsé par l'IA",
    hero_h1_1: "Votre Espace Sécurisé pour le",
    hero_h1_2: "Bien-Être Mental",
    hero_desc: "Une plateforme IA confidentielle et empathique pour les jeunes et étudiants. Exprimez-vous librement dans 13+ langues.",
    hero_btn_chat: "💬 Démarrer le Chat IA",
    hero_btn_features: "Découvrir",
    hero_btn_breathe: "🫁 Respiration Guidée",
    hero_stat1_num: "24/7",
    hero_stat1_label: "Support IA",
    hero_stat2_num: "100%",
    hero_stat2_label: "Confidentiel",
    hero_stat3_num: "Polyglotte",
    hero_stat3_label: "13+ Langues",
    chat_title: "WelloraAI — Compagnon Bienveillant",
    chat_welcome_title: "Bonjour,",
    chat_welcome_sub: "Qu'avez-vous sur le cœur aujourd'hui ? Je suis là pour vous écouter.",
    chat_input_placeholder: "Écrivez à WelloraAI dans n'importe quelle langue...",
    chat_voice_mode: "Mode Vocal",
    emergency_h2: "Besoin d'aide immédiate ?",
    emergency_desc: "Si vous traversez une crise, contactez immédiatement ces numéros d'urgence. Vous n'êtes pas seul."
  },

  // ── GERMAN (Deutsch) ─────────────────────────────────
  de: {
    brand_name: "WelloraAI",
    nav_home: "Startseite",
    nav_about: "Über uns",
    nav_features: "Funktionen",
    nav_chat: "💬 KI-Chat",
    nav_planner: "📅 Lernplaner",
    nav_tracker: "🏃 Aktivitäts-Tracker",
    nav_benefits: "Vorteile",
    nav_emergency: "🆘 Notfallhilfe",
    nav_login: "Anmelden / Registrieren",
    nav_logout: "Abmelden",
    hero_badge: "🌿 KI-gestützte mentale Gesundheit & Lebensbegleiter",
    hero_h1_1: "Dein sicherer Raum für",
    hero_h1_2: "Mentales Wohlbefinden",
    hero_desc: "Eine vertrauliche und einfühlsame KI-Plattform für Jugendliche und Studierende. Sprich frei in 13+ Sprachen.",
    hero_btn_chat: "💬 KI-Chat starten",
    hero_btn_features: "Funktionen entdecken",
    hero_btn_breathe: "🫁 Atemübung",
    hero_stat1_num: "24/7",
    hero_stat1_label: "KI-Support",
    hero_stat2_num: "100%",
    hero_stat2_label: "Vertraulich",
    hero_stat3_num: "Polyglott",
    hero_stat3_label: "13+ Sprachen",
    chat_title: "WelloraAI — Empathischer Begleiter",
    chat_welcome_title: "Hallo,",
    chat_welcome_sub: "Was liegt dir heute auf dem Herzen? Ich bin für dich da.",
    chat_input_placeholder: "Schreibe an WelloraAI in jeder Sprache...",
    chat_voice_mode: "Sprachmodus",
    emergency_h2: "Brauchst du sofortige Hilfe?",
    emergency_desc: "Wenn du dich in einer Krise befindest, wende dich bitte sofort an diese Notfallnummern. Du bist nicht allein."
  },

  // ── JAPANESE (日本語) ─────────────────────────────────
  ja: {
    brand_name: "WelloraAI",
    nav_home: "ホーム",
    nav_about: "概要",
    nav_features: "機能",
    nav_chat: "💬 AIチャット",
    nav_planner: "📅 学習プランナー",
    nav_tracker: "🏃 アクティビティ",
    nav_benefits: "メリット",
    nav_emergency: "🆘 緊急サポート",
    nav_login: "ログイン / 登録",
    nav_logout: "ログアウト",
    hero_badge: "🌿 AI搭載のメンタルヘルス＆ライフコンパニオン",
    hero_h1_1: "あなたの心のための",
    hero_h1_2: "安全で安心な空間",
    hero_desc: "若者や学生のために作られた機密性と共感を兼ね備えたAIプラットフォーム。どんな言語でも自由にお話しください。",
    hero_btn_chat: "💬 AIチャットを始める",
    hero_btn_features: "機能を探索",
    hero_btn_breathe: "🫁 深呼吸リセット",
    hero_stat1_num: "24/7",
    hero_stat1_label: "AIサポート",
    hero_stat2_num: "100%",
    hero_stat2_label: "完全機密",
    hero_stat3_num: "多言語対応",
    hero_stat3_label: "13以上の言語",
    chat_title: "WelloraAI — 心に寄り添うチャット",
    chat_welcome_title: "こんにちは、",
    chat_welcome_sub: "今日はどんな気持ちですか？何でも気軽にお話ししてくださいね。",
    chat_input_placeholder: "WelloraAIに何でも日本語で話しかけてください...",
    chat_voice_mode: "音声モード",
    emergency_h2: "緊急の助けが必要ですか？",
    emergency_desc: "つらい時は一人で抱え込まず、すぐに相談窓口へご連絡ください。あなたは一人ではありません。"
  },

  // ── CHINESE (简体中文) ──────────────────────────────
  zh: {
    brand_name: "WelloraAI",
    nav_home: "首页",
    nav_about: "关于",
    nav_features: "功能",
    nav_chat: "💬 AI 对话",
    nav_planner: "📅 学习规划",
    nav_tracker: "🏃 活动追踪",
    nav_benefits: "优势",
    nav_emergency: "🆘 紧急救助",
    nav_login: "登录 / 注册",
    nav_logout: "退出登录",
    hero_badge: "🌿 AI 驱动的心灵成长与生活陪伴平台",
    hero_h1_1: "专属于你的",
    hero_h1_2: "心理健康避风港",
    hero_desc: "为青少年和学生打造的机密、温暖的 AI 平台。用母语倾诉心声，获得温和治愈与全天候支持。",
    hero_btn_chat: "💬 开始 AI 对话",
    hero_btn_features: "探索全部功能",
    hero_btn_breathe: "🫁 呼吸减压",
    hero_stat1_num: "24/7",
    hero_stat1_label: "全天候支持",
    hero_stat2_num: "100%",
    hero_stat2_label: "绝对保密",
    hero_stat3_num: "多语言",
    hero_stat3_label: "支持 13+ 种语言",
    chat_title: "WelloraAI — 懂你的心灵陪伴",
    chat_welcome_title: "你好，",
    chat_welcome_sub: "今天有什么想和我聊聊的吗？无论开心或难过，我都在这里倾听。",
    chat_input_placeholder: "用任何语言向 WelloraAI 发送消息...",
    chat_voice_mode: "语音模式",
    emergency_h2: "需要紧急帮助吗？",
    emergency_desc: "如果你或朋友正处于危机之中，请立即联系这些热线。你绝不是孤身一人。"
  },

  // ── ARABIC (العربية) ─────────────────────────────────
  ar: {
    brand_name: "ويلورا (WelloraAI)",
    nav_home: "الرئيسية",
    nav_about: "عن المنصة",
    nav_features: "المميزات",
    nav_chat: "💬 محادثة الذكاء الاصطناعي",
    nav_planner: "📅 منظم الدراسة",
    nav_tracker: "🏃 تتبع النشاط",
    nav_benefits: "الفوائد",
    nav_emergency: "🆘 المساعدة الطارئة",
    nav_login: "تسجيل الدخول",
    nav_logout: "تسجيل الخروج",
    hero_badge: "🌿 رفيق الصحة النفسية والنمو بالذكاء الاصطناعي",
    hero_h1_1: "مساحتك الآمنة لـ",
    hero_h1_2: "الصحة النفسية والراحة",
    hero_desc: "منصة ذكية وسرية مصممة لدعم الشباب والطلاب عاطفياً. تحدث بحرية بـ 13+ لغة واشعر بالسلام.",
    hero_btn_chat: "💬 ابدأ المحادثة",
    hero_btn_features: "استكشف المميزات",
    hero_btn_breathe: "🫁 تمرين التنفس",
    hero_stat1_num: "24/7",
    hero_stat1_label: "دعم مستمر",
    hero_stat2_num: "100%",
    hero_stat2_label: "سري وآمن",
    hero_stat3_num: "متعدد اللغات",
    hero_stat3_label: "13+ لغة",
    chat_title: "WelloraAI — رفيقك الداعم",
    chat_welcome_title: "مرحباً،",
    chat_welcome_sub: "ما الذي يدور في ذهنك اليوم؟ أنا هنا للاستماع إليك بكل اهتمام.",
    chat_input_placeholder: "اكتب رسالتك بأي لغة إلى WelloraAI...",
    chat_voice_mode: "الوضع الصوتي",
    emergency_h2: "هل تحتاج إلى مساعدة عاجلة؟",
    emergency_desc: "إذا كنت تشعر بضيق شديد، يُرجى التواصل مع خطوط المساعدة فوراً. أنت لست وحدك."
  },

  // ── MARATHI (मराठी) ──────────────────────────────────
  mr: {
    brand_name: "वेलोरा एआय (WelloraAI)",
    nav_home: "मुख्यपृष्ठ",
    nav_about: "माहिती",
    nav_features: "वैशिष्ट्ये",
    nav_chat: "💬 एआय संवाद",
    nav_planner: "📅 अभ्यास नियोजक",
    nav_tracker: "🏃 दिनचर्या ट्रॅकर",
    nav_benefits: "फायदे",
    nav_emergency: "🆘 आपत्कालीन मदत",
    nav_login: "लॉगिन / नोंदणी",
    nav_logout: "लॉग आउट",
    hero_badge: "🌿 एआय-आधारित मानसिक आरोग्य व जीवन सोबती",
    hero_h1_1: "मानसिक आरोग्यासाठी",
    hero_h1_2: "तुमची सुरक्षित व खाजगी जागा",
    hero_desc: "तरुण व विद्यार्थ्यांसाठी गोपनीय आणि संवेदनशील एआय प्लॅटफॉर्म. 13+ भाषांमध्ये मोकळेपणाने बोला.",
    hero_btn_chat: "💬 एआय संवाद सुरू करा",
    hero_btn_features: "वैशिष्ट्ये पहा",
    hero_btn_breathe: "🫁 श्वासोच्छ्वास व्यायाम",
    hero_stat1_num: "24/7",
    hero_stat1_label: "एआय साहाय्य",
    hero_stat2_num: "100%",
    hero_stat2_label: "गोपनीय",
    hero_stat3_num: "बहुभाषिक",
    hero_stat3_label: "13+ भाषा",
    chat_title: "वेलोरा एआय — संवेदनशील सोबती",
    chat_welcome_title: "नमस्कार,",
    chat_welcome_sub: "आज तुमच्या मनात काय सुरू आहे? मी तुमचे विचार ऐकण्यासाठी सदैव येथे आहे.",
    chat_input_placeholder: "कोणत्याही भाषेत वेलोरा एआयशी बोला...",
    chat_voice_mode: "आवाज मोड",
    emergency_h2: "तातडीने मदतीची गरज आहे का?",
    emergency_desc: "कठीण काळात घाबरू नका, त्वरित या हेल्पलाईनवर संपर्क साधा. तुम्ही एकटे नाही आहात."
  },

  // ── GUJARATI (ગુજરાતી) ────────────────────────────────
  gu: {
    brand_name: "વેલોરા એઆઈ (WelloraAI)",
    nav_home: "હોમ",
    nav_about: "પરિચય",
    nav_features: "સુવિધાઓ",
    nav_chat: "💬 એઆઈ ચેટ",
    nav_planner: "📅 સ્ટડી પ્લાનર",
    nav_tracker: "🏃 પ્રવૃત્તિ ટ્રેકર",
    nav_benefits: "લાભ",
    nav_emergency: "🆘 કટોકટી સહાય",
    nav_login: "લોગિન / સાઇન અપ",
    nav_logout: "લોગ આઉટ",
    hero_badge: "🌿 એઆઈ-સંચાલિત માનસિક સ્વાસ્થ્ય અને સાથી",
    hero_h1_1: "માનસિક શાંતિ માટે",
    hero_h1_2: "તમારું સુરક્ષિત સ્થાન",
    hero_desc: "વિદ્યાર્થીઓ અને યુવાનો માટે ગુપ્ત અને સહાનુભૂતિપૂર્ણ એઆઈ પ્લેટફોર્મ. તમારી માતૃભાષામાં વાત કરો.",
    hero_btn_chat: "💬 એઆઈ ચેટ શરૂ કરો",
    hero_btn_features: "સુવિધાઓ જુઓ",
    hero_btn_breathe: "🫁 શ્વાસની કસરત",
    hero_stat1_num: "24/7",
    hero_stat1_label: "એઆઈ સપોર્ટ",
    hero_stat2_num: "100%",
    hero_stat2_label: "સંપૂર્ણ ખાનગી",
    hero_stat3_num: "બહુભાષી",
    hero_stat3_label: "13+ ભાષાઓ",
    chat_title: "વેલોરા એઆઈ — સહાનુભૂતિપૂર્ણ સાથી",
    chat_welcome_title: "નમસ્તે,",
    chat_welcome_sub: "આજે તમારા મનમાં શું ચાલી રહ્યું છે? હું તમારી સાથે વાત કરવા તૈયાર છું.",
    chat_input_placeholder: "ગુજરાતી અથવા કોઈપણ ભાષામાં સંદેશ મોકલો...",
    chat_voice_mode: "વોઇસ મોડ",
    emergency_h2: "તાત્કાલિક મદદની જરૂર છે?",
    emergency_desc: "જો તમે મુશ્કેલીમાં હોવ, તો તરત જ આ હેલ્પલાઇન નંબર પર સંપર્ક કરો. તમે એકલા નથી."
  },

  // ── BENGALI (বাংলা) ──────────────────────────────────
  bn: {
    brand_name: "ওয়েলোরা এআই (WelloraAI)",
    nav_home: "হোম",
    nav_about: "পরিচিতি",
    nav_features: "ফিচারসমূহ",
    nav_chat: "💬 এআই চ্যাট",
    nav_planner: "📅 স্টাডি প্ল্যানার",
    nav_tracker: "🏃 অ্যাক্টিভিটি ট্র্যাকার",
    nav_benefits: "সুবিধা",
    nav_emergency: "🆘 জরুরি সাহায্য",
    nav_login: "লগইন / রেজিস্টার",
    nav_logout: "লগ আউট",
    hero_badge: "🌿 এআই চালিত মানসিক স্বাস্থ্য ও জীবন সঙ্গী",
    hero_h1_1: "মানসিক সুস্থতার জন্য",
    hero_h1_2: "আপনার নিরাপদ আশ্রয়",
    hero_desc: "তরুণ ও শিক্ষার্থীদের জন্য একটি গোপনীয়, সহানুভূতিশীল এআই প্ল্যাটফর্ম। নিজের ভাষায় নির্দ্বিধায় কথা বলুন।",
    hero_btn_chat: "💬 চ্যাট শুরু করুন",
    hero_btn_features: "ফিচার দেখুন",
    hero_btn_breathe: "🫁 শ্বাস-প্রশ্বাসের ব্যায়াম",
    hero_stat1_num: "২৪/৭",
    hero_stat1_label: "এআই সহায়তা",
    hero_stat2_num: "১০০%",
    hero_stat2_label: "গোপনীয়",
    hero_stat3_num: "বহুভাষিক",
    hero_stat3_label: "১৩+ ভাষা",
    chat_title: "ওয়েলোরা এআই — সহমর্মী এআই সাথী",
    chat_welcome_title: "নমস্কার,",
    chat_welcome_sub: "আজ আপনার মনে কী চলছে? নির্দ্বিধায় আমার সাথে শেয়ার করুন।",
    chat_input_placeholder: "যেকোনো ভাষায় ওয়েলোরা এআই-কে বার্তা পাঠান...",
    chat_voice_mode: "ভয়েস মোড",
    emergency_h2: "জরুরি সাহায্যের প্রয়োজন?",
    emergency_desc: "কঠিন সময়ে দ্বিধা না করে অবিলম্বে এই হেল্পলাইনগুলিতে যোগাযোগ করুন। আপনি একা নন।"
  },

  // ── TAMIL (தமிழ்) ────────────────────────────────────
  ta: {
    brand_name: "வெலோரா ஏஐ (WelloraAI)",
    nav_home: "முகப்பு",
    nav_about: "பற்றி",
    nav_features: "அம்சங்கள்",
    nav_chat: "💬 ஏஐ உரையாடல்",
    nav_planner: "📅 படிப்பு திட்டமிடல்",
    nav_tracker: "🏃 செயல்பாடு கண்காணிப்பாளர்",
    nav_benefits: "நன்மைகள்",
    nav_emergency: "🆘 அவசர உதவி",
    nav_login: "உள்நுழைக",
    nav_logout: "வெளியேறு",
    hero_badge: "🌿 ஏஐ சார்ந்த மனநல மற்றும் வாழ்க்கை தோழன்",
    hero_h1_1: "மனநல ஆரோக்கியத்திற்கான",
    hero_h1_2: "உங்கள் பாதுகாப்பான இடம்",
    hero_desc: "இளைஞர்களுக்காக வடிவமைக்கப்பட்ட ரகசியமான, கனிவான ஏஐ தளம். உங்கள் தாய்மொழியில் தாராளமாகப் பேசுங்கள்.",
    hero_btn_chat: "💬 ஏஐ உரையாடலைத் தொடங்கு",
    hero_btn_features: "அம்சங்களை காண்க",
    hero_btn_breathe: "🫁 மூச்சுப் பயிற்சி",
    hero_stat1_num: "24/7",
    hero_stat1_label: "ஏஐ உதவி",
    hero_stat2_num: "100%",
    hero_stat2_label: "ரகசியம்",
    hero_stat3_num: "பன்மொழி",
    hero_stat3_label: "13+ மொழிகள்",
    chat_title: "WelloraAI — கனிவான தோழன்",
    chat_welcome_title: "வணக்கம்,",
    chat_welcome_sub: "இன்று உங்கள் மனதில் என்ன ஓடுகிறது? என்னிடம் பகிர்ந்துகொள்ளுங்கள்.",
    chat_input_placeholder: "தமிழில் அல்லது எந்த மொழியிலும் தட்டச்சு செய்க...",
    chat_voice_mode: "குரல் முறை",
    emergency_h2: "உடனடி உதவி தேவையா?",
    emergency_desc: "மன அழுத்தத்தில் இருந்தால் தயங்காமல் இந்த உதவி எண்களைத் தொடர்பு கொள்ளுங்கள். நீங்கள் தனியாக இல்லை."
  },

  // ── TELUGU (తెలుగు) ──────────────────────────────────
  te: {
    brand_name: "వెలోరా ఏఐ (WelloraAI)",
    nav_home: "హోమ్",
    nav_about: "గురించి",
    nav_features: "ఫీచర్లు",
    nav_chat: "💬 ఏఐ చాట్",
    nav_planner: "📅 స్టడీ ప్లానర్",
    nav_tracker: "🏃 యాక్టివిటీ ట్రాకర్",
    nav_benefits: "ప్రయోజనాలు",
    nav_emergency: "🆘 అత్యవసర సహాయం",
    nav_login: "లాగిన్ / రిజిస్టర్",
    nav_logout: "లాగ్ అవుట్",
    hero_badge: "🌿 ఏఐ మానసిక ఆరోగ్య & జీవన సహచరుడు",
    hero_h1_1: "మానసిక ప్రశాంతతకు",
    hero_h1_2: "మీ సురక్షిత వేదిక",
    hero_desc: "యువత మరియు విద్యార్థుల కోసం రూపొందించిన గోప్యమైన, దయతో కూడిన ఏఐ ప్లాట్‌ఫామ్. స్వేచ్ఛగా మాట్లాడండి.",
    hero_btn_chat: "💬 ఏఐ చాట్ ప్రారంభించండి",
    hero_btn_features: "ఫీచర్లు చూడండి",
    hero_btn_breathe: "🫁 శ్వాస వ్యాయామం",
    hero_stat1_num: "24/7",
    hero_stat1_label: "ఏఐ సపోర్ట్",
    hero_stat2_num: "100%",
    hero_stat2_label: "పూర్తి గోప్యత",
    hero_stat3_num: "బహుభాషా",
    hero_stat3_label: "13+ భాషలు",
    chat_title: "WelloraAI — ఆత్మీయ నేస్తం",
    chat_welcome_title: "నమస్కారం,",
    chat_welcome_sub: "ఈ రోజు మీ మనస్సులో ఏముంది? నాతో స్వేచ్ఛగా పంచుకోండి.",
    chat_input_placeholder: "తెలుగులో లేదా ఏదైనా భాషలో సందేశం పంపండి...",
    chat_voice_mode: "వాయిస్ మోడ్",
    emergency_h2: "తక్షణ సహాయం కావాలా?",
    emergency_desc: "క్లిష్ట సమయంలో సంకోచించకుండా వెంటనే ఈ హెల్ప్‌లైన్ నంబర్లను సంప్రదించండి. మీరు ఒంటరి కాదు."
  }
};

// ============================================================
// STATE & HELPERS
// ============================================================
let currentLang = localStorage.getItem('wellora_lang') || localStorage.getItem('wellora_lang') || 'en';

// Helper to get translated string with fallback to English
function t(key) {
  if (translations[currentLang] && translations[currentLang][key] !== undefined) {
    return translations[currentLang][key];
  }
  if (translations['en'] && translations['en'][key] !== undefined) {
    return translations['en'][key];
  }
  return key;
}

function getLang() {
  return currentLang;
}

function getSpeechLangCode(langCode) {
  const code = langCode || currentLang;
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === code);
  return langObj ? langObj.speechLang : 'en-US';
}

function setLanguage(newLang) {
  const match = SUPPORTED_LANGUAGES.find(l => l.code === newLang);
  if (!match) return;
  currentLang = newLang;
  localStorage.setItem('wellora_lang', currentLang);
  localStorage.setItem('wellora_lang', currentLang); // compatibility

  // Set RTL direction if Arabic
  if (match.dir === 'rtl') {
    document.documentElement.setAttribute('dir', 'rtl');
  } else {
    document.documentElement.removeAttribute('dir');
  }
  document.documentElement.setAttribute('lang', currentLang);

  applyTranslations();
  updatePolyglotDropdownUI();
  window.dispatchEvent(new CustomEvent('langChanged', { detail: { lang: currentLang, speechCode: match.speechLang } }));
}

function toggleLanguage() {
  // Legacy toggle function - cycles between English and Hindi
  const nextLang = currentLang === 'en' ? 'hi' : 'en';
  setLanguage(nextLang);
}

// ============================================================
// TRANSLATION DOM APPLIER
// ============================================================
function applyTranslations() {
  // Translate all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const translated = t(key);
    if (translated && translated !== key) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = translated;
      } else {
        el.textContent = translated;
      }
    }
  });

  // Translate placeholders with data-i18n-ph
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    const translated = t(key);
    if (translated && translated !== key) {
      el.placeholder = translated;
    }
  });

  // Update brand logos
  document.querySelectorAll('.logo-text').forEach(el => {
    el.innerHTML = `Wellora<span class="logo-accent">AI</span>`;
  });

  // Dynamic titles on specific pages
  const page = window.location.pathname.split('/').pop() || 'index.html';
  if (page.includes('chatbot')) {
    document.title = `${t('brand_name')} — Chat Support`;
    const chatInput = document.getElementById('chatInput');
    if (chatInput) chatInput.placeholder = t('chat_input_placeholder');
  } else if (page.includes('studyplanner')) {
    document.title = `${t('brand_name')} — Study Planner`;
  } else if (page.includes('activity-tracker')) {
    document.title = `${t('brand_name')} — Activity Tracker`;
  } else if (page.includes('auth')) {
    document.title = `${t('brand_name')} — Login / Register`;
  } else if (page.includes('feature')) {
    document.title = `${t('brand_name')} — Feature Lab`;
  } else {
    document.title = `${t('brand_name')} — Confidential Mental Wellness Platform`;
  }
}

// ============================================================
// POLYGLOT DROPDOWN INJECTOR & STYLING
// ============================================================
function injectPolyglotStyles() {
  if (document.getElementById('polyglot-styles')) return;
  const style = document.createElement('style');
  style.id = 'polyglot-styles';
  style.textContent = `
    .polyglot-dropdown-wrap {
      position: relative;
      display: inline-block;
      font-family: inherit;
      z-index: 1000;
    }
    .polyglot-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid rgba(76, 175, 80, 0.35);
      border-radius: 50px;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 600;
      color: #2d3748;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06);
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      backdrop-filter: blur(8px);
    }
    .polyglot-btn:hover {
      background: #ffffff;
      border-color: #4CAF50;
      transform: translateY(-1px);
      box-shadow: 0 4px 14px rgba(76, 175, 80, 0.22);
    }
    .polyglot-btn .flag { font-size: 1.1rem; }
    .polyglot-btn .arrow {
      font-size: 0.65rem;
      transition: transform 0.2s ease;
      opacity: 0.7;
    }
    .polyglot-dropdown-wrap.open .polyglot-btn .arrow {
      transform: rotate(180deg);
    }
    .polyglot-menu {
      display: none;
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 230px;
      max-height: 360px;
      overflow-y: auto;
      background: #ffffff;
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 16px;
      box-shadow: 0 12px 36px rgba(0,0,0,0.16);
      padding: 8px;
      list-style: none;
      margin: 0;
      z-index: 9999;
      animation: polyglotFadeIn 0.2s ease forwards;
    }
    .polyglot-dropdown-wrap.open .polyglot-menu {
      display: block;
    }
    @keyframes polyglotFadeIn {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .polyglot-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-radius: 10px;
      cursor: pointer;
      font-size: 0.86rem;
      color: #374151;
      transition: all 0.15s ease;
    }
    .polyglot-item:hover {
      background: #f0fdf4;
      color: #166534;
    }
    .polyglot-item.active {
      background: #e8f5e9;
      color: #2e7d32;
      font-weight: 700;
    }
    .polyglot-item-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .polyglot-native {
      font-size: 0.78rem;
      color: #6b7280;
    }
    .polyglot-item.active .polyglot-native {
      color: #2e7d32;
    }
    /* Scrollbar */
    .polyglot-menu::-webkit-scrollbar { width: 6px; }
    .polyglot-menu::-webkit-scrollbar-track { background: transparent; }
    .polyglot-menu::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  `;
  document.head.appendChild(style);
}

function updatePolyglotDropdownUI() {
  const currentObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];
  document.querySelectorAll('.polyglot-current-flag').forEach(el => el.textContent = currentObj.flag);
  document.querySelectorAll('.polyglot-current-name').forEach(el => el.textContent = currentObj.native);
  
  document.querySelectorAll('.polyglot-item').forEach(item => {
    if (item.dataset.lang === currentLang) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

function createPolyglotDropdownHTML() {
  const currentObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];
  let itemsHTML = '';
  SUPPORTED_LANGUAGES.forEach(l => {
    const isActive = l.code === currentLang ? 'active' : '';
    itemsHTML += `
      <li class="polyglot-item ${isActive}" data-lang="${l.code}" onclick="WelloraLang.setLanguage('${l.code}')">
        <div class="polyglot-item-left">
          <span>${l.flag}</span>
          <span>${l.name}</span>
        </div>
        <span class="polyglot-native">${l.native}</span>
      </li>
    `;
  });

  return `
    <div class="polyglot-dropdown-wrap" id="polyglotDropdown">
      <button class="polyglot-btn" type="button" aria-haspopup="true" aria-expanded="false" title="Change Language / भाषा बदलें">
        <span class="polyglot-current-flag flag">${currentObj.flag}</span>
        <span class="polyglot-current-name">${currentObj.native}</span>
        <span class="arrow">▼</span>
      </button>
      <ul class="polyglot-menu">
        ${itemsHTML}
      </ul>
    </div>
  `;
}

function setupPolyglotDropdowns() {
  injectPolyglotStyles();

  // Replace any existing binary .lang-toggle-btn with full dropdown
  const oldToggles = document.querySelectorAll('.lang-toggle-btn');
  oldToggles.forEach(btn => {
    const parent = btn.parentElement;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = createPolyglotDropdownHTML().trim();
    const newElement = wrapper.firstChild;
    parent.replaceChild(newElement, btn);
  });

  // Attach toggle listeners
  document.querySelectorAll('.polyglot-dropdown-wrap').forEach(wrap => {
    const btn = wrap.querySelector('.polyglot-btn');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrap.classList.contains('open');
      document.querySelectorAll('.polyglot-dropdown-wrap').forEach(w => w.classList.remove('open'));
      if (!isOpen) {
        wrap.classList.add('open');
      }
    });
  });

  // Close when clicking outside
  document.addEventListener('click', () => {
    document.querySelectorAll('.polyglot-dropdown-wrap').forEach(w => w.classList.remove('open'));
  });
}

// ============================================================
// INITIALIZE ON LOAD
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  setupPolyglotDropdowns();
  applyTranslations();
  updatePolyglotDropdownUI();
});

// Export globally for browser scripts
window.WelloraLang = {
  t,
  getLang,
  setLanguage,
  toggleLanguage,
  getSpeechLangCode,
  SUPPORTED_LANGUAGES,
  translations
};

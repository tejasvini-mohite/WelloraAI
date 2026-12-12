/* ============================================
   WelloraAI — Voice Assistant Controller
   Full-screen voice conversation mode
   Uses Web Speech API + existing AI endpoints
   ============================================ */

(function () {
    'use strict';

    const API_BASE = window.location.origin;

    // =============================================
    // STATE MACHINE
    // States: idle | listening | processing | speaking
    // =============================================
    let vaState = 'idle';
    let recognition = null;
    let isVoiceOpen = false;
    let conversationContext = [];

    // DOM references (set on init)
    let overlay, micBtn, statusText, statusHint, transcript, waveform;

    // =============================================
    // INITIALIZE
    // =============================================
    function initVoiceAssistant() {
        overlay = document.getElementById('vaOverlay');
        micBtn = document.getElementById('vaMicBtn');
        statusText = document.getElementById('vaStatusText');
        statusHint = document.getElementById('vaStatusHint');
        transcript = document.getElementById('vaTranscript');
        waveform = document.getElementById('vaWaveform');

        if (!overlay) return;

        // Close button
        const closeBtn = document.getElementById('vaCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeVoiceMode);
        }

        // Mic button
        if (micBtn) {
            micBtn.addEventListener('click', handleMicClick);
        }

        // Voice mode toggle button
        const voiceModeBtn = document.getElementById('voiceModeBtn');
        if (voiceModeBtn) {
            voiceModeBtn.addEventListener('click', openVoiceMode);
        }

        // Keyboard shortcut: Escape to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isVoiceOpen) {
                closeVoiceMode();
            }
        });

        // Setup speech recognition
        setupSpeechRecognition();

        console.log('🎙️ Voice Assistant initialized');
    }

    // =============================================
    // OPEN / CLOSE
    // =============================================
    function openVoiceMode() {
        if (!overlay) return;
        isVoiceOpen = true;
        overlay.classList.add('active');
        conversationContext = [];
        clearTranscript();
        setState('idle');
        updateStatus('Tap the mic to start talking', 'Voice mode active');
        document.body.style.overflow = 'hidden';
    }

    function closeVoiceMode() {
        if (!overlay) return;
        isVoiceOpen = false;
        overlay.classList.remove('active');
        stopListening();
        window.speechSynthesis && window.speechSynthesis.cancel();
        setState('idle');
        document.body.style.overflow = '';
    }

    // =============================================
    // STATE MANAGEMENT
    // =============================================
    function setState(newState) {
        vaState = newState;
        if (!overlay) return;

        // Remove all state classes
        overlay.classList.remove('va-state-idle', 'va-state-listening', 'va-state-processing', 'va-state-speaking');
        overlay.classList.add(`va-state-${newState}`);
    }

    function updateStatus(main, hint) {
        if (statusText) statusText.textContent = main;
        if (statusHint) statusHint.textContent = hint || '';
    }

    // =============================================
    // MIC CLICK HANDLER
    // =============================================
    function handleMicClick() {
        switch (vaState) {
            case 'idle':
                startListening();
                break;
            case 'listening':
                stopListening();
                break;
            case 'speaking':
                // Stop AI speech and let user speak
                window.speechSynthesis && window.speechSynthesis.cancel();
                setState('idle');
                updateStatus('Tap the mic to speak', 'Stopped AI response');
                break;
            case 'processing':
                // Can't interrupt while processing
                break;
        }
    }

    // =============================================
    // SPEECH RECOGNITION (STT)
    // =============================================
    function setupSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('🎙️ Speech Recognition not supported in this browser');
            return;
        }

        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        // Language detection
        const lang = localStorage.getItem('wellora_lang') || 'en';
        recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-US';

        recognition.onstart = () => {
            setState('listening');
            updateStatus('Listening...', 'Speak naturally — I\'m here for you');
            removeInterimTranscript();
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            // Show interim text
            if (interimTranscript) {
                showInterimTranscript(interimTranscript);
            }

            // Process final text
            if (finalTranscript) {
                removeInterimTranscript();
                processUserSpeech(finalTranscript.trim());
            }
        };

        recognition.onend = () => {
            // If we're still in listening state (no final result), just go idle
            if (vaState === 'listening') {
                setState('idle');
                updateStatus('Tap the mic to speak', 'Ready');
                removeInterimTranscript();
            }
        };

        recognition.onerror = (event) => {
            console.warn('🎙️ Recognition error:', event.error);
            if (event.error === 'no-speech') {
                setState('idle');
                updateStatus('No speech detected', 'Tap the mic and try again');
            } else if (event.error === 'not-allowed') {
                setState('idle');
                updateStatus('Microphone access denied', 'Please allow microphone access');
            } else {
                setState('idle');
                updateStatus('Something went wrong', 'Tap the mic to try again');
            }
            removeInterimTranscript();
        };
    }

    function startListening() {
        if (!recognition) {
            updateStatus('Voice not supported', 'Your browser doesn\'t support voice input');
            return;
        }

        // Update language before each listen
        const lang = localStorage.getItem('wellora_lang') || 'en';
        recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-US';

        try {
            recognition.start();
        } catch (err) {
            console.warn('Recognition start error:', err);
        }
    }

    function stopListening() {
        if (recognition) {
            try {
                recognition.stop();
            } catch (err) {
                // Already stopped
            }
        }
    }

    // =============================================
    // PROCESS USER SPEECH → AI
    // =============================================
    async function processUserSpeech(text) {
        if (!text) return;

        // Show user's speech in transcript
        addTranscriptItem(text, 'user');

        // Add to context
        conversationContext.push({ text, isUser: true });

        // Also add to the main chat if functions are exposed
        if (window.welloraAddMessage) {
            const emotion = window.welloraAnalyzeEmotion
                ? window.welloraAnalyzeEmotion(text).emotion
                : null;
            window.welloraAddMessage(text, true, null, false, emotion);
        }

        // Switch to processing state
        setState('processing');
        updateStatus('Thinking...', 'Crafting a thoughtful response');

        try {
            // Get emotion analysis
            let emotion = null;
            if (window.welloraAnalyzeEmotion) {
                const analysis = window.welloraAnalyzeEmotion(text);
                emotion = analysis.emotion;

                // Update strike system
                if (window.welloraUpdateStrike) {
                    window.welloraUpdateStrike(emotion);
                }

                // Save emotion
                if (window.welloraSaveEmotion) {
                    window.welloraSaveEmotion(emotion, analysis.confidence, text);
                }
            }

            // Get user info
            const currentUser = window.welloraCurrentUser ||
                JSON.parse(localStorage.getItem('wellora_user') || '{}');

            // Call AI endpoint
            const response = await fetch(`${API_BASE}/api/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    context: conversationContext.slice(-8),
                    emotion: emotion,
                    userName: currentUser.name || 'Friend'
                })
            });

            if (!response.ok) throw new Error(`API error: ${response.status}`);

            const data = await response.json();
            const aiText = data.response || 'I\'m here for you. Could you try sharing that again?';

            // Add AI response to context
            conversationContext.push({ text: aiText, isUser: false });

            // Show in transcript
            addTranscriptItem(aiText, 'ai');

            // Add to main chat
            if (window.welloraAddMessage) {
                const sentiment = emotion ? mapEmotionToSentiment(emotion) : null;
                window.welloraAddMessage(aiText, false, sentiment, false, emotion);
            }

            // Speak the response
            speakResponse(aiText);

        } catch (err) {
            console.error('Voice AI error:', err);
            const fallback = 'I\'m still here for you. Sometimes there\'s a small hiccup, but your feelings always matter. Could you try speaking again?';
            addTranscriptItem(fallback, 'ai');

            if (window.welloraAddMessage) {
                window.welloraAddMessage(fallback, false, null, false, null);
            }

            speakResponse(fallback);
        }
    }

    // =============================================
    // TEXT-TO-SPEECH (TTS)
    // =============================================
    function speakResponse(text) {
        if (!window.speechSynthesis) {
            setState('idle');
            updateStatus('Tap the mic to continue', 'Ready');
            return;
        }

        window.speechSynthesis.cancel();

        // Clean text for natural speech
        const cleanText = text
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/[•🫁🧊📞🌅🌿📝🤝🤗💚💙💛🌸🌱🌍📱🎨📖🛡️🔒🌐🤖📊🚨⚠️😊😐😟😔⚠🎉🌟🏃📅💬🧩📋📈🆘❤️💡🎵🚶🧘🍵🌊💆🐾🌳✍️🎶🌈🎯☕🧠🛌🍎🏋️🌙🧊🫁🌿🌱]/g, '')
            .replace(/\n/g, '. ')
            .replace(/\s+/g, ' ')
            .trim();

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        // Select best available voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v =>
            v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')
        ) || voices.find(v => v.lang.startsWith('en'));
        if (preferredVoice) utterance.voice = preferredVoice;

        // --- FIX: Chrome speechSynthesis bug ---
        // Chrome pauses long utterances (~15s) without firing onend.
        // Workaround: resume every 5s + safety timeout.
        let resumeInterval = null;
        let safetyTimeout = null;

        function cleanupTimers() {
            if (resumeInterval) { clearInterval(resumeInterval); resumeInterval = null; }
            if (safetyTimeout) { clearTimeout(safetyTimeout); safetyTimeout = null; }
        }

        function finishSpeaking() {
            cleanupTimers();
            if (isVoiceOpen) {
                setState('idle');
                updateStatus('Tap the mic to continue', 'I\'m listening whenever you\'re ready');
            }
        }

        utterance.onstart = () => {
            setState('speaking');
            updateStatus('Speaking...', 'Tap the mic to interrupt');

            // Keep Chrome's speechSynthesis alive by resuming periodically
            resumeInterval = setInterval(() => {
                if (window.speechSynthesis.speaking) {
                    window.speechSynthesis.pause();
                    window.speechSynthesis.resume();
                } else {
                    // Speech ended but onend didn't fire — force finish
                    finishSpeaking();
                }
            }, 5000);

            // Safety timeout: force finish if speech takes too long
            // Estimate ~150 words per minute at 0.95 rate
            const wordCount = cleanText.split(/\s+/).length;
            const estimatedMs = Math.max(10000, (wordCount / 150) * 60 * 1000 * 1.3);
            safetyTimeout = setTimeout(() => {
                console.warn('🎙️ Speech safety timeout — forcing finish');
                window.speechSynthesis.cancel();
                finishSpeaking();
            }, estimatedMs);
        };

        utterance.onend = () => {
            finishSpeaking();
        };

        utterance.onerror = (e) => {
            cleanupTimers();
            // 'interrupted' is expected when user clicks mic during speech
            if (e.error !== 'interrupted') {
                console.warn('🎙️ Speech error:', e.error);
            }
            setState('idle');
            updateStatus('Tap the mic to continue', 'Ready');
        };

        window.speechSynthesis.speak(utterance);
    }

    // =============================================
    // TRANSCRIPT MANAGEMENT
    // =============================================
    function addTranscriptItem(text, type) {
        if (!transcript) return;

        const item = document.createElement('div');
        item.className = `va-transcript-item ${type}`;

        // Truncate for display if too long
        const displayText = text.length > 200 ? text.substring(0, 200) + '...' : text;
        // Clean markdown
        const cleanDisplay = displayText
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\n/g, ' ');

        item.textContent = type === 'user' ? `🗣️ ${cleanDisplay}` : `🤖 ${cleanDisplay}`;

        transcript.appendChild(item);
        transcript.scrollTop = transcript.scrollHeight;

        // Keep only last 6 items
        while (transcript.children.length > 6) {
            transcript.removeChild(transcript.firstChild);
        }
    }

    function showInterimTranscript(text) {
        if (!transcript) return;

        removeInterimTranscript();

        const item = document.createElement('div');
        item.className = 'va-transcript-item interim';
        item.id = 'vaInterim';
        item.textContent = `🗣️ ${text}...`;

        transcript.appendChild(item);
        transcript.scrollTop = transcript.scrollHeight;
    }

    function removeInterimTranscript() {
        const interim = document.getElementById('vaInterim');
        if (interim) interim.remove();
    }

    function clearTranscript() {
        if (transcript) transcript.innerHTML = '';
    }

    // =============================================
    // HELPER: Emotion → Sentiment mapping
    // =============================================
    function mapEmotionToSentiment(emotion) {
        const map = {
            happy: 'positive',
            neutral: 'neutral',
            stressed: 'low',
            sad: 'moderate',
            depressed: 'high',
            aggression: 'critical',
            anxious: 'low'
        };
        return map[emotion] || 'neutral';
    }

    // =============================================
    // INIT ON DOM READY
    // =============================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initVoiceAssistant);
    } else {
        // Small delay to ensure chatbot.js has loaded first
        setTimeout(initVoiceAssistant, 100);
    }

    // Expose for external use
    window.openVoiceMode = openVoiceMode;
    window.closeVoiceMode = closeVoiceMode;

})();

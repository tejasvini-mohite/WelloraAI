/* ============================================
   WelloraAI — Music Therapy System
   Emotion-based music player for mental wellness
   ============================================ */

(function () {
    'use strict';

    // =============================================
    // MUSIC LIBRARY — Emotion → Tracks mapping
    // Uses free royalty-free audio from Pixabay
    // =============================================
    const musicLibrary = {
        angry: {
            label: 'Calm & Peaceful',
            tracks: [
                { title: 'Calm Piano', url: 'https://cdn.pixabay.com/audio/2024/11/01/audio_5a30a7a498.mp3', duration: '2:30' },
                { title: 'Nature Serenity', url: 'https://cdn.pixabay.com/audio/2022/02/23/audio_ea70ad08e0.mp3', duration: '3:15' },
                { title: 'Gentle Waves', url: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6e1f8e4913.mp3', duration: '2:45' }
            ]
        },
        aggression: {
            label: 'Calm & Peaceful',
            tracks: [
                { title: 'Calm Piano', url: 'https://cdn.pixabay.com/audio/2024/11/01/audio_5a30a7a498.mp3', duration: '2:30' },
                { title: 'Peaceful Garden', url: 'https://cdn.pixabay.com/audio/2022/05/16/audio_1964036eae.mp3', duration: '3:00' },
                { title: 'Gentle Waves', url: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6e1f8e4913.mp3', duration: '2:45' }
            ]
        },
        sad: {
            label: 'Uplifting & Hopeful',
            tracks: [
                { title: 'Hope Rising', url: 'https://cdn.pixabay.com/audio/2023/09/06/audio_13eab76ac7.mp3', duration: '2:50' },
                { title: 'Inspiring Sunrise', url: 'https://cdn.pixabay.com/audio/2022/10/25/audio_600d085bfc.mp3', duration: '3:10' },
                { title: 'Bright Tomorrow', url: 'https://cdn.pixabay.com/audio/2023/10/30/audio_92573af1e9.mp3', duration: '2:20' }
            ]
        },
        depressed: {
            label: 'Gentle & Comforting',
            tracks: [
                { title: 'Warm Embrace', url: 'https://cdn.pixabay.com/audio/2023/09/06/audio_13eab76ac7.mp3', duration: '2:50' },
                { title: 'Healing Touch', url: 'https://cdn.pixabay.com/audio/2022/05/16/audio_1964036eae.mp3', duration: '3:00' },
                { title: 'Dawn Light', url: 'https://cdn.pixabay.com/audio/2022/10/25/audio_600d085bfc.mp3', duration: '3:10' }
            ]
        },
        stressed: {
            label: 'Relaxation & Meditation',
            tracks: [
                { title: 'Deep Meditation', url: 'https://cdn.pixabay.com/audio/2022/02/23/audio_ea70ad08e0.mp3', duration: '3:15' },
                { title: 'Breathing Space', url: 'https://cdn.pixabay.com/audio/2024/11/01/audio_5a30a7a498.mp3', duration: '2:30' },
                { title: 'Zen Garden', url: 'https://cdn.pixabay.com/audio/2022/05/16/audio_1964036eae.mp3', duration: '3:00' }
            ]
        },
        anxious: {
            label: 'Slow Breathing & Calm',
            tracks: [
                { title: 'Slow Breathing', url: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6e1f8e4913.mp3', duration: '2:45' },
                { title: 'Ocean Calm', url: 'https://cdn.pixabay.com/audio/2022/02/23/audio_ea70ad08e0.mp3', duration: '3:15' },
                { title: 'Still Water', url: 'https://cdn.pixabay.com/audio/2024/11/01/audio_5a30a7a498.mp3', duration: '2:30' }
            ]
        },
        lonely: {
            label: 'Warm & Acoustic',
            tracks: [
                { title: 'Warm Acoustic', url: 'https://cdn.pixabay.com/audio/2023/10/30/audio_92573af1e9.mp3', duration: '2:20' },
                { title: 'Gentle Company', url: 'https://cdn.pixabay.com/audio/2023/09/06/audio_13eab76ac7.mp3', duration: '2:50' },
                { title: 'Cozy Evening', url: 'https://cdn.pixabay.com/audio/2022/10/25/audio_600d085bfc.mp3', duration: '3:10' }
            ]
        },
        happy: {
            label: 'Positive Energy',
            tracks: [
                { title: 'Happy Day', url: 'https://cdn.pixabay.com/audio/2023/10/30/audio_92573af1e9.mp3', duration: '2:20' },
                { title: 'Celebration', url: 'https://cdn.pixabay.com/audio/2022/10/25/audio_600d085bfc.mp3', duration: '3:10' },
                { title: 'Feel Good', url: 'https://cdn.pixabay.com/audio/2023/09/06/audio_13eab76ac7.mp3', duration: '2:50' }
            ]
        },
        neutral: {
            label: 'Lo-fi Focus',
            tracks: [
                { title: 'Lo-fi Study', url: 'https://cdn.pixabay.com/audio/2024/11/01/audio_5a30a7a498.mp3', duration: '2:30' },
                { title: 'Focus Mode', url: 'https://cdn.pixabay.com/audio/2022/05/16/audio_1964036eae.mp3', duration: '3:00' },
                { title: 'Quiet Focus', url: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6e1f8e4913.mp3', duration: '2:45' }
            ]
        }
    };

    // =============================================
    // MUSIC CACHE + CURRENT AUDIO STATE
    // =============================================
    let currentAudio = null;
    let currentPlayer = null;
    let isPlaying = false;

    // =============================================
    // GENERATE MUSIC SUGGESTION CARD (for chat)
    // =============================================
    function getMusicSuggestionHTML(emotion) {
        const lib = musicLibrary[emotion] || musicLibrary.neutral;
        const track = lib.tracks[Math.floor(Math.random() * lib.tracks.length)];
        const emotionLabels = {
            angry: 'I can tell things feel intense right now.',
            aggression: 'Let\'s ease that tension together.',
            sad: 'This might help lift your spirits gently.',
            depressed: 'Sometimes soft music can be a gentle companion.',
            stressed: 'Let\'s melt some of that stress away.',
            anxious: 'This might help slow things down.',
            lonely: 'You\'re not alone — let this keep you company.',
            happy: 'Great energy! Here\'s something to match your vibe.',
            neutral: 'Some music to keep you in the zone.'
        };

        return `<div class="music-suggest-card" data-emotion="${emotion}" data-track-url="${track.url}" data-track-title="${track.title}" data-track-duration="${track.duration}">
            <div class="music-suggest-header">
                <span class="music-suggest-icon">🎵</span>
                <span class="music-suggest-label">Music Therapy</span>
            </div>
            <p class="music-suggest-text">${emotionLabels[emotion] || 'Here\'s some music for you.'}</p>
            <button class="music-play-btn" onclick="window.welloraPlayMusic('${emotion}', '${track.url}', '${track.title}', '${track.duration}')">
                <span class="play-icon">▶</span>
                <span class="play-info">
                    <span class="play-title">${track.title}</span>
                    <span class="play-type">${lib.label} • ${track.duration}</span>
                </span>
            </button>
        </div>`;
    }

    // =============================================
    // PLAY MUSIC — with inline player
    // =============================================
    function playEmotionMusic(emotion, trackUrl, trackTitle, trackDuration) {
        // Stop any previous audio first
        stopMusic();

        const lib = musicLibrary[emotion] || musicLibrary.neutral;
        const url = trackUrl || lib.tracks[0].url;
        const title = trackTitle || lib.tracks[0].title;
        const duration = trackDuration || lib.tracks[0].duration;

        currentAudio = new Audio(url);
        currentAudio.volume = 0.6;
        isPlaying = true;

        // Create or update the floating player
        showFloatingPlayer(title, lib.label, duration, emotion);

        currentAudio.play().catch(err => {
            console.warn('🎵 Audio play failed:', err);
            updatePlayerStatus('Failed to load — try again');
        });

        currentAudio.addEventListener('ended', () => {
            isPlaying = false;
            updatePlayButton(false);
            // Auto-play next track
            const nextTrack = lib.tracks[Math.floor(Math.random() * lib.tracks.length)];
            if (nextTrack.url !== url) {
                setTimeout(() => playEmotionMusic(emotion, nextTrack.url, nextTrack.title, nextTrack.duration), 1000);
            }
        });

        currentAudio.addEventListener('timeupdate', () => {
            if (currentAudio && currentAudio.duration) {
                const progress = (currentAudio.currentTime / currentAudio.duration) * 100;
                updateProgress(progress);
            }
        });
    }

    function stopMusic() {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentAudio = null;
        }
        isPlaying = false;
    }

    function togglePlayPause() {
        if (!currentAudio) return;
        if (isPlaying) {
            currentAudio.pause();
            isPlaying = false;
            updatePlayButton(false);
        } else {
            currentAudio.play();
            isPlaying = true;
            updatePlayButton(true);
        }
    }

    // =============================================
    // FLOATING MUSIC PLAYER UI
    // =============================================
    function showFloatingPlayer(title, type, duration, emotion) {
        // Remove existing player
        removeFloatingPlayer();

        const emotionColors = {
            angry: '#ef4444', aggression: '#ef4444',
            sad: '#3b82f6', depressed: '#6366f1',
            stressed: '#f59e0b', anxious: '#f59e0b',
            lonely: '#8b5cf6',
            happy: '#10b981', neutral: '#6b7280'
        };
        const color = emotionColors[emotion] || '#8b5cf6';

        const player = document.createElement('div');
        player.className = 'music-floating-player';
        player.id = 'musicFloatingPlayer';
        player.innerHTML = `
            <div class="mfp-accent" style="background: ${color}"></div>
            <div class="mfp-content">
                <div class="mfp-info">
                    <div class="mfp-visualizer">
                        <span class="mfp-bar"></span>
                        <span class="mfp-bar"></span>
                        <span class="mfp-bar"></span>
                        <span class="mfp-bar"></span>
                    </div>
                    <div class="mfp-text">
                        <span class="mfp-title">🎧 ${title}</span>
                        <span class="mfp-type">${type} • ${duration}</span>
                    </div>
                </div>
                <div class="mfp-controls">
                    <button class="mfp-btn mfp-play-btn" id="mfpPlayBtn" onclick="window.welloraToggleMusic()" title="Play/Pause">
                        <span id="mfpPlayIcon">⏸</span>
                    </button>
                    <input type="range" class="mfp-volume" id="mfpVolume" min="0" max="100" value="60" title="Volume" oninput="window.welloraSetVolume(this.value)">
                    <button class="mfp-btn mfp-close-btn" onclick="window.welloraStopMusic()" title="Close Player">✕</button>
                </div>
            </div>
            <div class="mfp-progress">
                <div class="mfp-progress-fill" id="mfpProgressFill"></div>
            </div>
        `;

        document.body.appendChild(player);
        currentPlayer = player;

        // Animate in
        requestAnimationFrame(() => player.classList.add('active'));
    }

    function removeFloatingPlayer() {
        const existingPlayer = document.getElementById('musicFloatingPlayer');
        if (existingPlayer) {
            existingPlayer.classList.remove('active');
            setTimeout(() => existingPlayer.remove(), 300);
        }
        currentPlayer = null;
    }

    function updatePlayButton(playing) {
        const icon = document.getElementById('mfpPlayIcon');
        if (icon) icon.textContent = playing ? '⏸' : '▶';
    }

    function updateProgress(pct) {
        const fill = document.getElementById('mfpProgressFill');
        if (fill) fill.style.width = pct + '%';
    }

    function updatePlayerStatus(text) {
        const titleEl = currentPlayer?.querySelector('.mfp-title');
        if (titleEl) titleEl.textContent = text;
    }

    function setVolume(val) {
        if (currentAudio) currentAudio.volume = val / 100;
    }

    // =============================================
    // EXPOSE TO WINDOW
    // =============================================
    window.welloraPlayMusic = playEmotionMusic;
    window.welloraStopMusic = function () { stopMusic(); removeFloatingPlayer(); };
    window.welloraToggleMusic = togglePlayPause;
    window.welloraSetVolume = setVolume;
    window.welloraGetMusicHTML = getMusicSuggestionHTML;

    console.log('🎵 Music Therapy System initialized');
})();

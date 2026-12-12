/* ============================================
   WelloraAI — Activity Tracker Controller
   Daily routine analysis + health tips engine
   ============================================ */

const API_BASE = window.location.origin;

document.addEventListener('DOMContentLoaded', () => {

    // Auth check
    let currentUser = null;
    try {
        const stored = localStorage.getItem('wellora_user');
        if (stored && stored !== 'undefined') currentUser = JSON.parse(stored);
    } catch (e) { }
    if (!currentUser) { window.location.href = 'auth.html'; return; }

    // Show user in nav
    const navUser = document.getElementById('atNavUser');
    if (navUser) navUser.textContent = currentUser.name || '';

    // Set today's date
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const dateDisplay = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const atDate = document.getElementById('atDate');
    if (atDate) atDate.textContent = dateDisplay;

    // DOM refs
    const form = document.getElementById('activityForm');
    const sleepTimeInput = document.getElementById('sleepTime');
    const wakeUpTimeInput = document.getElementById('wakeUpTime');
    const sleepHoursDisplay = document.getElementById('sleepHoursDisplay');
    const studySlider = document.getElementById('studyHours');
    const exerciseSlider = document.getElementById('exerciseMinutes');
    const screenSlider = document.getElementById('screenTimeHours');
    const waterSlider = document.getElementById('waterGlasses');
    const energySlider = document.getElementById('energyLevel');
    const moodSelector = document.getElementById('moodSelector');
    const submitBtn = document.getElementById('submitBtn');

    let selectedMood = 'okay';

    // =============================================
    // MIDNIGHT-SAFE SLEEP CALCULATION
    // =============================================
    function calculateSleepHours(sleepTime, wakeTime) {
        const [sH, sM] = sleepTime.split(':').map(Number);
        const [wH, wM] = wakeTime.split(':').map(Number);

        let sleepMinutes = sH * 60 + sM;
        let wakeMinutes = wH * 60 + wM;

        // If wake is earlier than sleep, user slept past midnight
        if (wakeMinutes <= sleepMinutes) {
            wakeMinutes += 24 * 60;
        }

        const diff = wakeMinutes - sleepMinutes;
        return Math.round((diff / 60) * 10) / 10; // 1 decimal
    }

    function updateSleepDisplay() {
        const hrs = calculateSleepHours(sleepTimeInput.value, wakeUpTimeInput.value);
        sleepHoursDisplay.textContent = hrs + ' hrs';

        // Color coding
        const calc = document.querySelector('.at-sleep-calc');
        if (hrs < 6) {
            calc.style.background = 'rgba(239, 68, 68, 0.08)';
            calc.style.color = '#ef4444';
        } else if (hrs < 7) {
            calc.style.background = 'rgba(245, 158, 11, 0.08)';
            calc.style.color = '#f59e0b';
        } else {
            calc.style.background = 'rgba(99, 102, 241, 0.06)';
            calc.style.color = '#6366f1';
        }
    }

    sleepTimeInput.addEventListener('change', updateSleepDisplay);
    wakeUpTimeInput.addEventListener('change', updateSleepDisplay);
    updateSleepDisplay();

    // =============================================
    // SLIDER VALUE DISPLAYS
    // =============================================
    function setupSlider(slider, display, suffix, formatter) {
        const update = () => {
            const val = parseFloat(slider.value);
            display.textContent = formatter ? formatter(val) : val + ' ' + suffix;
        };
        slider.addEventListener('input', update);
        update();
    }

    setupSlider(studySlider, document.getElementById('studyVal'), 'hrs');
    setupSlider(exerciseSlider, document.getElementById('exerciseVal'), 'min');
    setupSlider(screenSlider, document.getElementById('screenVal'), 'hrs');
    setupSlider(waterSlider, document.getElementById('waterVal'), 'glasses');
    setupSlider(energySlider, document.getElementById('energyVal'), '', v => v + ' / 10');

    // =============================================
    // MOOD SELECTOR
    // =============================================
    moodSelector.querySelectorAll('.at-mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            moodSelector.querySelectorAll('.at-mood-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedMood = btn.dataset.mood;
        });
    });

    // =============================================
    // SCORING ENGINE
    // =============================================
    function calculateScores(data) {
        // Sleep Score (0-100)
        let sleepScore = 0;
        if (data.sleepHours >= 7 && data.sleepHours <= 9) sleepScore = 100;
        else if (data.sleepHours >= 6) sleepScore = 70;
        else if (data.sleepHours >= 5) sleepScore = 45;
        else if (data.sleepHours >= 4) sleepScore = 25;
        else sleepScore = 10;
        // Bonus: sleeping before midnight
        const sleepHour = parseInt(data.sleepTime.split(':')[0]);
        if (sleepHour >= 21 && sleepHour <= 23) sleepScore = Math.min(100, sleepScore + 10);

        // Activity Score (0-100)
        let activityScore = 0;
        const exerciseScore = Math.min(100, (data.exerciseMinutes / 60) * 100);
        const studyScore = Math.min(100, (data.studyHours / 6) * 100);
        activityScore = Math.round(exerciseScore * 0.5 + studyScore * 0.5);
        // Penalty for too much screen time
        if (data.screenTimeHours > 6) activityScore = Math.max(0, activityScore - 15);

        // Nutrition Score (0-100)
        let nutritionScore = 0;
        const mealCount = (data.mealsBreakfast ? 1 : 0) + (data.mealsLunch ? 1 : 0) + (data.mealsDinner ? 1 : 0);
        nutritionScore = Math.round((mealCount / 3) * 60);
        // Water bonus
        const waterScore = Math.min(40, (data.waterGlasses / 8) * 40);
        nutritionScore = Math.round(nutritionScore + waterScore);

        // Overall (weighted average)
        const overall = Math.round(sleepScore * 0.35 + activityScore * 0.30 + nutritionScore * 0.35);

        return {
            sleep: Math.round(sleepScore),
            activity: Math.round(activityScore),
            nutrition: Math.round(nutritionScore),
            overall
        };
    }

    // =============================================
    // HEALTH TIPS GENERATOR
    // =============================================
    function generateTips(data, scores) {
        const tips = [];

        // Sleep tips
        if (data.sleepHours < 6) {
            tips.push({
                type: 'warning',
                title: '⚠️ Sleep Alert — Only ' + data.sleepHours + ' hours',
                text: 'Students need 7-8 hours of quality sleep daily. Try sleeping before midnight. Avoid phone use 30 minutes before bed. Consider a relaxing routine like reading or deep breathing.'
            });
        } else if (data.sleepHours < 7) {
            tips.push({
                type: 'caution',
                title: '🌙 Improve Your Sleep',
                text: 'You\'re close! Try adding 30-60 minutes more sleep. Consistent wake times improve sleep quality as much as total hours.'
            });
        } else {
            tips.push({
                type: 'good',
                title: '✅ Great Sleep!',
                text: 'You got ' + data.sleepHours + ' hours — that\'s ideal for cognitive performance and emotional well-being. Keep it up!'
            });
        }

        // Bedtime check
        const sleepHour = parseInt(data.sleepTime.split(':')[0]);
        if (sleepHour >= 0 && sleepHour <= 4) {
            tips.push({
                type: 'warning',
                title: '🕐 Late Bedtime',
                text: 'Sleeping after midnight disrupts your circadian rhythm. Try moving bedtime 15 minutes earlier each week until you reach 11 PM.'
            });
        }

        // Exercise
        if (data.exerciseMinutes === 0) {
            tips.push({
                type: 'warning',
                title: '🏃 No Exercise Today',
                text: 'Add at least 20 minutes of walking or stretching daily. Exercise reduces stress by 40% and improves focus for studying.'
            });
        } else if (data.exerciseMinutes < 30) {
            tips.push({
                type: 'caution',
                title: '🏃 Increase Activity',
                text: 'Good start with ' + data.exerciseMinutes + ' minutes! Aim for 30-60 minutes. Even a brisk walk between classes counts.'
            });
        } else {
            tips.push({
                type: 'good',
                title: '💪 Excellent Activity!',
                text: data.exerciseMinutes + ' minutes of exercise — fantastic! Regular movement boosts memory, creativity, and mood.'
            });
        }

        // Study
        if (data.studyHours < 2) {
            tips.push({
                type: 'caution',
                title: '📚 Low Study Time',
                text: 'Try the Pomodoro method — 25 minutes focused study, then 5-minute break. Small consistent sessions beat cramming. Aim for 3-4 hours daily.'
            });
        } else if (data.studyHours >= 8) {
            tips.push({
                type: 'caution',
                title: '📚 Heavy Study Load',
                text: 'Studying ' + data.studyHours + ' hours is intense. Make sure you take regular breaks. Every 90 minutes, rest for 15 minutes to prevent burnout.'
            });
        }

        // Meals
        if (!data.mealsBreakfast) {
            tips.push({
                type: 'warning',
                title: '🍳 Breakfast Skipped',
                text: 'Never skip breakfast — your brain needs fuel for focus and memory. Even a banana + glass of milk is better than nothing.'
            });
        }

        const mealCount = (data.mealsBreakfast ? 1 : 0) + (data.mealsLunch ? 1 : 0) + (data.mealsDinner ? 1 : 0);
        if (mealCount === 3) {
            tips.push({
                type: 'good',
                title: '🍽️ All Meals ✓',
                text: 'Great job eating all three meals! Consistent nutrition stabilizes blood sugar and prevents energy crashes.'
            });
        }

        // Screen time
        if (data.screenTimeHours > 6) {
            tips.push({
                type: 'warning',
                title: '📱 High Screen Time — ' + data.screenTimeHours + ' hours',
                text: 'Try the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds. Consider app timers for social media.'
            });
        }

        // Water
        if (data.waterGlasses < 4) {
            tips.push({
                type: 'warning',
                title: '💧 Low Water Intake',
                text: 'You drank only ' + data.waterGlasses + ' glasses. Aim for 8 glasses daily. Dehydration reduces concentration by up to 30%.'
            });
        } else if (data.waterGlasses >= 8) {
            tips.push({
                type: 'good',
                title: '💧 Great Hydration!',
                text: data.waterGlasses + ' glasses — excellent! Proper hydration boosts brain performance and energy levels.'
            });
        }

        // Energy correlation
        if (data.energyLevel <= 3 && data.sleepHours < 7) {
            tips.push({
                type: 'info',
                title: '⚡ Low Energy + Poor Sleep',
                text: 'Your low energy likely correlates with insufficient sleep. Prioritize sleep tonight — even one good night can significantly improve how you feel.'
            });
        }

        return tips;
    }

    // =============================================
    // DISPLAY SCORES
    // =============================================
    function displayScores(scores) {
        const scoresEl = document.getElementById('atScores');
        scoresEl.style.display = 'grid';

        const circumference = 2 * Math.PI * 35; // r=35

        function animateRing(id, score) {
            const ring = document.getElementById(id);
            const offset = circumference - (score / 100) * circumference;
            ring.style.strokeDasharray = circumference;
            setTimeout(() => { ring.style.strokeDashoffset = offset; }, 100);
        }

        function animateNumber(id, target) {
            const el = document.getElementById(id);
            let current = 0;
            const step = Math.ceil(target / 30);
            const timer = setInterval(() => {
                current = Math.min(current + step, target);
                el.textContent = current;
                if (current >= target) clearInterval(timer);
            }, 30);
        }

        animateRing('sleepRing', scores.sleep);
        animateRing('activityRing', scores.activity);
        animateRing('nutritionRing', scores.nutrition);
        animateRing('overallRing', scores.overall);

        animateNumber('sleepScore', scores.sleep);
        animateNumber('activityScore', scores.activity);
        animateNumber('nutritionScore', scores.nutrition);
        animateNumber('overallScore', scores.overall);
    }

    // =============================================
    // DISPLAY TIPS
    // =============================================
    function displayTips(tips) {
        const tipsEl = document.getElementById('atTips');
        const listEl = document.getElementById('tipsList');
        tipsEl.style.display = 'block';
        listEl.innerHTML = '';

        tips.forEach((tip, i) => {
            const div = document.createElement('div');
            div.className = `at-tip-item at-tip-${tip.type}`;
            div.style.animationDelay = (i * 0.1) + 's';
            div.innerHTML = `<strong>${tip.title}</strong>${tip.text}`;
            listEl.appendChild(div);
        });
    }

    // =============================================
    // HISTORY CHART
    // =============================================
    function displayHistory(history) {
        const chartEl = document.getElementById('historyChart');
        if (!history || history.length === 0) return;

        const last7 = history.slice(0, 7).reverse();

        let html = '<div class="at-history-bars">';
        last7.forEach(entry => {
            const date = new Date(entry.date);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const sH = Math.min(100, ((entry.sleepHours || 0) / 10) * 100);
            const aH = Math.min(100, ((entry.exerciseMinutes || 0) / 60) * 100);

            const meals = (entry.mealsBreakfast || 0) + (entry.mealsLunch || 0) + (entry.mealsDinner || 0);
            const nH = Math.min(100, (meals / 3) * 100);

            html += `
                <div class="at-history-day">
                    <div class="at-history-bar-group">
                        <div class="at-history-bar at-hb-sleep" style="height: ${sH}%"></div>
                        <div class="at-history-bar at-hb-activity" style="height: ${aH}%"></div>
                        <div class="at-history-bar at-hb-nutrition" style="height: ${nH}%"></div>
                    </div>
                    <span class="at-history-score">${entry.overallScore || '--'}</span>
                    <span class="at-history-label">${dayName}</span>
                </div>`;
        });
        html += '</div>';
        chartEl.innerHTML = html;
    }

    // =============================================
    // WEEKLY INSIGHTS
    // =============================================
    function displayWeeklyInsights(history) {
        if (!history || history.length < 2) return;

        const weeklyEl = document.getElementById('atWeekly');
        const contentEl = document.getElementById('weeklyContent');
        weeklyEl.style.display = 'block';

        const last7 = history.slice(0, 7);

        const avgSleep = (last7.reduce((s, e) => s + (e.sleepHours || 0), 0) / last7.length).toFixed(1);
        const avgStudy = (last7.reduce((s, e) => s + (e.studyHours || 0), 0) / last7.length).toFixed(1);
        const avgExercise = Math.round(last7.reduce((s, e) => s + (e.exerciseMinutes || 0), 0) / last7.length);
        const avgScreen = (last7.reduce((s, e) => s + (e.screenTimeHours || 0), 0) / last7.length).toFixed(1);
        const avgWater = Math.round(last7.reduce((s, e) => s + (e.waterGlasses || 0), 0) / last7.length);
        const avgScore = Math.round(last7.reduce((s, e) => s + (e.overallScore || 0), 0) / last7.length);

        let weeklyTip = '';
        if (parseFloat(avgSleep) < 7) {
            weeklyTip = `📊 Your average sleep this week is ${avgSleep} hours (recommended: 7-8). Try sleeping 1 hour earlier this week — even small improvements compound over time.`;
        } else if (avgExercise < 20) {
            weeklyTip = `📊 Your average exercise is only ${avgExercise} minutes/day. Adding just 10 more minutes of walking daily can significantly reduce stress and improve focus.`;
        } else if (parseFloat(avgScreen) > 6) {
            weeklyTip = `📊 Your average screen time is ${avgScreen} hours/day. Try designating 1 hour as "phone-free" each evening — you'll sleep better and feel calmer.`;
        } else {
            weeklyTip = `📊 Great week! Your wellness score averages ${avgScore}/100. Keep maintaining these healthy habits — consistency is the key to long-term well-being.`;
        }

        contentEl.innerHTML = `
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">🌙 Avg Sleep</span>
                <span class="at-weekly-stat-val">${avgSleep} hrs</span>
            </div>
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">📚 Avg Study</span>
                <span class="at-weekly-stat-val">${avgStudy} hrs</span>
            </div>
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">🏃 Avg Exercise</span>
                <span class="at-weekly-stat-val">${avgExercise} min</span>
            </div>
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">📱 Avg Screen</span>
                <span class="at-weekly-stat-val">${avgScreen} hrs</span>
            </div>
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">💧 Avg Water</span>
                <span class="at-weekly-stat-val">${avgWater} glasses</span>
            </div>
            <div class="at-weekly-stat">
                <span class="at-weekly-stat-label">⭐ Avg Score</span>
                <span class="at-weekly-stat-val">${avgScore} / 100</span>
            </div>
            <div class="at-weekly-tip">${weeklyTip}</div>
        `;
    }

    // =============================================
    // FORM SUBMISSION
    // =============================================
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            userId: currentUser.id,
            date: dateStr,
            sleepTime: sleepTimeInput.value,
            wakeUpTime: wakeUpTimeInput.value,
            sleepHours: calculateSleepHours(sleepTimeInput.value, wakeUpTimeInput.value),
            studyHours: parseFloat(studySlider.value),
            exerciseMinutes: parseInt(exerciseSlider.value),
            screenTimeHours: parseFloat(screenSlider.value),
            waterGlasses: parseInt(waterSlider.value),
            mealsBreakfast: document.getElementById('mealsBreakfast').checked,
            mealsLunch: document.getElementById('mealsLunch').checked,
            mealsDinner: document.getElementById('mealsDinner').checked,
            mood: selectedMood,
            energyLevel: parseInt(energySlider.value)
        };

        // Calculate scores
        const scores = calculateScores(data);
        data.overallScore = scores.overall;

        // Generate tips
        const tips = generateTips(data, scores);
        data.tips = tips;

        // Display results
        displayScores(scores);
        displayTips(tips);

        // Save to server
        try {
            submitBtn.innerHTML = '<span>💾 Saving...</span>';
            await fetch(`${API_BASE}/api/activity`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            submitBtn.innerHTML = '<span>✅ Saved! Analyze Again</span>';
            submitBtn.classList.add('saved');
            setTimeout(() => {
                submitBtn.innerHTML = '<span>📊 Analyze My Routine</span>';
                submitBtn.classList.remove('saved');
            }, 3000);

            // Reload history
            loadHistory();
        } catch (err) {
            console.error('Save failed:', err);
            submitBtn.innerHTML = '<span>📊 Analyze My Routine</span>';
        }
    });

    // =============================================
    // LOAD EXISTING DATA
    // =============================================
    async function loadToday() {
        try {
            const res = await fetch(`${API_BASE}/api/activity/today/${currentUser.id}`);
            const data = await res.json();

            if (data.activity) {
                const a = data.activity;
                if (a.sleepTime) sleepTimeInput.value = a.sleepTime;
                if (a.wakeUpTime) wakeUpTimeInput.value = a.wakeUpTime;
                if (a.studyHours != null) studySlider.value = a.studyHours;
                if (a.exerciseMinutes != null) exerciseSlider.value = a.exerciseMinutes;
                if (a.screenTimeHours != null) screenSlider.value = a.screenTimeHours;
                if (a.waterGlasses != null) waterSlider.value = a.waterGlasses;
                if (a.energyLevel != null) energySlider.value = a.energyLevel;
                document.getElementById('mealsBreakfast').checked = !!a.mealsBreakfast;
                document.getElementById('mealsLunch').checked = !!a.mealsLunch;
                document.getElementById('mealsDinner').checked = !!a.mealsDinner;

                if (a.mood) {
                    selectedMood = a.mood;
                    moodSelector.querySelectorAll('.at-mood-btn').forEach(b => {
                        b.classList.toggle('selected', b.dataset.mood === a.mood);
                    });
                }

                // Update displays
                updateSleepDisplay();
                studySlider.dispatchEvent(new Event('input'));
                exerciseSlider.dispatchEvent(new Event('input'));
                screenSlider.dispatchEvent(new Event('input'));
                waterSlider.dispatchEvent(new Event('input'));
                energySlider.dispatchEvent(new Event('input'));

                // Recalculate and show scores
                const scores = calculateScores({
                    sleepHours: a.sleepHours || calculateSleepHours(sleepTimeInput.value, wakeUpTimeInput.value),
                    sleepTime: a.sleepTime || sleepTimeInput.value,
                    studyHours: a.studyHours || 0,
                    exerciseMinutes: a.exerciseMinutes || 0,
                    screenTimeHours: a.screenTimeHours || 0,
                    waterGlasses: a.waterGlasses || 0,
                    mealsBreakfast: a.mealsBreakfast,
                    mealsLunch: a.mealsLunch,
                    mealsDinner: a.mealsDinner,
                    energyLevel: a.energyLevel || 5
                });
                displayScores(scores);

                let storedTips;
                try { storedTips = JSON.parse(a.tips); } catch (e) { storedTips = null; }
                if (storedTips && storedTips.length) {
                    displayTips(storedTips);
                }
            }
        } catch (err) {
            console.error('Failed to load today:', err);
        }
    }

    async function loadHistory() {
        try {
            const res = await fetch(`${API_BASE}/api/activity/history/${currentUser.id}`);
            const data = await res.json();
            if (data.history && data.history.length > 0) {
                displayHistory(data.history);
                displayWeeklyInsights(data.history);
            }
        } catch (err) {
            console.error('Failed to load history:', err);
        }
    }

    // Init
    loadToday();
    loadHistory();

    console.log('📋 Activity Tracker initialized');
});

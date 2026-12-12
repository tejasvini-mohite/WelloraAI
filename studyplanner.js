/* ============================================
   WelloraAI — Study Planner Engine
   CRUD, Calendar, Pomodoro, Stats
   ============================================ */

const API_BASE = window.location.origin;

document.addEventListener('DOMContentLoaded', () => {

    // =============================================
    // AUTH CHECK
    // =============================================
    let currentUser = null;
    try {
        const stored = localStorage.getItem('wellora_user');
        if (stored && stored !== 'undefined') {
            currentUser = JSON.parse(stored);
        }
    } catch (e) { /* parsing error */ }

    if (!currentUser) {
        window.location.href = 'auth.html';
        return;
    }

    // Show user info in navbar
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    if (currentUser.name) {
        const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        userAvatar.textContent = initials;
        userName.textContent = currentUser.name;
    }

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('wellora_user');
        window.location.href = 'auth.html';
    });

    // =============================================
    // STATE
    // =============================================
    let selectedDate = new Date();
    let calendarBaseDate = new Date();
    let tasks = [];
    let editingTaskId = null;

    // Pomodoro state
    let pomodoroMinutes = 25;
    let pomodoroSeconds = 0;
    let pomodoroRunning = false;
    let pomodoroInterval = null;
    let isBreak = false;
    let sessionsDone = 0;

    // =============================================
    // ELEMENTS
    // =============================================
    const calDays = document.getElementById('calDays');
    const calPrev = document.getElementById('calPrev');
    const calNext = document.getElementById('calNext');
    const tasksList = document.getElementById('tasksList');
    const taskCount = document.getElementById('taskCount');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskModal = document.getElementById('taskModal');
    const modalClose = document.getElementById('modalClose');
    const modalCancelBtn = document.getElementById('modalCancelBtn');
    const modalSaveBtn = document.getElementById('modalSaveBtn');
    const modalTitle = document.getElementById('modalTitle');
    const upcomingList = document.getElementById('upcomingList');

    // Stats
    const statTotal = document.getElementById('statTotal');
    const statCompleted = document.getElementById('statCompleted');
    const statToday = document.getElementById('statToday');
    const statHours = document.getElementById('statHours');

    // Pomodoro
    const timerDisplay = document.getElementById('timerDisplay');
    const timerLabel = document.getElementById('timerLabel');
    const timerCircle = document.getElementById('timerCircle');
    const timerStartBtn = document.getElementById('timerStartBtn');
    const timerResetBtn = document.getElementById('timerResetBtn');
    const sessionCount = document.getElementById('sessionCount');
    const presetBtns = document.querySelectorAll('.sp-preset-btn');

    // Form fields
    const editTaskIdField = document.getElementById('editTaskId');
    const taskTitleField = document.getElementById('taskTitle');
    const taskSubjectField = document.getElementById('taskSubject');
    const taskPriorityField = document.getElementById('taskPriority');
    const taskDateField = document.getElementById('taskDate');
    const taskStartTimeField = document.getElementById('taskStartTime');
    const taskEndTimeField = document.getElementById('taskEndTime');
    const taskDescriptionField = document.getElementById('taskDescription');

    // =============================================
    // CALENDAR
    // =============================================
    function formatDate(d) {
        return d.toISOString().split('T')[0];
    }

    function renderCalendar() {
        calDays.innerHTML = '';
        const today = formatDate(new Date());
        const selected = formatDate(selectedDate);
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        for (let i = -3; i <= 10; i++) {
            const d = new Date(calendarBaseDate);
            d.setDate(d.getDate() + i);
            const dateStr = formatDate(d);

            const btn = document.createElement('button');
            btn.className = 'sp-cal-day';
            if (dateStr === today) btn.classList.add('today');
            if (dateStr === selected) btn.classList.add('active');

            btn.innerHTML = `
                <span class="sp-cal-day-name">${dayNames[d.getDay()]}</span>
                <span class="sp-cal-day-num">${d.getDate()}</span>
                <span class="sp-cal-day-month">${monthNames[d.getMonth()]}</span>
            `;

            btn.addEventListener('click', () => {
                selectedDate = new Date(d);
                renderCalendar();
                loadTasks();
            });

            calDays.appendChild(btn);
        }
    }

    calPrev.addEventListener('click', () => {
        calendarBaseDate.setDate(calendarBaseDate.getDate() - 7);
        renderCalendar();
    });

    calNext.addEventListener('click', () => {
        calendarBaseDate.setDate(calendarBaseDate.getDate() + 7);
        renderCalendar();
    });

    // =============================================
    // TASK CRUD
    // =============================================
    async function loadTasks() {
        try {
            const dateStr = formatDate(selectedDate);
            const res = await fetch(`${API_BASE}/api/study/list/${currentUser.id}?date=${dateStr}`);
            const data = await res.json();
            tasks = data.tasks || [];
            renderTasks();
        } catch (err) {
            console.error('Failed to load tasks:', err);
            tasks = [];
            renderTasks();
        }
    }

    function renderTasks() {
        taskCount.textContent = tasks.length;

        if (tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="sp-empty-state">
                    <span class="sp-empty-icon">📚</span>
                    <h3>No tasks for this day</h3>
                    <p>Click "Add Task" to plan your study schedule</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = tasks.map(task => `
            <div class="sp-task-card ${task.status === 'completed' ? 'completed' : ''}" data-id="${task.id}">
                <button class="sp-task-check ${task.status === 'completed' ? 'checked' : ''}" 
                        onclick="window.toggleTask(${task.id}, '${task.status}')">
                    ${task.status === 'completed' ? '✓' : ''}
                </button>
                <div class="sp-task-body">
                    <div class="sp-task-title">${escapeHtml(task.title)}</div>
                    <div class="sp-task-meta">
                        ${task.subject ? `<span class="sp-task-subject">${escapeHtml(task.subject)}</span>` : ''}
                        ${task.startTime ? `<span class="sp-task-time">🕐 ${formatTime12(task.startTime)}${task.endTime ? ' – ' + formatTime12(task.endTime) : ''}</span>` : ''}
                        <span class="sp-task-priority ${task.priority}">${task.priority}</span>
                    </div>
                </div>
                <div class="sp-task-actions">
                    <button class="sp-task-action-btn edit-btn" onclick="window.editTask(${task.id})" title="Edit">✏️</button>
                    <button class="sp-task-action-btn" onclick="window.deleteTask(${task.id})" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str || '';
        return div.innerHTML;
    }

    function formatTime12(t) {
        if (!t) return '';
        const [h, m] = t.split(':');
        const hr = parseInt(h);
        const ampm = hr >= 12 ? 'PM' : 'AM';
        const hr12 = hr % 12 || 12;
        return `${hr12}:${m} ${ampm}`;
    }

    // Toggle task status
    window.toggleTask = async function (taskId, currentStatus) {
        const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
        try {
            await fetch(`${API_BASE}/api/study/${taskId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            loadTasks();
            loadStats();
        } catch (err) {
            console.error('Toggle task error:', err);
        }
    };

    // Delete task
    window.deleteTask = async function (taskId) {
        if (!confirm('Delete this task?')) return;
        try {
            await fetch(`${API_BASE}/api/study/${taskId}`, { method: 'DELETE' });
            loadTasks();
            loadStats();
            loadUpcoming();
        } catch (err) {
            console.error('Delete task error:', err);
        }
    };

    // Edit task
    window.editTask = function (taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        editingTaskId = taskId;
        modalTitle.textContent = 'Edit Task';
        editTaskIdField.value = taskId;
        taskTitleField.value = task.title || '';
        taskSubjectField.value = task.subject || '';
        taskPriorityField.value = task.priority || 'medium';
        taskDateField.value = task.date || '';
        taskStartTimeField.value = task.startTime || '';
        taskEndTimeField.value = task.endTime || '';
        taskDescriptionField.value = task.description || '';

        taskModal.classList.add('active');
    };

    // =============================================
    // MODAL
    // =============================================
    function openModal() {
        editingTaskId = null;
        modalTitle.textContent = 'Add New Task';
        editTaskIdField.value = '';
        taskTitleField.value = '';
        taskSubjectField.value = '';
        taskPriorityField.value = 'medium';
        taskDateField.value = formatDate(selectedDate);
        taskStartTimeField.value = '';
        taskEndTimeField.value = '';
        taskDescriptionField.value = '';
        taskModal.classList.add('active');
        taskTitleField.focus();
    }

    function closeModal() {
        taskModal.classList.remove('active');
        editingTaskId = null;
    }

    addTaskBtn.addEventListener('click', openModal);
    modalClose.addEventListener('click', closeModal);
    modalCancelBtn.addEventListener('click', closeModal);

    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) closeModal();
    });

    // Save task (create or update)
    modalSaveBtn.addEventListener('click', async () => {
        const title = taskTitleField.value.trim();
        const date = taskDateField.value;

        if (!title) {
            taskTitleField.style.borderColor = '#F44336';
            taskTitleField.focus();
            return;
        }
        if (!date) {
            taskDateField.style.borderColor = '#F44336';
            taskDateField.focus();
            return;
        }

        // Reset borders
        taskTitleField.style.borderColor = '';
        taskDateField.style.borderColor = '';

        const payload = {
            userId: currentUser.id,
            title,
            subject: taskSubjectField.value.trim(),
            description: taskDescriptionField.value.trim(),
            date,
            startTime: taskStartTimeField.value,
            endTime: taskEndTimeField.value,
            priority: taskPriorityField.value
        };

        try {
            if (editingTaskId) {
                // Get current status to preserve it
                const currentTask = tasks.find(t => t.id === editingTaskId);
                payload.status = currentTask ? currentTask.status : 'pending';

                await fetch(`${API_BASE}/api/study/${editingTaskId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                await fetch(`${API_BASE}/api/study/create`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            closeModal();
            // If the task date matches selected date, reload. Otherwise switch to that date.
            if (date === formatDate(selectedDate)) {
                loadTasks();
            } else {
                selectedDate = new Date(date + 'T00:00:00');
                calendarBaseDate = new Date(selectedDate);
                renderCalendar();
                loadTasks();
            }
            loadStats();
            loadUpcoming();
        } catch (err) {
            console.error('Save task error:', err);
            alert('Failed to save task. Please try again.');
        }
    });

    // =============================================
    // STATS
    // =============================================
    async function loadStats() {
        try {
            const res = await fetch(`${API_BASE}/api/study/stats/${currentUser.id}`);
            const data = await res.json();
            statTotal.textContent = data.totalTasks || 0;
            statCompleted.textContent = data.completedTasks || 0;
            statToday.textContent = data.todayTasks || 0;
            const hours = Math.floor((data.totalMinutes || 0) / 60);
            const mins = (data.totalMinutes || 0) % 60;
            statHours.textContent = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
        } catch (err) {
            console.error('Load stats error:', err);
        }
    }

    // =============================================
    // UPCOMING TASKS
    // =============================================
    async function loadUpcoming() {
        try {
            const res = await fetch(`${API_BASE}/api/study/upcoming/${currentUser.id}`);
            const data = await res.json();
            const upcoming = data.tasks || [];

            if (upcoming.length === 0) {
                upcomingList.innerHTML = '<p style="font-size:0.8rem; color:var(--sp-text-secondary);">No upcoming tasks this week 🎉</p>';
                return;
            }

            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            upcomingList.innerHTML = upcoming.slice(0, 5).map(task => {
                const d = new Date(task.date + 'T00:00:00');
                return `
                    <div class="sp-upcoming-item">
                        <div class="sp-upcoming-date">
                            <span>${d.getDate()}</span>
                            ${dayNames[d.getDay()]}
                        </div>
                        <div class="sp-upcoming-info">
                            <div class="sp-upcoming-title">${escapeHtml(task.title)}</div>
                            <div class="sp-upcoming-time">${task.startTime ? formatTime12(task.startTime) : 'No time set'} ${task.subject ? '• ' + escapeHtml(task.subject) : ''}</div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (err) {
            console.error('Load upcoming error:', err);
            upcomingList.innerHTML = '<p style="font-size:0.8rem; color:var(--sp-text-secondary);">Failed to load</p>';
        }
    }

    // =============================================
    // POMODORO TIMER
    // =============================================
    function updateTimerDisplay() {
        const mins = String(pomodoroMinutes).padStart(2, '0');
        const secs = String(pomodoroSeconds).padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }

    function startTimer() {
        if (pomodoroRunning) {
            // Pause
            clearInterval(pomodoroInterval);
            pomodoroRunning = false;
            timerStartBtn.innerHTML = '▶ Resume';
            timerStartBtn.classList.remove('pause');
            timerCircle.classList.remove('running');
            return;
        }

        // Start
        pomodoroRunning = true;
        timerStartBtn.innerHTML = '⏸ Pause';
        timerStartBtn.classList.add('pause');
        timerCircle.classList.add('running');
        if (isBreak) timerCircle.classList.add('break-mode');

        pomodoroInterval = setInterval(() => {
            if (pomodoroSeconds === 0) {
                if (pomodoroMinutes === 0) {
                    // Timer done
                    clearInterval(pomodoroInterval);
                    pomodoroRunning = false;
                    timerCircle.classList.remove('running');
                    timerStartBtn.innerHTML = '▶ Start';
                    timerStartBtn.classList.remove('pause');

                    if (!isBreak) {
                        // Focus session completed
                        sessionsDone++;
                        sessionCount.textContent = sessionsDone;

                        // Log the session to backend
                        logStudySession(getSelectedPreset());

                        // Switch to break
                        isBreak = true;
                        pomodoroMinutes = 5;
                        pomodoroSeconds = 0;
                        timerLabel.textContent = 'Break';
                        timerCircle.classList.add('break-mode');
                        updateTimerDisplay();
                        playNotification('Focus session complete! Take a 5-minute break. 🎉');
                    } else {
                        // Break complete
                        isBreak = false;
                        pomodoroMinutes = getSelectedPreset();
                        pomodoroSeconds = 0;
                        timerLabel.textContent = 'Focus';
                        timerCircle.classList.remove('break-mode');
                        updateTimerDisplay();
                        playNotification('Break over! Ready to focus again? 💪');
                    }
                    return;
                }
                pomodoroMinutes--;
                pomodoroSeconds = 59;
            } else {
                pomodoroSeconds--;
            }
            updateTimerDisplay();
        }, 1000);
    }

    function resetTimer() {
        clearInterval(pomodoroInterval);
        pomodoroRunning = false;
        isBreak = false;
        pomodoroMinutes = getSelectedPreset();
        pomodoroSeconds = 0;
        timerStartBtn.innerHTML = '▶ Start';
        timerStartBtn.classList.remove('pause');
        timerCircle.classList.remove('running', 'break-mode');
        timerLabel.textContent = 'Focus';
        updateTimerDisplay();
    }

    function getSelectedPreset() {
        const active = document.querySelector('.sp-preset-btn.active');
        return active ? parseInt(active.dataset.minutes) : 25;
    }

    async function logStudySession(minutes) {
        try {
            await fetch(`${API_BASE}/api/study/session/log`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, duration: minutes })
            });
            loadStats();
        } catch (err) {
            console.error('Log session error:', err);
        }
    }

    function playNotification(message) {
        // Browser notification
        if (Notification.permission === 'granted') {
            new Notification('WelloraAI — Study Planner', { body: message, icon: '🍅' });
        }

        // Audio beep
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 800;
            gain.gain.value = 0.3;
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
            setTimeout(() => {
                const osc2 = ctx.createOscillator();
                const gain2 = ctx.createGain();
                osc2.connect(gain2);
                gain2.connect(ctx.destination);
                osc2.frequency.value = 1000;
                gain2.gain.value = 0.3;
                osc2.start();
                osc2.stop(ctx.currentTime + 0.3);
            }, 350);
        } catch (e) { /* audio not available */ }
    }

    timerStartBtn.addEventListener('click', startTimer);
    timerResetBtn.addEventListener('click', resetTimer);

    // Preset buttons
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (pomodoroRunning) return; // Don't change during run
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            pomodoroMinutes = parseInt(btn.dataset.minutes);
            pomodoroSeconds = 0;
            isBreak = false;
            timerLabel.textContent = 'Focus';
            timerCircle.classList.remove('break-mode');
            updateTimerDisplay();
        });
    });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // =============================================
    // KEYBOARD SHORTCUTS
    // =============================================
    document.addEventListener('keydown', (e) => {
        // Escape to close modal
        if (e.key === 'Escape') closeModal();
        // Ctrl+N to add task
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            openModal();
        }
    });

    // =============================================
    // INIT
    // =============================================
    renderCalendar();
    loadTasks();
    loadStats();
    loadUpcoming();
    updateTimerDisplay();

    console.log('📅 WelloraAI — Study Planner Loaded');
});

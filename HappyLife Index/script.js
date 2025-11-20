let entries = [];
let charts = {};
let currentView = 'dashboard';

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

let emotionTracker = null;

function initEmotionTracker() {
    emotionTracker = new EmotionTracker(window.entries || []);
    emotionTracker.renderMoodSelector('moodSelectorContainer');
    window.emotionTracker = emotionTracker;
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

function updateRangeBackground(slider) {
    const val = slider.value;
    const min = slider.min || 0;
    const max = slider.max || 100;
    const percentage = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--range-progress', `${percentage}%`);
}

window.exportData = function(type) {
    if (entries.length === 0) {
        window.showNotification('❌ No data to export!', 'error');
        return;
    }
    
    const username = document.querySelector('.user-info span')?.textContent.replace('Welcome, ', '').replace('!', '') || 'User';
    const exportSystem = new ExportSystem(entries, username);
    
    switch(type) {
        case 'csv':
            exportSystem.exportToCSV();
            break;
        case 'json':
            exportSystem.exportToJSON();
            break;
        case 'pdf':
            exportSystem.exportToPDF();
            break;
        case 'share':
            exportSystem.generateShareableSummary();
            break;
        default:
            window.showNotification('❌ Invalid export type', 'error');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    // Create floating navigation panel
    const navPanel = document.createElement('div');
    navPanel.className = 'nav-panel';
    navPanel.innerHTML = `
        <button class="nav-btn active" data-view="dashboard">
            <i class="fa-solid fa-chart-line"></i>
            <span>Dashboard</span>
        </button>
        <button class="nav-btn" data-view="entry">
            <i class="fa-solid fa-plus"></i>
            <span>New Entry</span>
        </button>
        <button class="nav-btn" data-view="insights">
            <i class="fa-solid fa-brain"></i>
            <span>Insights</span>
        </button>
        <button class="nav-btn" data-view="goals">
            <i class="fa-solid fa-bullseye"></i>
            <span>Goals</span>
        </button>
        <button class="nav-btn" data-view="achievements">
            <i class="fa-solid fa-trophy"></i>
            <span>Achievements</span>
        </button>
        <div class="nav-divider"></div>
        <button class="theme-toggle-btn" onclick="toggleTheme()">
            <i class="fa-solid fa-sun"></i>
            <i class="fa-solid fa-moon"></i>
        </button>
    `;
    document.body.appendChild(navPanel);

    // Show/hide floating nav on scroll
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const staticNav = document.querySelector('.nav');
        const staticNavBottom = staticNav ? staticNav.offsetTop + staticNav.offsetHeight : 0;
        
        if (scrollTop > staticNavBottom) {
            navPanel.classList.add('visible');
        } else {
            navPanel.classList.remove('visible');
        }
    });

    const midBody1 = document.querySelector('.midBody1');
    const midBody2 = document.querySelector('.midBody2');
    const midBody3 = document.querySelector('.midBody3');
    const midBody4 = document.querySelector('.midBody4');
    const midBody5 = document.querySelector('.midBody5');
    const btnSave = document.querySelector('.btnSave');
    const dateInput = document.getElementById('entryDate');

    // Set default date to today
    dateInput.valueAsDate = new Date();
    
    // Set max date to today (prevent future dates)
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.max = `${yyyy}-${mm}-${dd}`;

    // Validate date selection
    dateInput.addEventListener('change', function() {
        const selectedDate = new Date(this.value);
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        selectedDate.setHours(0, 0, 0, 0);
        
        if (selectedDate > todayDate) {
            window.showNotification('❌ Cannot select future dates!', 'error');
            this.valueAsDate = new Date();
        }
    });

    // Floating navigation button clicks
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            currentView = view;
            
            if (view === 'dashboard') show(midBody1);
            else if (view === 'entry') show(midBody2);
            else if (view === 'insights') show(midBody3);
            else if (view === 'goals') show(midBody4);
            else if (view === 'achievements') show(midBody5);
        });
    });

    // Static navigation button clicks
   // Static navigation button clicks
document.querySelectorAll('.btnSection input').forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const views = ['dashboard', 'entry', 'insights', 'goals', 'achievements', 'friends', 'chat'];
        const view = views[index];
        
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`)?.classList.add('active');
        
        const midBodyFriends = document.querySelector('.midBody-friends');
        const midBody6 = document.querySelector('.midBody6');
        
        if (view === 'dashboard') show(midBody1);
        else if (view === 'entry') show(midBody2);
        else if (view === 'insights') show(midBody3);
        else if (view === 'goals') show(midBody4);
        else if (view === 'achievements') show(midBody5);
        else if (view === 'friends') show(midBodyFriends);
        else if (view === 'chat') show(midBody6);
    });
});

    loadEntries();

    // ✅ FIXED: Removed duplicate function - only ONE show() function now
   function show(target) {
    // Get all sections
    const midBodyFriends = document.querySelector('.midBody-friends');
    const midBody6 = document.querySelector('.midBody6');
    
    // Hide ALL sections
    midBody1.style.display = 'none';
    midBody2.style.display = 'none';
    midBody3.style.display = 'none';
    if (midBody4) midBody4.style.display = 'none';
    if (midBody5) midBody5.style.display = 'none';
    if (midBodyFriends) midBodyFriends.style.display = 'none';
    if (midBody6) midBody6.style.display = 'none';

    // Show target section
    if (target === midBody1) {
        target.style.display = 'flex';
        updateDashboard();
    } else if (target === midBody2) {
        target.style.display = 'flex';
        updateEntryFormButton();
        if (!emotionTracker || !emotionTracker.selectedMood) {
            initEmotionTracker();
        }
    } else if (target === midBody3) {
        target.style.display = 'block';
        updateInsights();
    } else if (target === midBody4) {
        target.style.display = 'block';
        updateGoals();
    } else if (target === midBody5) {
        target.style.display = 'block';
        updateAchievements();
    } else if (target === midBodyFriends || target.classList?.contains('midBody-friends')) {
        if (!target) target = midBodyFriends;
        target.style.display = 'block';
        if (window.friendsSystem) {
            window.friendsSystem.loadFriends().then(() => {
                window.friendsSystem.renderFriendsList();
            });
        }
    } else if (target === midBody6 || target.classList?.contains('midBody6')) {
        if (!target) target = midBody6;
        target.style.display = 'block';
        if (window.chatSystem) {
            window.chatSystem.renderChatList();
        }
    }
}
    show(midBody1);

    // Handle "Add Entry" button clicks
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btnEntry') || e.target.closest('.btnEntry')) {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelector('[data-view="entry"]').classList.add('active');
            show(midBody2);
        }
    });

    const ranges = document.querySelectorAll('.rangeSlider');
    const timeBasedSliders = ['sleep', 'work', 'screen', 'social'];
    
    function calculateTimeUsage() {
        let totalUsed = 0;
        timeBasedSliders.forEach(label => {
            const slider = document.querySelector(`[data-label="${label}"]`);
            if (slider) {
                totalUsed += parseFloat(slider.value);
            }
        });
        return {
            used: totalUsed,
            remaining: Math.max(0, 24 - totalUsed)
        };
    }
    
    function updateTimeIndicator(timeUsage) {
        let indicator = document.querySelector('.time-usage-indicator');
        
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'time-usage-indicator';
            const firstCard = document.querySelector('.entry-input-card');
            if (firstCard) {
                firstCard.parentNode.insertBefore(indicator, firstCard);
            }
        }
        
        const percentage = (timeUsage.used / 24) * 100;
        const isOverLimit = timeUsage.used > 24;
        const statusClass = isOverLimit ? 'over-limit' : percentage > 90 ? 'warning' : 'normal';
        
        indicator.innerHTML = `
            <div class="time-usage-content ${statusClass}">
                <div class="time-usage-header">
                    <span class="time-icon">⏰</span>
                    <span class="time-label">Daily Time Budget</span>
                </div>
                <div class="time-usage-bar">
                    <div class="time-usage-fill" style="width: ${Math.min(percentage, 100)}%"></div>
                </div>
                <div class="time-usage-stats">
                    <span class="time-used">${timeUsage.used.toFixed(1)}h used</span>
                    <span class="time-remaining">${timeUsage.remaining.toFixed(1)}h remaining</span>
                </div>
                ${isOverLimit ? '<div class="time-warning">⚠️ Time exceeds 24 hours!</div>' : ''}
            </div>
        `;
    }
    
    function updateSliderDisplay(slider) {
        const valueSpan = slider.previousElementSibling?.querySelector('.sleepVal');
        if (!valueSpan) return;
        
        const value = parseFloat(slider.value);
        const label = slider.dataset.label;
        
        if (label === 'stress' || label === 'happiness') {
            valueSpan.textContent = `${value}/10`;
        } else if (label === 'exercise') {
            valueSpan.textContent = `${value} min`;
        } else {
            valueSpan.textContent = `${value} h`;
        }
        
        updateRangeBackground(slider);
    }
    
    function initializeSliders() {
        ranges.forEach((slider) => {
            updateSliderDisplay(slider);
            
            slider.addEventListener('input', (e) => {
                updateSliderDisplay(e.target);
                
                const label = e.target.dataset.label;
                if (timeBasedSliders.includes(label)) {
                    const timeUsage = calculateTimeUsage();
                    updateTimeIndicator(timeUsage);
                }
            });
        });
        
        const timeUsage = calculateTimeUsage();
        updateTimeIndicator(timeUsage);
    }
    
    initializeSliders();

    window.showNotification = function(message, type = 'success') {
        const existing = document.querySelector('.custom-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `custom-notification ${type}`;
        
        const icon = type === 'success' ? '✔' : type === 'error' ? '✕' : 'ℹ';
        
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${icon}</span>
                <span class="notification-message">${message}</span>
            </div>
            <div class="notification-progress"></div>
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    };

    window.showLoading = function(show = true) {
        let overlay = document.querySelector('.loading-overlay');
        
        if (show) {
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.className = 'loading-overlay';
                overlay.innerHTML = `
                    <div class="loading-spinner">
                        <div class="spinner"></div>
                        <p>Processing...</p>
                    </div>
                `;
                document.body.appendChild(overlay);
            }
            setTimeout(() => overlay.classList.add('show'), 10);
        } else {
            if (overlay) {
                overlay.classList.remove('show');
                setTimeout(() => overlay.remove(), 300);
            }
        }
    };

    btnSave.addEventListener('click', async () => {

        
        const entryDate = dateInput.value;
        
        if (!entryDate) {
            window.showNotification('❌ Please select a date!', 'error');
            return;
        }

        // Validate mood selection
        if (!emotionTracker || !emotionTracker.selectedMood) {
            window.showNotification('❌ Please select how you\'re feeling!', 'error');
            return;
        }

        // Get mood data
        const moodData = emotionTracker.getSaveData();

        const entry = {
            date: entryDate,
            sleep: parseInt(document.querySelector('[data-label="sleep"]').value),
            exercise: parseInt(document.querySelector('[data-label="exercise"]').value),
            work: parseInt(document.querySelector('[data-label="work"]').value),
            screen: parseInt(document.querySelector('[data-label="screen"]').value),
            social: parseInt(document.querySelector('[data-label="social"]').value),
            stress: moodData.stress_level,
            happiness: moodData.happiness_level,
            notes: document.getElementById('entryNotes')?.value || '',
            // New mood fields
            mood_emoji: moodData.mood_emoji,
            mood_score: moodData.mood_score,
            mood_factors: moodData.mood_factors,
            mood_change_detected: moodData.mood_change_detected
        };

        const formData = new FormData();
        Object.keys(entry).forEach(key => formData.append(key, entry[key]));

        const editId = btnSave.dataset.editId;
        if (editId) formData.append('entry_id', editId);

        window.showLoading(true);
        btnSave.disabled = true;

        try {
            const url = editId ? 'update_entry.php' : 'save_entry.php';
            const response = await fetch(url, { method: 'POST', body: formData });
            const result = await response.json();
            
            window.showLoading(false);
            btnSave.disabled = false;
            
            if (result.success) {
                window.showNotification(result.message || '🎉 Entry saved!', 'success');
                delete btnSave.dataset.editId;
                btnSave.value = '💾 Save Entry';
                
                setTimeout(() => {
                    loadEntries();
                    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                    document.querySelector('[data-view="dashboard"]').classList.add('active');
                    show(midBody1);
                }, 1000);
                
                resetForm();
            } else {
                if (result.duplicate) {
                    const existingEntry = entries.find(e => e.date === entryDate);
                    if (existingEntry) {
                        showDuplicateEntryDialog(existingEntry, entry);
                    }
                } else {
                    window.showNotification('❌ ' + result.message, 'error');
                }
            }
        } catch (error) {
            window.showLoading(false);
            btnSave.disabled = false;
            window.showNotification('❌ ' + error.message, 'error');
        }
    });

    function showDuplicateEntryDialog(existingEntry, newEntry) {
        const dialog = document.createElement('div');
        dialog.className = 'loading-overlay show';
        dialog.innerHTML = `
            <div class="loading-spinner" style="max-width: 500px;">
                <div style="font-size: 60px; margin-bottom: 20px;">📅</div>
                <h2 style="color: #d946ef; margin-bottom: 15px;">Entry Already Exists</h2>
                <p style="color: #666; margin-bottom: 25px;">
                    You've already logged data for <strong>${existingEntry.date}</strong>. 
                    Would you like to edit it instead?
                </p>
                <div style="background: rgba(217, 70, 239, 0.1); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                    <div style="font-size: 0.9em; color: #666;">Current Entry:</div>
                    <div style="color: #333; font-weight: 600; margin-top: 5px;">
                        😴 ${existingEntry.sleep}h | 🏋️ ${existingEntry.exercise}min | 😊 ${existingEntry.happiness}/10
                    </div>
                </div>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="cancelDuplicate" style="padding: 12px 30px; background: #e5e7eb; color: #333; border: none; border-radius: 10px; cursor: pointer; font-weight: 600;">Cancel</button>
                    <button id="editExisting" style="padding: 12px 30px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600;">✏️ Edit Entry</button>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
        
        document.getElementById('cancelDuplicate').onclick = () => dialog.remove();
        document.getElementById('editExisting').onclick = () => {
            dialog.remove();
            const index = entries.findIndex(e => e.id === existingEntry.id);
            editEntry(existingEntry.id, entries.length - 1 - index);
        };
    }

    function resetForm() {
        dateInput.valueAsDate = new Date();
        document.querySelector('[data-label="sleep"]').value = 8;
        document.querySelector('[data-label="exercise"]').value = 30;
        document.querySelector('[data-label="work"]').value = 8;
        document.querySelector('[data-label="screen"]').value = 4;
        document.querySelector('[data-label="social"]').value = 2;
        
        const notesField = document.getElementById('entryNotes');
        if (notesField) notesField.value = '';
        
        ranges.forEach(slider => updateSliderDisplay(slider));
        updateTimeIndicator(calculateTimeUsage());

        if (emotionTracker) {
            emotionTracker.selectedMood = null;
            emotionTracker.selectedFactors = [];
            emotionTracker.moodScore = 0;
            emotionTracker.renderMoodSelector('moodSelectorContainer');
            
            // Hide questions and recommendations
            const questionsDiv = document.getElementById('contextualQuestionsContainer');
            const recsDiv = document.getElementById('recommendationsContainer');
            if (questionsDiv) questionsDiv.style.display = 'none';
            if (recsDiv) recsDiv.style.display = 'none';
        }
    }

    async function loadEntries() {
        try {
            const response = await fetch('get_entries.php');
            const result = await response.json();
            
            if (result.success) {
                entries = result.entries;
                window.entries = entries;
                window.currentStreak = result.streak || 0;
                
                // Reinitialize emotion tracker with new data
                if (emotionTracker) {
                    emotionTracker.entries = entries;
                }
                
                updateDashboard();
            }
        } catch (error) {
            console.error('Error loading entries:', error);
        }
    }

    function updateEntryFormButton() {
        const entryCount = entries.length + 1;
        const ordinal = getOrdinal(entryCount);
        
        const titleElement = midBody2.querySelector('h2');
        if (titleElement) {
            titleElement.innerHTML = `<i class="fa-regular fa-calendar"></i> Daily Entry #${entryCount} (Your ${ordinal} Entry)`;
        }
    }

    function getOrdinal(n) {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }

    function updateDashboard() {
        if (entries.length === 0) {
            midBody1.innerHTML = `
                <div class="empty-state">
                    <div class="smile"><i class="fa-regular fa-face-smile"></i></div>
                    <p class="No">No Data Yet</p>
                    <p class="extra">Start tracking your lifestyle to see insights</p>
                    <button class="btnEntry">Add Your First Entry</button>
                </div>
            `;
        } else {
            const avgHappiness = (entries.reduce((a, b) => a + parseInt(b.happiness), 0) / entries.length).toFixed(1);
            const avgStress = (entries.reduce((a, b) => a + parseInt(b.stress), 0) / entries.length).toFixed(1);
            const avgSleep = (entries.reduce((a, b) => a + parseInt(b.sleep), 0) / entries.length).toFixed(1);
            const totalExercise = entries.reduce((a, b) => a + parseInt(b.exercise), 0);
            
            const streakMessage = window.currentStreak === 0 ? 'Start your streak today!' : 
                window.currentStreak === 1 ? 'Great start!' :
                window.currentStreak < 7 ? 'You\'re on fire! 🔥' :
                window.currentStreak < 30 ? 'Amazing! 🌟' : 'Legendary! 👑';
            
            midBody1.innerHTML = `
                <div class="streak-banner">
                    <div class="streak-icon">🔥</div>
                    <div class="streak-content">
                        <div class="streak-number">${window.currentStreak || 0}</div>
                        <div class="streak-label">Day Streak!</div>
                    </div>
                    <div class="streak-message">${streakMessage}</div>
                </div>
                
                <div class="dashboard-stats">
                    <div class="stat-card">
                        <div class="icon">😊</div>
                        <div class="label">Avg Happiness</div>
                        <div class="value">${avgHappiness}/10</div>
                    </div>
                    <div class="stat-card">
                        <div class="icon">😰</div>
                        <div class="label">Avg Stress</div>
                        <div class="value">${avgStress}/10</div>
                    </div>
                    <div class="stat-card">
                        <div class="icon">😴</div>
                        <div class="label">Avg Sleep</div>
                        <div class="value">${avgSleep}h</div>
                    </div>
                    <div class="stat-card">
                        <div class="icon">🏋️</div>
                        <div class="label">Total Exercise</div>
                        <div class="value">${totalExercise} min</div>
                    </div>
                </div>

                <div class="export-container">
                    <h3><i class="fa-solid fa-download"></i> Export Your Data</h3>
                    <div class="export-buttons">
                        <button class="export-btn" onclick="exportData('csv')">
                            <i class="fa-solid fa-file-csv"></i> Export CSV
                        </button>
                        <button class="export-btn" onclick="exportData('json')">
                            <i class="fa-solid fa-file-code"></i> Export JSON
                        </button>
                        <button class="export-btn" onclick="exportData('pdf')">
                            <i class="fa-solid fa-file-pdf"></i> Export PDF
                        </button>
                        <button class="export-btn" onclick="exportData('share')">
                            <i class="fa-solid fa-share-nodes"></i> Share Summary
                        </button>
                    </div>
                </div>

                <div id="entriesList"></div>
            `;
            
            const newEntriesList = document.getElementById('entriesList');
            newEntriesList.innerHTML = `<h2>📅 Your Entries (${entries.length} total)</h2>`;
            
            entries.forEach((entry, index) => {
                const hasNotes = entry.notes && entry.notes.trim().length > 0;
                newEntriesList.innerHTML += `
                    <div class="entry-card">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                            <h4>Entry #${entries.length - index} - ${entry.date}</h4>
                            <div class="entry-actions">
                                <button class="btn-edit" onclick="editEntry(${entry.id}, ${index})">
                                    <i class="fa-solid fa-pen-to-square"></i>
                                </button>
                                <button class="btn-delete" onclick="deleteEntry(${entry.id})">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="entry-stats">
                            <div>😴 Sleep: <strong>${entry.sleep}h</strong></div>
                            <div>🏋️ Exercise: <strong>${entry.exercise}min</strong></div>
                            <div>💼 Work: <strong>${entry.work}h</strong></div>
                            <div>📱 Screen: <strong>${entry.screen}h</strong></div>
                            <div>👥 Social: <strong>${entry.social}h</strong></div>
                            <div>😰 Stress: <strong>${entry.stress}/10</strong></div>
                            <div>😊 Happiness: <strong>${entry.happiness}/10</strong></div>
                        </div>
                        ${hasNotes ? `
                            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border-color);">
                                <div style="display: flex; align-items: start; gap: 10px;">
                                    <i class="fa-solid fa-pen" style="color: #d946ef; margin-top: 2px;"></i>
                                    <div style="flex: 1;">
                                        <strong style="color: var(--text-primary);">Notes:</strong>
                                        <p style="color: var(--text-secondary); margin-top: 5px; line-height: 1.6; white-space: pre-wrap;">${entry.notes}</p>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `;
            });
        }
    }

    function updateGoals() {
        const goalsContent = document.getElementById('goalsContent');
        const goalsGrid = document.getElementById('goalsGrid');
        
        if (entries.length < 3) {
            goalsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px;">
                    <div style="font-size: 80px;">🎯</div>
                    <h3>Not Enough Data</h3>
                    <p style="color: var(--text-secondary);">Add at least 3 entries</p>
                </div>
            `;
            return;
        }

        const goalsSystem = new GoalsSystem(entries);
        const goals = goalsSystem.calculateGoalProgress();
        
        goalsGrid.innerHTML = goals.map(goal => `
            <div class="goal-card">
                <div class="goal-header">
                    <div class="goal-title">
                        <span class="goal-icon">${goal.icon}</span>
                        <span>${goal.title}</span>
                    </div>
                    <span class="goal-status ${goal.status}">${goal.status === 'completed' ? '✅' : goal.status === 'on-track' ? '✨' : '⚠️'}</span>
                </div>
                <div class="goal-progress-container">
                    <div class="goal-progress-label">
                        <span>Progress</span>
                        <span><strong>${goal.current}</strong> / ${goal.target}</span>
                    </div>
                    <div class="goal-progress-bar-container">
                        <div class="goal-progress-bar ${goal.status === 'completed' ? 'completed' : ''}" style="width: ${goal.percentage}%"></div>
                    </div>
                </div>
                <div class="goal-details">
                    <p>${goal.description}</p>
                    <p style="margin-top: 8px;"><strong>${goal.suggestion}</strong></p>
                </div>
            </div>
        `).join('');
    }

    function updateAchievements() {
        const achievementsContent = document.getElementById('achievementsContent');
        const achievementsGrid = document.getElementById('achievementsGrid');
        
        if (entries.length < 1) {
            achievementsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px;">
                    <div style="font-size: 80px;">🏆</div>
                    <h3>Start Your Journey</h3>
                    <p>Add entries to unlock achievements</p>
                </div>
            `;
            return;
        }

        const achievementsSystem = new AchievementsSystem(entries);
        const achievements = achievementsSystem.checkAchievements();
        
        achievementsGrid.innerHTML = achievements.map(ach => `
            <div class="achievement-badge ${ach.unlocked ? 'unlocked' : 'locked'}">
                ${ach.unlocked ? '<div class="achievement-unlock-label">UNLOCKED</div>' : '<div class="achievement-locked-label">LOCKED</div>'}
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-title">${ach.title}</div>
                <div class="achievement-description">${ach.description}</div>
                <div class="achievement-progress">
                    <div class="achievement-progress-bar" style="width: ${ach.percentage}%"></div>
                </div>
                <div style="font-size: 0.85em; margin-top: 8px; color: var(--text-secondary);">${ach.progress} / ${ach.target}</div>
            </div>
        `).join('');
    }

    function updateInsights() {
        const content = document.getElementById('insightsContent');
        
        if (entries.length < 3) {
            content.innerHTML = `
                <div class="no-data">
                    <i class="fa-solid fa-brain"></i>
                    <h2>Not Enough Data</h2>
                    <p>Add at least 3 entries (${entries.length}/3) to unlock AI-powered insights</p>
                </div>
            `;
            return;
        }

        window.tableauIntegration = new TableauIntegration(entries);
        const analytics = new AnalyticsEngine(entries);
        const insights = analytics.getPersonalizedInsights();
        
        content.innerHTML = `
            <h2 style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                <i class="fa-solid fa-brain" style="color: #d946ef;"></i>
                Your Insights & Analytics
            </h2>

            <div style="background: linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(236, 72, 153, 0.1)); padding: 30px; border-radius: 20px; border: 2px solid rgba(168, 85, 247, 0.3); margin-bottom: 30px;">
                <div style="display: flex; align-items: start; gap: 20px; margin-bottom: 20px;">
                    <div style="font-size: 60px;">🧠</div>
                    <div style="flex: 1;">
                        <h3 style="color: var(--text-primary); font-size: 1.8em; margin-bottom: 10px;">Smart Pattern Analysis</h3>
                        <p style="color: var(--text-secondary); font-size: 1.05em; line-height: 1.7; margin-bottom: 20px;">
                            Get personalized insights about your lifestyle patterns based on your ${entries.length} days of data.
                        </p>
                        <button id="smartInsightsButton" onclick="generateSmartInsights()" 
                            style="background: linear-gradient(135deg, #a855f7, #ec4899); color: white; border: none; padding: 15px 30px; border-radius: 12px; font-size: 1.1em; font-weight: 700; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(168, 85, 247, 0.3);">
                            <i class="fa-solid fa-sparkles"></i> Generate Smart Insights
                        </button>
                    </div>
                </div>
                <div id="smartInsightsResults" style="margin-top: 20px;"></div>
            </div>

            <h3 style="color: var(--text-primary); margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                <i class="fa-solid fa-lightbulb" style="color: #f59e0b;"></i>
                Quick Insights
            </h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 15px; margin-bottom: 30px;">
                ${insights.map(i => `
                    <div style="background: var(--bg-card-hover); padding: 20px; border-radius: 15px; border: 2px solid var(--border-color); transition: all 0.3s;" 
                         onmouseover="this.style.transform='translateY(-5px)'; this.style.boxShadow='0 8px 25px rgba(217, 70, 239, 0.2)';" 
                         onmouseout="this.style.transform=''; this.style.boxShadow='';">
                        <div style="display: flex; gap: 15px; align-items: start;">
                            <div style="font-size: 2.5em; flex-shrink: 0;">${i.icon}</div>
                            <div>
                                <h4 style="color: var(--text-primary); margin-bottom: 8px; font-size: 1.1em;">${i.title}</h4>
                                <p style="color: var(--text-secondary); line-height: 1.6;">${i.message}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <h3 style="color: var(--text-primary); margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                <i class="fa-solid fa-chart-line" style="color: #3b82f6;"></i>
                Professional Visualizations with Tableau
            </h3>
            ${window.tableauIntegration.createEmbedSection()}
            ${window.tableauIntegration.getVisualizationIdeas()}
            
            <h3 style="color: var(--text-primary); margin: 30px 0 15px; display: flex; align-items: center; gap: 10px;">
                <i class="fa-solid fa-chart-area" style="color: #10b981;"></i>
                Interactive Charts
            </h3>
            <div class="charts-container">
                <div class="chart-wrapper">
                    <h3 style="margin-bottom: 20px;">📈 Happiness Trend (Last 30 Days)</h3>
                    <canvas id="happinessChart"></canvas>
                </div>
                <div class="chart-wrapper">
                    <h3 style="margin-bottom: 20px;">😰 Stress vs 😊 Happiness</h3>
                    <canvas id="stressHappinessChart"></canvas>
                </div>
            </div>
        `;

        if (charts.happinessChart) charts.happinessChart.destroy();
        if (charts.stressHappinessChart) charts.stressHappinessChart.destroy();

        const last30 = entries.slice(0, Math.min(30, entries.length));
        charts.happinessChart = new Chart(document.getElementById('happinessChart'), {
            type: 'line',
            data: {
                labels: last30.map(e => e.date).reverse(),
                datasets: [{
                    label: 'Happiness',
                    data: last30.map(e => e.happiness).reverse(),
                    borderColor: '#ec4899',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3
                }]
            },
            options: { 
                responsive: true, 
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                            font: { size: 14, weight: 'bold' }
                        }
                    }
                },
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        max: 10,
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary')
                        }
                    },
                    x: {
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                            maxRotation: 45,
                            minRotation: 45
                        }
                    }
                }
            }
        });

        const last14 = entries.slice(0, Math.min(14, entries.length));
        charts.stressHappinessChart = new Chart(document.getElementById('stressHappinessChart'), {
            type: 'bar',
            data: {
                labels: last14.map(e => e.date).reverse(),
                datasets: [
                    {
                        label: 'Happiness',
                        data: last14.map(e => e.happiness).reverse(),
                        backgroundColor: 'rgba(16, 185, 129, 0.6)',
                        borderColor: '#10b981',
                        borderWidth: 2
                    },
                    {
                        label: 'Stress',
                        data: last14.map(e => e.stress).reverse(),
                        backgroundColor: 'rgba(239, 68, 68, 0.6)',
                        borderColor: '#ef4444',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: { beginAtZero: true, max: 10 },
                    x: {
                        ticks: {
                            maxRotation: 45,
                            minRotation: 45
                        }
                    }
                }
            }
        });
    }

    window.show = show;
    window.updateDashboard = updateDashboard;
    window.updateInsights = updateInsights;
    window.updateGoals = updateGoals;
    window.updateAchievements = updateAchievements;
    window.loadEntries = loadEntries;
});



window.deleteEntry = async function(entryId) {
    const confirmDialog = document.createElement('div');
    confirmDialog.className = 'loading-overlay show';
    confirmDialog.innerHTML = `
        <div class="loading-spinner" style="max-width: 400px;">
            <div style="font-size: 60px; margin-bottom: 20px;">⚠️</div>
            <h2 style="color: #ef4444; margin-bottom: 15px;">Delete Entry?</h2>
            <p style="color: #666; margin-bottom: 25px;">Are you sure you want to delete this entry? This action cannot be undone.</p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button id="cancelDelete" style="padding: 12px 30px; background: #e5e7eb; color: #333; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">Cancel</button>
                <button id="confirmDelete" style="padding: 12px 30px; background: linear-gradient(135deg, #ef4444, #dc2626); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">🗑️ Delete</button>
            </div>
        </div>
    `;
    document.body.appendChild(confirmDialog);
    
    document.getElementById('cancelDelete').addEventListener('click', () => {
        confirmDialog.remove();
        window.showNotification('❌ Deletion cancelled', 'warning');
    });
    
    document.getElementById('confirmDelete').addEventListener('click', async () => {
        confirmDialog.remove();
        
        const loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay show';
        loadingOverlay.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Deleting entry...</p>
            </div>
        `;
        document.body.appendChild(loadingOverlay);
        
        try {
            const formData = new FormData();
            formData.append('entry_id', entryId);
            
            const response = await fetch('delete_entry.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            loadingOverlay.remove();
            
            if (result.success) {
                window.showNotification(result.message || '🗑️ Entry deleted successfully!', 'success');
                await window.loadEntries();
                
                const midBody1 = document.querySelector('.midBody1');
                if (midBody1.style.display !== 'none') {
                    window.updateDashboard();
                }
            } else {
                window.showNotification('❌ ' + result.message, 'error');
            }
        } catch (error) {
            loadingOverlay.remove();
            window.showNotification('❌ Network error: ' + error.message, 'error');
        }
    });
};

function getOrdinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}// ✅ FIXED: Universal modal close button creator with auto-injection
window.createModal = function(content, options = {}) {
    const modal = document.createElement('div');
    modal.className = 'loading-overlay show';
    
    const maxWidth = options.maxWidth || '500px';
    const maxHeight = options.maxHeight || '90vh';
    
    modal.innerHTML = `
        <div class="loading-spinner" style="max-width: ${maxWidth}; max-height: ${maxHeight}; overflow-y: auto; position: relative;">
            <button class="modal-close-btn" onclick="this.closest('.loading-overlay').remove()">
                <i class="fa-solid fa-xmark"></i>
            </button>
            ${content}
        </div>
    `;
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    // Close on ESC key
    const escHandler = (e) => {
        if (e.key === 'Escape') {
            modal.remove();
            document.removeEventListener('keydown', escHandler);
        }
    };
    document.addEventListener('keydown', escHandler);
    
    document.body.appendChild(modal);
    return modal;
};

// ✅ AUTO-INJECT close buttons to existing modals
const modalObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
            if (node.classList && node.classList.contains('loading-overlay')) {
                const spinner = node.querySelector('.loading-spinner');
                if (spinner && !spinner.querySelector('.modal-close-btn')) {
                    const closeBtn = document.createElement('button');
                    closeBtn.className = 'modal-close-btn';
                    closeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
                    closeBtn.onclick = () => node.remove();
                    spinner.insertBefore(closeBtn, spinner.firstChild);
                }
            }
        });
    });
});

modalObserver.observe(document.body, { childList: true, subtree: true });



window.editEntry = function(entryId, index) {
    const entry = entries[entries.length - 1 - index];
    
    if (!entry) {
        window.showNotification('❌ Entry not found', 'error');
        return;
    }
    
    // ... fills form with entry data ...
    // ... changes button to "Update Entry" ...
};
window.deleteEntry = async function(entryId) {
    // Shows confirmation dialog
    // Deletes from database via delete_entry.php
    // Reloads the dashboard
};
// ============================================
// EDIT AND DELETE FUNCTIONS
// ============================================

window.editEntry = function(entryId, index) {
    console.log('Edit clicked:', entryId, index); // Debug
    
    const entry = entries[entries.length - 1 - index];
    
    if (!entry) {
        window.showNotification('❌ Entry not found', 'error');
        console.error('Entry not found:', entryId, index);
        return;
    }
    
    console.log('Editing entry:', entry); // Debug
    
    // Fill form with entry data
    document.getElementById('entryDate').value = entry.date;
    document.querySelector('[data-label="sleep"]').value = entry.sleep;
    document.querySelector('[data-label="exercise"]').value = entry.exercise;
    document.querySelector('[data-label="work"]').value = entry.work;
    document.querySelector('[data-label="screen"]').value = entry.screen;
    document.querySelector('[data-label="social"]').value = entry.social;
    
    const notesField = document.getElementById('entryNotes');
    if (notesField) {
        notesField.value = entry.notes || '';
    }
    
    // Update slider displays
    document.querySelectorAll('.rangeSlider').forEach(range => {
        const valueSpan = range.previousElementSibling?.querySelector('.sleepVal');
        if (valueSpan) {
            const value = range.value;
            const label = range.dataset.label;
            
            if (label === 'stress' || label === 'happiness') {
                valueSpan.textContent = `${value}/10`;
            } else if (label === 'exercise') {
                valueSpan.textContent = `${value} min`;
            } else {
                valueSpan.textContent = `${value} h`;
            }
        }
        updateRangeBackground(range);
    });
    
    // Change save button to update mode
    const btnSave = document.querySelector('.btnSave');
    btnSave.dataset.editId = entryId;
    btnSave.value = '✏️ Update Entry';
    
    window.showNotification('📝 Editing entry from ' + entry.date, 'success');
    
    // Switch to entry view
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-view="entry"]')?.classList.add('active');
    
    const midBody2 = document.querySelector('.midBody2');
    if (window.show) {
        window.show(midBody2);
    }
};

window.deleteEntry = async function(entryId) {
    console.log('Delete clicked:', entryId); // Debug
    
    const confirmDialog = document.createElement('div');
    confirmDialog.className = 'loading-overlay show';
    confirmDialog.innerHTML = `
        <div class="loading-spinner" style="max-width: 400px;">
            <div style="font-size: 60px; margin-bottom: 20px;">⚠️</div>
            <h2 style="color: #ef4444; margin-bottom: 15px;">Delete Entry?</h2>
            <p style="color: #666; margin-bottom: 25px;">Are you sure you want to delete this entry? This action cannot be undone.</p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button id="cancelDelete" style="padding: 12px 30px; background: #e5e7eb; color: #333; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">Cancel</button>
                <button id="confirmDelete" style="padding: 12px 30px; background: linear-gradient(135deg, #ef4444, #dc2626); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">🗑️ Delete</button>
            </div>
        </div>
    `;
    document.body.appendChild(confirmDialog);
    
    document.getElementById('cancelDelete').addEventListener('click', () => {
        confirmDialog.remove();
        window.showNotification('❌ Deletion cancelled', 'warning');
    });
    
    document.getElementById('confirmDelete').addEventListener('click', async () => {
        confirmDialog.remove();
        
        const loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay show';
        loadingOverlay.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Deleting entry...</p>
            </div>
        `;
        document.body.appendChild(loadingOverlay);
        
        try {
            const formData = new FormData();
            formData.append('entry_id', entryId);
            
            console.log('Sending delete request for:', entryId); // Debug
            
            const response = await fetch('delete_entry.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            console.log('Delete response:', result); // Debug
            
            loadingOverlay.remove();
            
            if (result.success) {
                window.showNotification(result.message || '🗑️ Entry deleted successfully!', 'success');
                await window.loadEntries();
                
                const midBody1 = document.querySelector('.midBody1');
                if (midBody1.style.display !== 'none') {
                    window.updateDashboard();
                }
            } else {
                window.showNotification('❌ ' + result.message, 'error');
            }
        } catch (error) {
            console.error('Delete error:', error); // Debug
            loadingOverlay.remove();
            window.showNotification('❌ Network error: ' + error.message, 'error');
        }
    });
};
setInterval(() => {
    fetch('get_friends.php').then(r=>r.json()).then(result=>{
        if(result.success && result.pending && result.pending.length>0) {
            const badge = document.querySelector('.friend-request-badge') || document.createElement('span');
            badge.className = 'friend-request-badge';
            badge.textContent = result.pending.length;
            badge.style.cssText = 'position:absolute;top:-8px;right:-8px;background:linear-gradient(135deg,#ef4444,#dc2626);color:white;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(239,68,68,0.4);z-index:10;';
            const friendsBtn = document.querySelector('.btnSection input:nth-child(6)');
            if(friendsBtn && !document.querySelector('.friend-request-badge')) {
                friendsBtn.parentElement.style.position='relative';
                friendsBtn.parentElement.appendChild(badge);
            }
        }
    }).catch(e=>console.error(e));
}, 30000);
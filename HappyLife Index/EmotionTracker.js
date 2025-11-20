/**
 * EmotionTracker.js - Intelligent Mood Tracking System
 * Replaces happiness/stress sliders with emoji-based mood selection
 * Learns patterns and recommends strategies
 */

class EmotionTracker {
    constructor(userEntries) {
        this.entries = userEntries || [];
        this.selectedMood = null;
        this.selectedFactors = [];
        this.moodScore = 0;
        this.recommendations = [];
    }

    // Mood definitions with emojis and scores
    getMoodOptions() {
        return [
            { emoji: '😭', label: 'Terrible', score: 1, color: '#ef4444' },
            { emoji: '😢', label: 'Very Sad', score: 2, color: '#f87171' },
            { emoji: '😟', label: 'Sad', score: 3, color: '#fb923c' },
            { emoji: '😕', label: 'Down', score: 4, color: '#fbbf24' },
            { emoji: '😐', label: 'Neutral', score: 5, color: '#a3a3a3' },
            { emoji: '🙂', label: 'Okay', score: 6, color: '#a3e635' },
            { emoji: '😊', label: 'Good', score: 7, color: '#4ade80' },
            { emoji: '😄', label: 'Happy', score: 8, color: '#22c55e' },
            { emoji: '🤩', label: 'Great', score: 9, color: '#10b981' },
            { emoji: '🥳', label: 'Amazing', score: 10, color: '#059669' }
        ];
    }

    // Analyze last 7 days to detect significant changes
    detectMoodChange() {
        if (this.entries.length < 3) return { changed: false, type: null, amount: 0 };

        // Get last 7 days average (or available entries)
        const recentDays = Math.min(7, this.entries.length);
        const recentEntries = this.entries.slice(0, recentDays);
        
        // Calculate average mood from recent entries
        const avgMood = recentEntries.reduce((sum, entry) => {
            return sum + (entry.mood_score || entry.happiness_level || 7);
        }, 0) / recentEntries.length;

        // Compare current selection with average
        const difference = this.moodScore - avgMood;
        const threshold = 2; // Significant change threshold

        if (Math.abs(difference) >= threshold) {
            return {
                changed: true,
                type: difference > 0 ? 'improved' : 'declined',
                amount: Math.abs(difference).toFixed(1),
                avgMood: avgMood.toFixed(1)
            };
        }

        return { changed: false, type: null, amount: 0 };
    }

    // Get contextual questions based on mood change
    getContextualQuestions(changeInfo) {
        if (!changeInfo.changed) return null;

        const questions = {
            improved: {
                title: `🎉 Your mood improved by ${changeInfo.amount} points!`,
                subtitle: 'What helped you feel better?',
                options: [
                    { id: 'good_sleep', emoji: '😴', label: 'Better sleep quality', points: 1 },
                    { id: 'exercise', emoji: '🏋️', label: 'Exercised or moved more', points: 1 },
                    { id: 'social', emoji: '👥', label: 'Quality time with others', points: 1 },
                    { id: 'achievement', emoji: '🎯', label: 'Accomplished something', points: 1 },
                    { id: 'relaxation', emoji: '🧘', label: 'Took time to relax', points: 1 },
                    { id: 'positive_event', emoji: '🎉', label: 'Something good happened', points: 1 }
                ]
            },
            declined: {
                title: `😟 Your mood dropped by ${changeInfo.amount} points`,
                subtitle: 'What might have caused this?',
                options: [
                    { id: 'poor_sleep', emoji: '😴', label: 'Poor sleep or tired', points: -1 },
                    { id: 'work_stress', emoji: '💼', label: 'Work/study pressure', points: -1 },
                    { id: 'conflict', emoji: '💔', label: 'Argument or conflict', points: -1 },
                    { id: 'health', emoji: '🤒', label: 'Not feeling well', points: -1 },
                    { id: 'worry', emoji: '😰', label: 'Anxiety or worry', points: -1 },
                    { id: 'isolation', emoji: '😞', label: 'Felt lonely or isolated', points: -1 }
                ]
            }
        };

        return questions[changeInfo.type];
    }

    // Get personalized recommendations based on past successes
    getRecommendations() {
        if (this.entries.length < 5) {
            // Default recommendations if not enough data
            return [
                { emoji: '😴', text: 'Get 7-9 hours of quality sleep', tip: 'Sleep is crucial for mood!' },
                { emoji: '🏋️', text: 'Do 30+ minutes of exercise', tip: 'Physical activity boosts happiness!' },
                { emoji: '👥', text: 'Connect with loved ones', tip: 'Social connection matters!' }
            ];
        }

        // Analyze what factors historically improved mood
        const factorImpact = {};
        
        this.entries.forEach(entry => {
            if (!entry.mood_factors) return;
            
            try {
                const factors = typeof entry.mood_factors === 'string' 
                    ? JSON.parse(entry.mood_factors) 
                    : entry.mood_factors;
                
                const moodScore = entry.mood_score || entry.happiness_level || 7;
                
                factors.forEach(factor => {
                    if (!factorImpact[factor]) {
                        factorImpact[factor] = { count: 0, totalMood: 0 };
                    }
                    factorImpact[factor].count++;
                    factorImpact[factor].totalMood += moodScore;
                });
            } catch (e) {
                console.error('Error parsing mood factors:', e);
            }
        });

        // Calculate average mood for each factor
        const factorAverages = Object.keys(factorImpact).map(factor => ({
            factor,
            avgMood: factorImpact[factor].totalMood / factorImpact[factor].count,
            frequency: factorImpact[factor].count
        }));

        // Sort by average mood (highest first)
        factorAverages.sort((a, b) => b.avgMood - a.avgMood);

        // Map to recommendations
        const recommendationMap = {
            'good_sleep': { emoji: '😴', text: 'Get 7-9 hours of quality sleep', tip: 'Your mood is highest on days with good sleep!' },
            'exercise': { emoji: '🏋️', text: 'Do 30+ minutes of exercise', tip: 'Physical activity consistently boosts your mood!' },
            'social': { emoji: '👥', text: 'Spend time with loved ones', tip: 'Social connection makes you happier!' },
            'achievement': { emoji: '🎯', text: 'Complete a meaningful task', tip: 'Accomplishments boost your wellbeing!' },
            'relaxation': { emoji: '🧘', text: 'Take time to relax & unwind', tip: 'Self-care improves your mood!' },
            'positive_event': { emoji: '🎉', text: 'Plan something fun', tip: 'Anticipation of positive events helps!' }
        };

        return factorAverages
            .filter(f => recommendationMap[f.factor] && f.frequency >= 2)
            .slice(0, 3)
            .map(f => ({
                ...recommendationMap[f.factor],
                avgMood: f.avgMood.toFixed(1),
                frequency: f.frequency
            }));
    }

    // Calculate final mood score with modifiers
    calculateFinalScore(baseMood, selectedFactors) {
        let finalScore = baseMood;
        
        selectedFactors.forEach(factor => {
            finalScore += factor.points;
        });

        // Clamp between 1-10
        return Math.max(1, Math.min(10, finalScore));
    }

    // Render emoji selector UI
    renderMoodSelector(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const moods = this.getMoodOptions();
        
        container.innerHTML = `
            <div class="mood-selector-container">
                <div class="mood-selector-grid">
                    ${moods.map(mood => `
                        <div class="mood-option" data-score="${mood.score}" data-emoji="${mood.emoji}">
                            <div class="mood-emoji">${mood.emoji}</div>
                            <div class="mood-label">${mood.label}</div>
                            <div class="mood-score">${mood.score}/10</div>
                        </div>
                    `).join('')}
                </div>
                <div class="selected-mood-display" style="display: none;">
                    <span class="selected-mood-text"></span>
                </div>
            </div>
        `;

        // Add click handlers
        container.querySelectorAll('.mood-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectMood(option, container);
            });
        });
    }

    // Handle mood selection
    selectMood(optionElement, container) {
        // Remove previous selection
        container.querySelectorAll('.mood-option').forEach(opt => {
            opt.classList.remove('selected');
        });

        // Mark as selected
        optionElement.classList.add('selected');

        // Store selection
        this.selectedMood = optionElement.dataset.emoji;
        this.moodScore = parseInt(optionElement.dataset.score);

        // Show selection
        const display = container.querySelector('.selected-mood-display');
        const displayText = container.querySelector('.selected-mood-text');
        displayText.textContent = `You selected: ${this.selectedMood} ${optionElement.querySelector('.mood-label').textContent} (${this.moodScore}/10)`;
        display.style.display = 'block';

        // Check for significant mood change
        const changeInfo = this.detectMoodChange();
        
        if (changeInfo.changed) {
            this.showContextualQuestions(changeInfo);
        } else {
            // Hide questions if shown
            const questionsDiv = document.getElementById('contextualQuestionsContainer');
            if (questionsDiv) questionsDiv.style.display = 'none';
        }

        // Show recommendations if mood is low
        if (this.moodScore <= 5) {
            this.showRecommendations();
        } else {
            // Hide recommendations if mood is good
            const recsDiv = document.getElementById('recommendationsContainer');
            if (recsDiv) recsDiv.style.display = 'none';
        }
    }

    // Show contextual questions
    showContextualQuestions(changeInfo) {
        const questions = this.getContextualQuestions(changeInfo);
        if (!questions) return;

        let container = document.getElementById('contextualQuestionsContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'contextualQuestionsContainer';
            document.getElementById('moodSelectorContainer').after(container);
        }

        container.innerHTML = `
            <div class="contextual-questions animate-slide-in">
                <div class="question-header">
                    <h4>${questions.title}</h4>
                    <p>${questions.subtitle}</p>
                </div>
                <div class="question-options">
                    ${questions.options.map(opt => `
                        <label class="question-option">
                            <input type="checkbox" value="${opt.id}" data-points="${opt.points}">
                            <span class="option-emoji">${opt.emoji}</span>
                            <span class="option-label">${opt.label}</span>
                        </label>
                    `).join('')}
                </div>
                <button class="btn-skip-questions" onclick="window.emotionTracker.skipQuestions()">Skip</button>
            </div>
        `;

        container.style.display = 'block';

        // Add change handlers
        container.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectedFactors(container);
            });
        });
    }

    // Update selected factors
    updateSelectedFactors(container) {
        const checkedBoxes = container.querySelectorAll('input[type="checkbox"]:checked');
        this.selectedFactors = Array.from(checkedBoxes).map(cb => ({
            id: cb.value,
            points: parseInt(cb.dataset.points)
        }));

        // Recalculate final score
        const finalScore = this.calculateFinalScore(this.moodScore, this.selectedFactors);
        
        // Update display
        const display = document.querySelector('.selected-mood-display .selected-mood-text');
        if (display) {
            const baseMood = this.getMoodOptions().find(m => m.score === this.moodScore);
            display.innerHTML = `
                ${this.selectedMood} ${baseMood.label} (Base: ${this.moodScore}) 
                ${this.selectedFactors.length > 0 ? `<span style="color: #10b981;">→ Final: ${finalScore}/10</span>` : ''}
            `;
        }
    }

    // Skip questions
    skipQuestions() {
        const container = document.getElementById('contextualQuestionsContainer');
        if (container) container.style.display = 'none';
        this.selectedFactors = [];
    }

    // Show personalized recommendations
    showRecommendations() {
        const recommendations = this.getRecommendations();
        if (recommendations.length === 0) return;

        let container = document.getElementById('recommendationsContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'recommendationsContainer';
            document.getElementById('moodSelectorContainer').after(container);
        }

        container.innerHTML = `
            <div class="recommendations-box animate-slide-in">
                <div class="recommendations-header">
                    <h4>💡 Based on your history, these help you feel better:</h4>
                </div>
                <div class="recommendations-list">
                    ${recommendations.map(rec => `
                        <div class="recommendation-item">
                            <span class="rec-emoji">${rec.emoji}</span>
                            <div class="rec-content">
                                <div class="rec-text">${rec.text}</div>
                                <div class="rec-tip">${rec.tip}${rec.avgMood ? ` (Avg mood: ${rec.avgMood}/10)` : ''}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.style.display = 'block';
    }

    // Get data for saving
    getSaveData() {
        const finalScore = this.calculateFinalScore(this.moodScore, this.selectedFactors);
        
        // Split mood into happiness and stress for compatibility
        // High mood = high happiness, low stress
        const happiness = finalScore;
        const stress = Math.max(1, 11 - finalScore); // Inverse relationship

        return {
            mood_emoji: this.selectedMood,
            mood_score: finalScore,
            mood_factors: JSON.stringify(this.selectedFactors.map(f => f.id)),
            happiness_level: happiness,
            stress_level: stress,
            mood_change_detected: this.detectMoodChange().changed ? 1 : 0
        };
    }
}

// Make available globally
window.EmotionTracker = EmotionTracker;
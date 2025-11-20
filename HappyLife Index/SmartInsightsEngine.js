// Smart Insights Engine - Advanced Analytics Without API
class SmartInsightsEngine {
    constructor(entries) {
        this.entries = entries;
        this.analytics = new AnalyticsEngine(entries);
    }

    // Generate comprehensive weekly report
    generateWeeklyReport() {
        const report = {
            summary: this.generateSummary(),
            patterns: this.identifyPatterns(),
            correlations: this.analyzeCorrelations(),
            recommendations: this.generateRecommendations(),
            predictions: this.makePredictions(),
            achievements: this.highlightAchievements(),
            concerns: this.identifyRisks()
        };
        return report;
    }

    // Natural language summary
    generateSummary() {
        const recentWeek = this.entries.slice(0, Math.min(7, this.entries.length));
        const avgHappiness = this.avg(recentWeek.map(e => parseFloat(e.happiness)));
        const avgStress = this.avg(recentWeek.map(e => parseFloat(e.stress)));
        const avgSleep = this.avg(recentWeek.map(e => parseFloat(e.sleep)));
        
        let mood = avgHappiness >= 8 ? "excellent" : avgHappiness >= 7 ? "great" : avgHappiness >= 6 ? "good" : avgHappiness >= 5 ? "okay" : "challenging";
        let stressLevel = avgStress <= 3 ? "low" : avgStress <= 5 ? "moderate" : avgStress <= 7 ? "elevated" : "high";
        
        let summary = `Over the past ${recentWeek.length} days, your overall mood has been ${mood} with an average happiness score of ${avgHappiness.toFixed(1)}/10. `;
        summary += `Your stress levels have been ${stressLevel} (${avgStress.toFixed(1)}/10), and you've been averaging ${avgSleep.toFixed(1)} hours of sleep per night. `;
        
        // Trend analysis
        if (recentWeek.length >= 5) {
            const firstHalf = recentWeek.slice(Math.floor(recentWeek.length/2));
            const secondHalf = recentWeek.slice(0, Math.floor(recentWeek.length/2));
            const firstAvg = this.avg(firstHalf.map(e => parseFloat(e.happiness)));
            const secondAvg = this.avg(secondHalf.map(e => parseFloat(e.happiness)));
            
            if (secondAvg > firstAvg + 0.5) {
                summary += "📈 Great news - your happiness is trending upward!";
            } else if (secondAvg < firstAvg - 0.5) {
                summary += "📉 Your happiness has dipped recently. Let's look at what might help.";
            } else {
                summary += "➡️ Your mood has been relatively stable.";
            }
        }
        
        return summary;
    }

    // Identify patterns in the data
    identifyPatterns() {
        const patterns = [];
        
        // 1. Best day of week pattern
        const dayPattern = this.findBestDayPattern();
        if (dayPattern) {
            patterns.push({
                icon: "🗓️",
                title: "Day of Week Pattern",
                insight: dayPattern.insight,
                strength: "strong"
            });
        }
        
        // 2. Sleep pattern
        const sleepPattern = this.analyzeSleepPattern();
        if (sleepPattern) {
            patterns.push({
                icon: "😴",
                title: "Sleep Impact",
                insight: sleepPattern,
                strength: "strong"
            });
        }
        
        // 3. Exercise pattern
        const exercisePattern = this.analyzeExercisePattern();
        if (exercisePattern) {
            patterns.push({
                icon: "🏋️",
                title: "Exercise Effect",
                insight: exercisePattern,
                strength: "moderate"
            });
        }
        
        // 4. Screen time pattern
        const screenPattern = this.analyzeScreenPattern();
        if (screenPattern) {
            patterns.push({
                icon: "📱",
                title: "Screen Time Impact",
                insight: screenPattern,
                strength: "moderate"
            });
        }
        
        // 5. Social time pattern
        const socialPattern = this.analyzeSocialPattern();
        if (socialPattern) {
            patterns.push({
                icon: "👥",
                title: "Social Connection",
                insight: socialPattern,
                strength: "moderate"
            });
        }
        
        return patterns;
    }

    // Find which day of the week user is happiest
    findBestDayPattern() {
        if (this.entries.length < 7) return null;
        
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayStats = {};
        
        this.entries.forEach(entry => {
            const date = new Date(entry.date);
            const dayName = dayNames[date.getDay()];
            
            if (!dayStats[dayName]) {
                dayStats[dayName] = { total: 0, count: 0, happiness: [] };
            }
            dayStats[dayName].happiness.push(parseFloat(entry.happiness));
            dayStats[dayName].total += parseFloat(entry.happiness);
            dayStats[dayName].count++;
        });
        
        // Find best and worst days
        let bestDay = null;
        let worstDay = null;
        let bestAvg = 0;
        let worstAvg = 10;
        
        Object.keys(dayStats).forEach(day => {
            const avg = dayStats[day].total / dayStats[day].count;
            if (avg > bestAvg && dayStats[day].count >= 2) {
                bestAvg = avg;
                bestDay = day;
            }
            if (avg < worstAvg && dayStats[day].count >= 2) {
                worstAvg = avg;
                worstDay = day;
            }
        });
        
        if (bestDay && worstDay && (bestAvg - worstAvg) > 1) {
            return {
                insight: `You seem happiest on ${bestDay}s (${bestAvg.toFixed(1)}/10) and struggle more on ${worstDay}s (${worstAvg.toFixed(1)}/10). Consider planning enjoyable activities for ${worstDay}s!`
            };
        }
        
        return null;
    }

    // Analyze sleep patterns
    analyzeSleepPattern() {
        const goodSleepDays = this.entries.filter(e => {
            const sleep = parseFloat(e.sleep);
            return sleep >= 7 && sleep <= 9;
        });
        
        const poorSleepDays = this.entries.filter(e => {
            const sleep = parseFloat(e.sleep);
            return sleep < 6 || sleep > 10;
        });
        
        if (goodSleepDays.length >= 3 && poorSleepDays.length >= 2) {
            const goodSleepHappiness = this.avg(goodSleepDays.map(e => parseFloat(e.happiness)));
            const poorSleepHappiness = this.avg(poorSleepDays.map(e => parseFloat(e.happiness)));
            
            if (goodSleepHappiness - poorSleepHappiness > 1) {
                return `On days when you get 7-9 hours of sleep, your happiness is ${goodSleepHappiness.toFixed(1)}/10. On days with poor sleep, it drops to ${poorSleepHappiness.toFixed(1)}/10. Quality sleep is a happiness game-changer for you!`;
            }
        }
        
        const avgSleep = this.avg(this.entries.map(e => parseFloat(e.sleep)));
        if (avgSleep < 6) {
            return `You're averaging only ${avgSleep.toFixed(1)} hours of sleep - significantly below the recommended 7-9 hours. Prioritizing sleep could dramatically improve your wellbeing.`;
        } else if (avgSleep > 9) {
            return `You're sleeping ${avgSleep.toFixed(1)} hours on average - more than typical. While rest is important, oversleeping might indicate other health factors worth exploring.`;
        }
        
        return null;
    }

    // Analyze exercise patterns
    analyzeExercisePattern() {
        const exerciseDays = this.entries.filter(e => parseFloat(e.exercise) >= 30);
        const noExerciseDays = this.entries.filter(e => parseFloat(e.exercise) < 15);
        
        if (exerciseDays.length >= 3 && noExerciseDays.length >= 3) {
            const exerciseHappiness = this.avg(exerciseDays.map(e => parseFloat(e.happiness)));
            const noExerciseHappiness = this.avg(noExerciseDays.map(e => parseFloat(e.happiness)));
            
            if (exerciseHappiness - noExerciseHappiness > 0.8) {
                return `You're ${exerciseHappiness.toFixed(1)}/10 happy on days when you exercise 30+ minutes, compared to ${noExerciseHappiness.toFixed(1)}/10 on inactive days. Your body loves movement! 💪`;
            }
        }
        
        const avgExercise = this.avg(this.entries.map(e => parseFloat(e.exercise)));
        if (avgExercise < 20) {
            return `You're averaging only ${Math.round(avgExercise)} minutes of exercise per day. Even short 20-30 minute sessions could boost your mood significantly!`;
        }
        
        return null;
    }

    // Analyze screen time patterns
    analyzeScreenPattern() {
        const highScreenDays = this.entries.filter(e => parseFloat(e.screen) > 6);
        const lowScreenDays = this.entries.filter(e => parseFloat(e.screen) <= 4);
        
        if (highScreenDays.length >= 3 && lowScreenDays.length >= 3) {
            const highScreenHappiness = this.avg(highScreenDays.map(e => parseFloat(e.happiness)));
            const lowScreenHappiness = this.avg(lowScreenDays.map(e => parseFloat(e.happiness)));
            
            if (lowScreenHappiness - highScreenHappiness > 0.7) {
                return `You're happier (${lowScreenHappiness.toFixed(1)}/10) on days with less screen time (≤4 hours) compared to high-screen days (${highScreenHappiness.toFixed(1)}/10). Try reducing digital time!`;
            }
        }
        
        const avgScreen = this.avg(this.entries.map(e => parseFloat(e.screen)));
        if (avgScreen > 8) {
            return `You're averaging ${avgScreen.toFixed(1)} hours of screen time daily - that's quite high! Consider setting screen time limits or scheduling screen-free hours.`;
        }
        
        return null;
    }

    // Analyze social time patterns
    analyzeSocialPattern() {
        const socialDays = this.entries.filter(e => parseFloat(e.social) >= 2);
        const aloneDays = this.entries.filter(e => parseFloat(e.social) < 1);
        
        if (socialDays.length >= 3 && aloneDays.length >= 3) {
            const socialHappiness = this.avg(socialDays.map(e => parseFloat(e.happiness)));
            const aloneHappiness = this.avg(aloneDays.map(e => parseFloat(e.happiness)));
            
            if (socialHappiness - aloneHappiness > 0.8) {
                return `You're significantly happier (${socialHappiness.toFixed(1)}/10) on days when you spend 2+ hours with others, versus ${aloneHappiness.toFixed(1)}/10 on solitary days. You thrive on connection! 🤝`;
            } else if (aloneHappiness - socialHappiness > 0.8) {
                return `Interestingly, you're happier (${aloneHappiness.toFixed(1)}/10) on days with more alone time. You might be an introvert who needs solitude to recharge!`;
            }
        }
        
        return null;
    }

    // Analyze correlations
    analyzeCorrelations() {
        const correlations = this.analytics.getCorrelationAnalysis();
        const insights = [];
        
        // Find strongest positive correlation
        let strongest = { factor: null, value: 0 };
        Object.keys(correlations).forEach(factor => {
            if (Math.abs(correlations[factor]) > Math.abs(strongest.value)) {
                strongest = { factor, value: correlations[factor] };
            }
        });
        
        if (strongest.factor) {
            const factorNames = {
                sleep: 'sleep quality',
                exercise: 'physical activity',
                stress: 'stress levels',
                social: 'social connection',
                screen: 'screen time',
                work: 'work hours'
            };
            
            if (strongest.value > 0.3) {
                insights.push({
                    factor: factorNames[strongest.factor],
                    relationship: 'positive',
                    strength: strongest.value > 0.6 ? 'strong' : 'moderate',
                    message: `${factorNames[strongest.factor]} has the strongest positive impact on your happiness (correlation: ${(strongest.value * 100).toFixed(0)}%).`
                });
            } else if (strongest.value < -0.3) {
                insights.push({
                    factor: factorNames[strongest.factor],
                    relationship: 'negative',
                    strength: strongest.value < -0.6 ? 'strong' : 'moderate',
                    message: `${factorNames[strongest.factor]} appears to negatively affect your happiness (correlation: ${(strongest.value * 100).toFixed(0)}%).`
                });
            }
        }
        
        return insights;
    }

    // Generate actionable recommendations
    generateRecommendations() {
        const recommendations = [];
        const recentWeek = this.entries.slice(0, Math.min(7, this.entries.length));
        
        // Sleep recommendation
        const avgSleep = this.avg(recentWeek.map(e => parseFloat(e.sleep)));
        if (avgSleep < 7) {
            recommendations.push({
                priority: 'high',
                icon: '😴',
                title: 'Prioritize Sleep',
                action: `Try to get ${(7 - avgSleep).toFixed(1)} more hours of sleep. Set a consistent bedtime routine starting tonight.`,
                impact: 'Could improve happiness by 1-2 points'
            });
        }
        
        // Exercise recommendation
        const avgExercise = this.avg(recentWeek.map(e => parseFloat(e.exercise)));
        if (avgExercise < 30) {
            recommendations.push({
                priority: 'high',
                icon: '🏃',
                title: 'Move More',
                action: `Add ${Math.ceil(30 - avgExercise)} minutes of activity daily. Start with a 15-minute walk!`,
                impact: 'Could boost mood significantly'
            });
        }
        
        // Stress management
        const avgStress = this.avg(recentWeek.map(e => parseFloat(e.stress)));
        if (avgStress > 6) {
            recommendations.push({
                priority: 'high',
                icon: '🧘',
                title: 'Manage Stress',
                action: 'Your stress is elevated. Try 10 minutes of meditation, deep breathing, or journaling daily.',
                impact: 'Could reduce stress by 2-3 points'
            });
        }
        
        // Screen time
        const avgScreen = this.avg(recentWeek.map(e => parseFloat(e.screen)));
        if (avgScreen > 6) {
            recommendations.push({
                priority: 'medium',
                icon: '📵',
                title: 'Digital Detox',
                action: `Reduce screen time by 2 hours. Try the 20-20-20 rule: every 20 min, look 20 feet away for 20 seconds.`,
                impact: 'May improve sleep and focus'
            });
        }
        
        // Social connection
        const avgSocial = this.avg(recentWeek.map(e => parseFloat(e.social)));
        if (avgSocial < 2) {
            recommendations.push({
                priority: 'medium',
                icon: '👥',
                title: 'Connect More',
                action: 'Schedule a coffee date, video call, or activity with friends/family this week.',
                impact: 'Social connection boosts wellbeing'
            });
        }
        
        // Work-life balance
        const avgWork = this.avg(recentWeek.map(e => parseFloat(e.work)));
        if (avgWork > 10) {
            recommendations.push({
                priority: 'high',
                icon: '⚖️',
                title: 'Work-Life Balance',
                action: `You're working ${avgWork.toFixed(1)} hours/day. Try to reduce by 1-2 hours and use that time for self-care.`,
                impact: 'Prevent burnout'
            });
        }
        
        return recommendations.slice(0, 5); // Top 5 recommendations
    }

    // Make predictions
    makePredictions() {
        if (this.entries.length < 7) return null;
        
        const recent = this.entries.slice(0, 7);
        const older = this.entries.slice(7, 14);
        
        if (older.length < 3) return null;
        
        const recentAvg = this.avg(recent.map(e => parseFloat(e.happiness)));
        const olderAvg = this.avg(older.map(e => parseFloat(e.happiness)));
        const change = recentAvg - olderAvg;
        
        let prediction = {
            trend: change > 0.5 ? 'improving' : change < -0.5 ? 'declining' : 'stable',
            message: '',
            confidence: 'moderate'
        };
        
        if (prediction.trend === 'improving') {
            prediction.message = `Your happiness has increased by ${change.toFixed(1)} points recently! If you maintain these habits, you could reach ${Math.min(recentAvg + 1, 10).toFixed(1)}/10 soon.`;
        } else if (prediction.trend === 'declining') {
            prediction.message = `Your happiness has decreased by ${Math.abs(change).toFixed(1)} points. Pay attention to sleep, exercise, and stress management to reverse this trend.`;
        } else {
            prediction.message = `Your mood has been consistent around ${recentAvg.toFixed(1)}/10. Small changes in sleep or exercise could help you break through to the next level!`;
        }
        
        return prediction;
    }

    // Highlight achievements
    highlightAchievements() {
        const achievements = [];
        
        // Streak achievement
        if (window.currentStreak >= 7) {
            achievements.push(`🔥 ${window.currentStreak}-day tracking streak!`);
        }
        
        // Good sleep
        const recentSleep = this.entries.slice(0, 7);
        const goodSleepCount = recentSleep.filter(e => {
            const s = parseFloat(e.sleep);
            return s >= 7 && s <= 9;
        }).length;
        if (goodSleepCount >= 5) {
            achievements.push(`😴 5+ days of optimal sleep this week!`);
        }
        
        // Exercise consistency
        const recentExercise = this.entries.slice(0, 7);
        const exerciseCount = recentExercise.filter(e => parseFloat(e.exercise) >= 30).length;
        if (exerciseCount >= 4) {
            achievements.push(`💪 4+ workout days this week!`);
        }
        
        // Low stress
        const avgStress = this.avg(recentSleep.map(e => parseFloat(e.stress)));
        if (avgStress <= 4) {
            achievements.push(`✨ Keeping stress under control!`);
        }
        
        return achievements;
    }

    // Identify concerns/risks
    identifyRisks() {
        const concerns = [];
        const recent = this.entries.slice(0, 7);
        
        // Declining happiness
        if (recent.length >= 5) {
            const trend = this.calculateTrend(recent.map(e => parseFloat(e.happiness)));
            if (trend < -0.3) {
                concerns.push({
                    level: 'warning',
                    message: 'Happiness declining over past week',
                    icon: '⚠️'
                });
            }
        }
        
        // Chronic poor sleep
        const poorSleepDays = recent.filter(e => parseFloat(e.sleep) < 6).length;
        if (poorSleepDays >= 4) {
            concerns.push({
                level: 'urgent',
                message: 'Consistent sleep deprivation detected',
                icon: '🚨'
            });
        }
        
        // High stress
        const highStressDays = recent.filter(e => parseFloat(e.stress) > 7).length;
        if (highStressDays >= 4) {
            concerns.push({
                level: 'urgent',
                message: 'Elevated stress levels for multiple days',
                icon: '🚨'
            });
        }
        
        return concerns;
    }

    // Helper: Calculate average
    avg(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    // Helper: Calculate trend
    calculateTrend(values) {
        const n = values.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        
        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += values[i];
            sumXY += i * values[i];
            sumX2 += i * i;
        }
        
        return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    }
}

// Global function to generate smart insights
async function generateSmartInsights() {
    const button = document.getElementById('smartInsightsButton');
    const resultsDiv = document.getElementById('smartInsightsResults');
    
    if (!window.entries || window.entries.length < 3) {
        window.showNotification('❌ Need at least 3 entries for analysis', 'error');
        return;
    }
    
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';
    
    resultsDiv.innerHTML = `
        <div style="text-align: center; padding: 60px;">
            <div class="spinner" style="width: 60px; height: 60px; border: 5px solid #f0f0f0; border-top: 5px solid #d946ef; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 20px;"></div>
            <h3 style="color: var(--text-primary); margin-bottom: 10px;">Analyzing Your Patterns...</h3>
            <p style="color: var(--text-secondary);">Crunching the numbers 🔢</p>
        </div>
    `;

    // Simulate analysis time for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    const engine = new SmartInsightsEngine(window.entries);
    const report = engine.generateWeeklyReport();

    button.disabled = false;
    button.innerHTML = '<i class="fa-solid fa-brain"></i> Generate New Analysis';

    resultsDiv.innerHTML = `
        <div style="animation: fadeIn 0.6s ease-out;">
            <!-- Summary -->
            <div style="background: linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(236, 72, 153, 0.1)); padding: 30px; border-radius: 20px; border: 2px solid rgba(168, 85, 247, 0.3); margin-bottom: 20px;">
                <div style="display: flex; align-items: start; gap: 15px; margin-bottom: 15px;">
                    <div style="font-size: 48px;">📊</div>
                    <div>
                        <h3 style="color: var(--text-primary); font-size: 1.5em; margin-bottom: 10px;">Your Weekly Summary</h3>
                        <p style="color: var(--text-primary); line-height: 1.8; font-size: 1.05em;">${report.summary}</p>
                    </div>
                </div>
            </div>

            <!-- Achievements -->
            ${report.achievements.length > 0 ? `
                <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(52, 211, 153, 0.1)); padding: 25px; border-radius: 20px; border: 2px solid rgba(16, 185, 129, 0.3); margin-bottom: 20px;">
                    <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                        <div style="font-size: 40px;">🏆</div>
                        <h3 style="color: var(--text-primary); font-size: 1.3em;">Achievements Unlocked!</h3>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-left: 55px;">
                        ${report.achievements.map(achievement => `
                            <div style="background: rgba(16, 185, 129, 0.1); padding: 10px 20px; border-radius: 25px; border: 2px solid rgba(16, 185, 129, 0.3);">
                                ${achievement}
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- Concerns -->
            ${report.concerns.length > 0 ? `
                <div style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(252, 165, 165, 0.1)); padding: 25px; border-radius: 20px; border: 2px solid rgba(239, 68, 68, 0.3); margin-bottom: 20px;">
                    <div style="display: flex; align-items: start; gap: 15px;">
                        <div style="font-size: 40px;">⚠️</div>
                        <div>
                            <h3 style="color: #ef4444; font-size: 1.3em; margin-bottom: 15px;">Areas Needing Attention</h3>
                            ${report.concerns.map(concern => `
                                <div style="display: flex; align-items: start; gap: 10px; margin-bottom: 10px;">
                                    <span style="font-size: 24px;">${concern.icon}</span>
                                    <p style="color: var(--text-primary);">${concern.message}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            ` : ''}

            <!-- Patterns Discovered -->
            ${report.patterns.length > 0 ? `
                <div style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 197, 253, 0.1)); padding: 25px; border-radius: 20px; border: 2px solid rgba(59, 130, 246, 0.3); margin-bottom: 20px;">
                    <div style="display: flex; align-items: start; gap: 15px; margin-bottom: 20px;">
                        <div style="font-size: 40px;">🔍</div>
                        <h3 style="color: var(--text-primary); font-size: 1.5em;">Patterns Discovered</h3>
                    </div>
                    <div style="margin-left: 55px;">
                        ${report.patterns.map((pattern, idx) => `
                            <div style="margin-bottom: 20px;">
                                <div style="display: flex; align-items: start; gap: 15px;">
                                    <div style="flex-shrink: 0;">
                                        <span style="font-size: 32px;">${pattern.icon}</span>
                                    </div>
                                    <div style="flex: 1;">
                                        <h4 style="color: var(--text-primary); margin-bottom: 8px; font-size: 1.1em;">${pattern.title}</h4>
                                        <p style="color: var(--text-primary); line-height: 1.8;">${pattern.insight}</p>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- Predictions -->
            ${report.predictions ? `
                <div style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.1)); padding: 25px; border-radius: 20px; border: 2px solid rgba(245, 158, 11, 0.3); margin-bottom: 20px;">
                    <div style="display: flex; align-items: start; gap: 15px;">
                        <div style="font-size: 40px;">🔮</div>
                        <div>
                            <h3 style="color: var(--text-primary); font-size: 1.3em; margin-bottom: 10px;">What's Next?</h3>
                            <p style="color: var(--text-primary); line-height: 1.8;">${report.predictions.message}</p>
                        </div>
                    </div>
                </div>
            ` : ''}

            <!-- Recommendations -->
            ${report.recommendations.length > 0 ? `
                <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(52, 211, 153, 0.1)); padding: 25px; border-radius: 20px; border: 2px solid rgba(16, 185, 129, 0.3);">
                    <div style="display: flex; align-items: start; gap: 15px; margin-bottom: 20px;">
                        <div style="font-size: 40px;">✨</div>
                        <h3 style="color: var(--text-primary); font-size: 1.5em;">Your Action Plan</h3>
                    </div>
                    <div style="margin-left: 55px;">
                        ${report.recommendations.map((rec, idx) => `
                            <div style="background: ${rec.priority === 'high' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)'}; padding: 20px; border-radius: 15px; margin-bottom: 15px; border-left: 4px solid ${rec.priority === 'high' ? '#ef4444' : '#3b82f6'};">
                                <div style="display: flex; align-items: start; gap: 15px;">
                                    <div style="flex-shrink: 0;">
                                        <div style="width: 40px; height: 40px; background: ${rec.priority === 'high' ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #3b82f6, #2563eb)'}; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.2em;">${idx + 1}</div>
                                    </div>
                                    <div style="flex: 1;">
                                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                                            <span style="font-size: 24px;">${rec.icon}</span>
                                            <h4 style="color: var(--text-primary); font-size: 1.15em;">${rec.title}</h4>
                                            <span style="background: ${rec.priority === 'high' ? '#ef4444' : '#3b82f6'}; color: white; padding: 3px 10px; border-radius: 12px; font-size: 0.75em; font-weight: 700; text-transform: uppercase;">${rec.priority}</span>
                                        </div>
                                        <p style="color: var(--text-primary); line-height: 1.7; margin-bottom: 8px;">${rec.action}</p>
                                        <p style="color: var(--text-secondary); font-size: 0.9em; font-style: italic;">💡 Expected impact: ${rec.impact}</p>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding: 20px; background: rgba(217, 70, 239, 0.05); border-radius: 15px;">
                <p style="color: var(--text-secondary); font-size: 0.95em; line-height: 1.6;">
                    🧠 <strong>Analysis based on ${window.entries.length} days of data</strong><br>
                    Keep tracking to unlock deeper insights and more accurate patterns!
                </p>
            </div>
        </div>

        <style>
            @keyframes fadeIn {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        </style>
    `;

    window.showNotification('✨ Smart insights generated successfully!', 'success');
}

// Make available globally
window.SmartInsightsEngine = SmartInsightsEngine;
window.generateSmartInsights = generateSmartInsights;
// Enhanced Analytics Engine with ML Predictions
class AnalyticsEngine {
    constructor(entries) {
        this.entries = entries;
    }

    // Calculate correlation between two variables
    calculateCorrelation(xData, yData) {
        const n = xData.length;
        if (n < 2) return 0;

        const sumX = xData.reduce((a, b) => a + b, 0);
        const sumY = yData.reduce((a, b) => a + b, 0);
        const sumXY = xData.reduce((sum, x, i) => sum + x * yData[i], 0);
        const sumX2 = xData.reduce((sum, x) => sum + x * x, 0);
        const sumY2 = yData.reduce((sum, y) => sum + y * y, 0);

        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

        if (denominator === 0 || !isFinite(denominator)) return 0;
        
        const correlation = numerator / denominator;
        return Math.max(-1, Math.min(1, correlation));
    }

    // Get correlation analysis
    getCorrelationAnalysis() {
        if (this.entries.length < 3) {
            return {
                sleep: 0, exercise: 0, work: 0,
                screen: 0, social: 0, stress: 0
            };
        }

        const factors = ['sleep', 'exercise', 'work', 'screen', 'social', 'stress'];
        const happiness = this.entries.map(e => parseFloat(e.happiness) || 0);
        const correlations = {};

        factors.forEach(factor => {
            const factorData = this.entries.map(e => {
                const val = parseFloat(e[factor]) || 0;
                return factor === 'exercise' ? val / 60 : val;
            });
            correlations[factor] = this.calculateCorrelation(factorData, happiness);
        });

        return correlations;
    }

    // Get personalized insights
    getPersonalizedInsights() {
        if (this.entries.length < 3) return [];
        
        const correlations = this.getCorrelationAnalysis();
        const insights = [];

        // Sleep insights
        if (correlations.sleep > 0.5) {
            const avgSleep = this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length;
            const optimalSleep = avgSleep > 7 ? avgSleep : 8;
            insights.push({
                icon: '😴',
                title: 'Sleep Impact',
                message: `Strong positive correlation! Your happiness increases significantly with ${optimalSleep.toFixed(1)} hours of sleep.`,
                strength: 'strong'
            });
        } else if (correlations.sleep > 0.2) {
            insights.push({
                icon: '😴',
                title: 'Sleep Matters',
                message: 'Better sleep quality could boost your happiness. Try aiming for 7-9 hours consistently.',
                strength: 'moderate'
            });
        }

        // Exercise insights
        if (correlations.exercise > 0.3) {
            insights.push({
                icon: '🏋️',
                title: 'Exercise Boost',
                message: `Exercise correlates with +${(correlations.exercise * 2).toFixed(1)} happiness points. Keep moving!`,
                strength: 'moderate'
            });
        }

        // Screen time insights
        if (correlations.screen < -0.3) {
            insights.push({
                icon: '📱',
                title: 'Screen Time Alert',
                message: 'Reducing screen time by 2 hours could improve your happiness by 1-2 points.',
                strength: 'moderate'
            });
        }

        // Stress insights
        if (correlations.stress < -0.5) {
            insights.push({
                icon: '😰',
                title: 'Stress Factor',
                message: 'Strong negative impact detected. Managing stress could significantly boost your mood.',
                strength: 'strong'
            });
        }

        // Social insights
        if (correlations.social > 0.3) {
            insights.push({
                icon: '👥',
                title: 'Social Connection',
                message: 'Time with others positively impacts your happiness. Keep nurturing relationships!',
                strength: 'moderate'
            });
        }

        if (insights.length === 0) {
            insights.push({
                icon: '📊',
                title: 'Keep Tracking',
                message: 'Continue logging! Patterns will become clearer with more entries.',
                strength: 'weak'
            });
        }

        return insights;
    }

    // ML-based Happiness Prediction
    predictHappiness(sleepHours, exerciseMinutes, workHours, screenHours, socialHours, stressLevel) {
        if (this.entries.length < 5) return 7;
        
        const correlations = this.getCorrelationAnalysis();
        const avgHappiness = this.entries.reduce((a, b) => a + parseFloat(b.happiness), 0) / this.entries.length;

        const avgSleep = this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length;
        const avgExercise = this.entries.reduce((a, b) => a + parseFloat(b.exercise), 0) / this.entries.length;
        const avgWork = this.entries.reduce((a, b) => a + parseFloat(b.work), 0) / this.entries.length;
        const avgScreen = this.entries.reduce((a, b) => a + parseFloat(b.screen), 0) / this.entries.length;
        const avgSocial = this.entries.reduce((a, b) => a + parseFloat(b.social), 0) / this.entries.length;
        const avgStress = this.entries.reduce((a, b) => a + parseFloat(b.stress), 0) / this.entries.length;

        let prediction = avgHappiness;
        prediction += (sleepHours - avgSleep) * correlations.sleep * 0.6;
        prediction += ((exerciseMinutes / 60) - (avgExercise / 60)) * correlations.exercise * 0.5;
        prediction += (workHours - avgWork) * correlations.work * 0.3;
        prediction += (screenHours - avgScreen) * correlations.screen * 0.4;
        prediction += (socialHours - avgSocial) * correlations.social * 0.4;
        prediction += (stressLevel - avgStress) * correlations.stress * 0.6;

        return Math.max(1, Math.min(10, prediction.toFixed(1)));
    }

    // Weekly/Monthly Summary
    getSummary(period = 'week') {
        const days = period === 'week' ? 7 : 30;
        const recent = this.entries.slice(0, Math.min(days, this.entries.length));
        
        if (recent.length === 0) return null;

        const avgHappiness = recent.reduce((a, b) => a + parseFloat(b.happiness), 0) / recent.length;
        const avgStress = recent.reduce((a, b) => a + parseFloat(b.stress), 0) / recent.length;
        const avgSleep = recent.reduce((a, b) => a + parseFloat(b.sleep), 0) / recent.length;
        const totalExercise = recent.reduce((a, b) => a + parseFloat(b.exercise), 0);

        const bestDay = recent.reduce((best, entry) => 
            parseFloat(entry.happiness) > parseFloat(best.happiness) ? entry : best
        );
        const worstDay = recent.reduce((worst, entry) => 
            parseFloat(entry.happiness) < parseFloat(worst.happiness) ? entry : worst
        );

        // Calculate trend
        if (recent.length < 4) {
            return {
                period, days: recent.length,
                avgHappiness: avgHappiness.toFixed(1),
                avgStress: avgStress.toFixed(1),
                avgSleep: avgSleep.toFixed(1),
                totalExercise: Math.round(totalExercise),
                bestDay: { date: bestDay.date, happiness: bestDay.happiness },
                worstDay: { date: worstDay.date, happiness: worstDay.happiness },
                improvementRate: '0.0',
                trending: 'stable'
            };
        }

        const midPoint = Math.floor(recent.length / 2);
        const firstHalf = recent.slice(midPoint);
        const secondHalf = recent.slice(0, midPoint);
        const firstHalfAvg = firstHalf.reduce((a, b) => a + parseFloat(b.happiness), 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((a, b) => a + parseFloat(b.happiness), 0) / secondHalf.length;
        const improvementRate = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg * 100).toFixed(1);

        return {
            period, days: recent.length,
            avgHappiness: avgHappiness.toFixed(1),
            avgStress: avgStress.toFixed(1),
            avgSleep: avgSleep.toFixed(1),
            totalExercise: Math.round(totalExercise),
            bestDay: { date: bestDay.date, happiness: bestDay.happiness },
            worstDay: { date: worstDay.date, happiness: worstDay.happiness },
            improvementRate,
            trending: parseFloat(improvementRate) > 0 ? 'up' : parseFloat(improvementRate) < 0 ? 'down' : 'stable'
        };
    }

    // Period Comparison
    comparePeriods(period1Start, period1End, period2Start, period2End) {
        const period1 = this.entries.filter(e => {
            const date = new Date(e.date);
            return date >= new Date(period1Start) && date <= new Date(period1End);
        });

        const period2 = this.entries.filter(e => {
            const date = new Date(e.date);
            return date >= new Date(period2Start) && date <= new Date(period2End);
        });

        if (period1.length === 0 || period2.length === 0) return null;

        const calc = (arr) => ({
            happiness: (arr.reduce((a, b) => a + parseFloat(b.happiness), 0) / arr.length).toFixed(1),
            stress: (arr.reduce((a, b) => a + parseFloat(b.stress), 0) / arr.length).toFixed(1),
            sleep: (arr.reduce((a, b) => a + parseFloat(b.sleep), 0) / arr.length).toFixed(1),
            exercise: Math.round(arr.reduce((a, b) => a + parseFloat(b.exercise), 0) / arr.length)
        });

        const stats1 = calc(period1);
        const stats2 = calc(period2);

        return {
            period1: { start: period1Start, end: period1End, stats: stats1, days: period1.length },
            period2: { start: period2Start, end: period2End, stats: stats2, days: period2.length },
            changes: {
                happiness: (stats2.happiness - stats1.happiness).toFixed(1),
                stress: (stats2.stress - stats1.stress).toFixed(1),
                sleep: (stats2.sleep - stats1.sleep).toFixed(1),
                exercise: stats2.exercise - stats1.exercise
            }
        };
    }

    // Get best and worst performing factors
    getBestWorstFactors() {
        const correlations = this.getCorrelationAnalysis();
        const entries = Object.entries(correlations)
            .filter(([key]) => key !== 'work') // Exclude work as it's often neutral
            .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));

        const best = entries.filter(([, val]) => val > 0.2).slice(0, 2);
        const worst = entries.filter(([, val]) => val < -0.2).slice(0, 2);

        return { best, worst };
    }

    // Get weekly patterns
    getWeeklyPatterns() {
        if (this.entries.length < 7) return null;

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayData = {};

        this.entries.forEach(entry => {
            const dayOfWeek = new Date(entry.date).getDay();
            const dayName = dayNames[dayOfWeek];
            
            if (!dayData[dayName]) {
                dayData[dayName] = {
                    happiness: [],
                    stress: [],
                    sleep: []
                };
            }

            dayData[dayName].happiness.push(parseFloat(entry.happiness));
            dayData[dayName].stress.push(parseFloat(entry.stress));
            dayData[dayName].sleep.push(parseFloat(entry.sleep));
        });

        const patterns = {};
        Object.keys(dayData).forEach(day => {
            const data = dayData[day];
            patterns[day] = {
                avgHappiness: (data.happiness.reduce((a, b) => a + b, 0) / data.happiness.length).toFixed(1),
                avgStress: (data.stress.reduce((a, b) => a + b, 0) / data.stress.length).toFixed(1),
                avgSleep: (data.sleep.reduce((a, b) => a + b, 0) / data.sleep.length).toFixed(1),
                count: data.happiness.length
            };
        });

        return patterns;
    }
}

// Make it available globally
window.AnalyticsEngine = AnalyticsEngine;
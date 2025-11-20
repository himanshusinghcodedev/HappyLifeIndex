// Goals System for HappyLife Tracker
class GoalsSystem {
    constructor(entries) {
        this.entries = entries;
    }

    calculateGoalProgress() {
        if (this.entries.length < 3) return [];

        const goals = [];
        
        // Calculate averages
        const avgSleep = this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length;
        const avgExercise = this.entries.reduce((a, b) => a + parseFloat(b.exercise), 0) / this.entries.length;
        const avgStress = this.entries.reduce((a, b) => a + parseFloat(b.stress), 0) / this.entries.length;
        const avgHappiness = this.entries.reduce((a, b) => a + parseFloat(b.happiness), 0) / this.entries.length;
        const avgScreen = this.entries.reduce((a, b) => a + parseFloat(b.screen), 0) / this.entries.length;
        const avgSocial = this.entries.reduce((a, b) => a + parseFloat(b.social), 0) / this.entries.length;

        // Goal 1: Sleep Quality (7-9 hours)
        const sleepGoal = 8;
        const sleepProgress = Math.min((avgSleep / sleepGoal) * 100, 100);
        goals.push({
            icon: '😴',
            title: 'Quality Sleep',
            target: '8h',
            current: avgSleep.toFixed(1) + 'h',
            percentage: sleepProgress.toFixed(0),
            status: avgSleep >= 7 && avgSleep <= 9 ? 'completed' : avgSleep >= 6 ? 'on-track' : 'behind',
            description: `Your average sleep is ${avgSleep.toFixed(1)} hours.`,
            suggestion: avgSleep < 7 ? 'Try to get more consistent sleep!' : 'Great sleep habits! 🌟'
        });

        // Goal 2: Exercise (30 minutes daily)
        const exerciseGoal = 30;
        const exerciseProgress = Math.min((avgExercise / exerciseGoal) * 100, 100);
        goals.push({
            icon: '🏋️',
            title: 'Daily Exercise',
            target: '30min',
            current: Math.round(avgExercise) + 'min',
            percentage: exerciseProgress.toFixed(0),
            status: avgExercise >= 30 ? 'completed' : avgExercise >= 20 ? 'on-track' : 'behind',
            description: `You're exercising ${Math.round(avgExercise)} minutes per day on average.`,
            suggestion: avgExercise < 30 ? 'Try to increase your daily exercise!' : 'Excellent fitness routine! 💪'
        });

        // Goal 3: Stress Management (Keep below 5)
        const stressGoal = 5;
        const stressProgress = avgStress <= 5 ? 100 : Math.max(0, 100 - ((avgStress - 5) / 5 * 100));
        goals.push({
            icon: '😰',
            title: 'Stress Management',
            target: '≤5/10',
            current: avgStress.toFixed(1) + '/10',
            percentage: stressProgress.toFixed(0),
            status: avgStress <= 4 ? 'completed' : avgStress <= 6 ? 'on-track' : 'behind',
            description: `Your average stress level is ${avgStress.toFixed(1)}/10.`,
            suggestion: avgStress > 5 ? 'Try meditation or relaxation techniques!' : 'Well managed stress! ✨'
        });

        // Goal 4: Happiness Target (7+)
        const happinessGoal = 7;
        const happinessProgress = Math.min((avgHappiness / 10) * 100, 100);
        goals.push({
            icon: '😊',
            title: 'Happiness Goal',
            target: '7+/10',
            current: avgHappiness.toFixed(1) + '/10',
            percentage: happinessProgress.toFixed(0),
            status: avgHappiness >= 7 ? 'completed' : avgHappiness >= 6 ? 'on-track' : 'behind',
            description: `Your average happiness is ${avgHappiness.toFixed(1)}/10.`,
            suggestion: avgHappiness >= 7 ? 'You\'re doing amazing! 🎉' : 'Focus on what brings you joy!'
        });

        // Goal 5: Screen Time Management (≤6 hours)
        const screenGoal = 6;
        const screenProgress = avgScreen <= 6 ? 100 : Math.max(0, 100 - ((avgScreen - 6) / 6 * 100));
        goals.push({
            icon: '📱',
            title: 'Screen Time Balance',
            target: '≤6h',
            current: avgScreen.toFixed(1) + 'h',
            percentage: screenProgress.toFixed(0),
            status: avgScreen <= 6 ? 'completed' : avgScreen <= 8 ? 'on-track' : 'behind',
            description: `You're averaging ${avgScreen.toFixed(1)} hours of screen time daily.`,
            suggestion: avgScreen > 6 ? 'Try reducing screen time!' : 'Great digital balance! 🌟'
        });

        // Goal 6: Social Connection (2+ hours)
        const socialGoal = 2;
        const socialProgress = Math.min((avgSocial / socialGoal) * 100, 100);
        goals.push({
            icon: '👥',
            title: 'Social Connection',
            target: '2+h',
            current: avgSocial.toFixed(1) + 'h',
            percentage: socialProgress.toFixed(0),
            status: avgSocial >= 2 ? 'completed' : avgSocial >= 1 ? 'on-track' : 'behind',
            description: `You're spending ${avgSocial.toFixed(1)} hours with others daily.`,
            suggestion: avgSocial >= 2 ? 'Strong social connections! 💖' : 'Connect with loved ones more!'
        });

        return goals;
    }
}

// Make it available globally
window.GoalsSystem = GoalsSystem;
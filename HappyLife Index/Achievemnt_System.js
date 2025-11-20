// Achievements System for HappyLife Tracker
class AchievementsSystem {
    constructor(entries) {
        this.entries = entries;
    }

    checkAchievements() {
        const achievements = [];

        // Calculate stats
        const totalEntries = this.entries.length;
        const goodSleepDays = this.entries.filter(e => {
            const sleep = parseFloat(e.sleep);
            return sleep >= 7 && sleep <= 9;
        }).length;
        const exerciseDays = this.entries.filter(e => parseFloat(e.exercise) >= 30).length;
        const happyDays = this.entries.filter(e => parseFloat(e.happiness) >= 7).length;
        const lowStressDays = this.entries.filter(e => parseFloat(e.stress) <= 4).length;
        const socialDays = this.entries.filter(e => parseFloat(e.social) >= 2).length;

        // Achievement 1: Early Adopter
        achievements.push({
            icon: '🚀',
            title: 'Early Adopter',
            description: 'Log your first entry',
            target: 1,
            progress: totalEntries >= 1 ? 1 : 0,
            percentage: totalEntries >= 1 ? 100 : 0,
            unlocked: totalEntries >= 1
        });

        // Achievement 2: Consistent Tracker
        achievements.push({
            icon: '📊',
            title: 'Data Enthusiast',
            description: 'Log 10 days of data',
            target: 10,
            progress: totalEntries,
            percentage: Math.min((totalEntries / 10) * 100, 100),
            unlocked: totalEntries >= 10
        });

        // Achievement 3: Sleep Master
        achievements.push({
            icon: '🌙',
            title: 'Sleep Master',
            description: 'Get 7-9 hours of sleep for 7 days',
            target: 7,
            progress: goodSleepDays,
            percentage: Math.min((goodSleepDays / 7) * 100, 100),
            unlocked: goodSleepDays >= 7
        });

        // Achievement 4: Fitness Warrior
        achievements.push({
            icon: '💪',
            title: 'Fitness Warrior',
            description: 'Exercise 30+ minutes for 10 days',
            target: 10,
            progress: exerciseDays,
            percentage: Math.min((exerciseDays / 10) * 100, 100),
            unlocked: exerciseDays >= 10
        });

        // Achievement 5: Happiness Champion
        achievements.push({
            icon: '😊',
            title: 'Happiness Champion',
            description: 'Maintain 7+ happiness for 14 days',
            target: 14,
            progress: happyDays,
            percentage: Math.min((happyDays / 14) * 100, 100),
            unlocked: happyDays >= 14
        });

        // Achievement 6: Zen Master
        achievements.push({
            icon: '✨',
            title: 'Zen Master',
            description: 'Keep stress ≤4 for 10 days',
            target: 10,
            progress: lowStressDays,
            percentage: Math.min((lowStressDays / 10) * 100, 100),
            unlocked: lowStressDays >= 10
        });

        // Achievement 7: Social Butterfly
        achievements.push({
            icon: '🦋',
            title: 'Social Butterfly',
            description: 'Spend 2+ hours socially for 7 days',
            target: 7,
            progress: socialDays,
            percentage: Math.min((socialDays / 7) * 100, 100),
            unlocked: socialDays >= 7
        });

        // Achievement 8: Week Warrior
        achievements.push({
            icon: '🔥',
            title: 'Week Warrior',
            description: 'Maintain a 7-day streak',
            target: 7,
            progress: Math.min(window.currentStreak || 0, 7),
            percentage: Math.min(((window.currentStreak || 0) / 7) * 100, 100),
            unlocked: (window.currentStreak || 0) >= 7
        });

        // Achievement 9: Month Master
        achievements.push({
            icon: '👑',
            title: 'Month Master',
            description: 'Track for 30 consecutive days',
            target: 30,
            progress: Math.min(window.currentStreak || 0, 30),
            percentage: Math.min(((window.currentStreak || 0) / 30) * 100, 100),
            unlocked: (window.currentStreak || 0) >= 30
        });

        // Achievement 10: Century Club
        achievements.push({
            icon: '💯',
            title: 'Century Club',
            description: 'Log 100 total entries',
            target: 100,
            progress: totalEntries,
            percentage: Math.min((totalEntries / 100) * 100, 100),
            unlocked: totalEntries >= 100
        });

        // Achievement 11: Wellness Champion
        const wellnessDays = this.entries.filter(e => {
            const sleep = parseFloat(e.sleep);
            const exercise = parseFloat(e.exercise);
            const stress = parseFloat(e.stress);
            const happiness = parseFloat(e.happiness);
            return sleep >= 7 && sleep <= 9 && exercise >= 30 && stress <= 5 && happiness >= 7;
        }).length;

        achievements.push({
            icon: '⚡',
            title: 'Wellness Champion',
            description: 'Achieve all wellness goals in one day (5 times)',
            target: 5,
            progress: wellnessDays,
            percentage: Math.min((wellnessDays / 5) * 100, 100),
            unlocked: wellnessDays >= 5
        });

        // Achievement 12: Journal Master
        const entriesWithNotes = this.entries.filter(e => e.notes && e.notes.trim().length > 0).length;
        achievements.push({
            icon: '📝',
            title: 'Journal Master',
            description: 'Add notes to 20 entries',
            target: 20,
            progress: entriesWithNotes,
            percentage: Math.min((entriesWithNotes / 20) * 100, 100),
            unlocked: entriesWithNotes >= 20
        });

        return achievements;
    }
}

// Make it available globally
window.AchievementsSystem = AchievementsSystem;
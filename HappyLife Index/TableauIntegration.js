// Tableau Visualization Integration System
class TableauIntegration {
    constructor(entries) {
        this.entries = entries;
        this.tableauScriptLoaded = false;
    }

    // Load Tableau JavaScript API
    async loadTableauAPI() {
        if (this.tableauScriptLoaded) return true;

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://public.tableau.com/javascripts/api/tableau-2.min.js';
            script.onload = () => {
                this.tableauScriptLoaded = true;
                resolve(true);
            };
            script.onerror = () => reject(new Error('Failed to load Tableau API'));
            document.head.appendChild(script);
        });
    }

    // Export data to CSV format for Tableau
    exportForTableau() {
        if (this.entries.length === 0) {
            window.showNotification('❌ No data to export for Tableau!', 'error');
            return;
        }

        // Create comprehensive CSV with all metrics
        const headers = [
            'Date',
            'Day_of_Week',
            'Sleep_Hours',
            'Exercise_Minutes',
            'Work_Hours',
            'Screen_Hours',
            'Social_Hours',
            'Stress_Level',
            'Happiness_Level',
            'Wellness_Score',
            'Week_Number',
            'Month',
            'Year'
        ];

        const rows = this.entries.map(entry => {
            const date = new Date(entry.date);
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            
            // Calculate wellness score (0-100)
            const wellnessScore = this.calculateWellnessScore(entry);
            
            // Get week number
            const weekNumber = this.getWeekNumber(date);

            return [
                entry.date,
                dayNames[date.getDay()],
                entry.sleep,
                entry.exercise,
                entry.work,
                entry.screen,
                entry.social,
                entry.stress,
                entry.happiness,
                wellnessScore,
                weekNumber,
                monthNames[date.getMonth()],
                date.getFullYear()
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        
        // Download file
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `happylife_tableau_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.showNotification('📊 Tableau-ready CSV exported!', 'success');
        
        // Show instructions
        this.showTableauInstructions();
    }

    // Calculate wellness score
    calculateWellnessScore(entry) {
        let score = 0;
        
        // Sleep (0-25 points)
        const sleep = parseFloat(entry.sleep);
        if (sleep >= 7 && sleep <= 9) score += 25;
        else if (sleep >= 6 && sleep <= 10) score += 15;
        else score += 5;
        
        // Exercise (0-20 points)
        const exercise = parseFloat(entry.exercise);
        if (exercise >= 30) score += 20;
        else if (exercise >= 15) score += 10;
        else score += exercise / 3;
        
        // Stress (0-20 points) - lower is better
        const stress = parseFloat(entry.stress);
        score += (10 - stress) * 2;
        
        // Happiness (0-25 points)
        const happiness = parseFloat(entry.happiness);
        score += happiness * 2.5;
        
        // Screen time penalty (0-10 points) - lower is better
        const screen = parseFloat(entry.screen);
        if (screen <= 4) score += 10;
        else if (screen <= 6) score += 5;
        else score += Math.max(0, 10 - (screen - 6));
        
        return Math.round(score);
    }

    // Get week number
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    // Show Tableau upload instructions
    showTableauInstructions() {
    const modal = document.createElement('div');
    modal.className = 'loading-overlay show';
    modal.innerHTML = `
        <div class="loading-spinner" style="max-width: 700px; max-height: 90vh; overflow-y: auto; position: relative;">
            <button class="modal-close-btn" onclick="this.closest('.loading-overlay').remove()">
                <i class="fa-solid fa-xmark"></i>
            </button>
            <div style="font-size: 60px; margin-bottom: 20px;">📊</div>
            <h2 style="color: #d946ef; margin-bottom: 20px;">Tableau Public Setup Guide</h2>
            
            <div style="text-align: left; background: rgba(217, 70, 239, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #d946ef; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                    <span style="background: #d946ef; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px;">1</span>
                    Create Tableau Public Account (FREE)
                </h3>
                <ul style="color: var(--text-secondary); line-height: 1.8; margin-left: 40px;">
                    <li>Go to <a href="https://public.tableau.com" target="_blank" style="color: #d946ef; font-weight: 600;">public.tableau.com</a></li>
                    <li>Click "Sign Up" (100% Free, no credit card needed!)</li>
                    <li>Download Tableau Public Desktop application</li>
                </ul>
            </div>

            <div style="text-align: left; background: rgba(59, 130, 246, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #3b82f6; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                    <span style="background: #3b82f6; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px;">2</span>
                    Import Your Data
                </h3>
                <ul style="color: var(--text-secondary); line-height: 1.8; margin-left: 40px;">
                    <li>Open Tableau Public Desktop</li>
                    <li>Click "Connect" → "Text file"</li>
                    <li>Select the CSV file you just downloaded</li>
                    <li>Your data will load automatically!</li>
                </ul>
            </div>

            <div style="text-align: left; background: rgba(16, 185, 129, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #10b981; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                    <span style="background: #10b981; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px;">3</span>
                    Create Amazing Visualizations
                </h3>
                <div style="color: var(--text-secondary); line-height: 1.8; margin-left: 40px;">
                    <p style="margin-bottom: 10px;"><strong>Recommended Charts:</strong></p>
                    <ul>
                        <li>📈 <strong>Happiness Trend:</strong> Line chart (Date vs Happiness_Level)</li>
                        <li>🎯 <strong>Wellness Score:</strong> Area chart (Date vs Wellness_Score)</li>
                        <li>📊 <strong>Weekly Heatmap:</strong> Day_of_Week vs Week_Number (color by Happiness)</li>
                        <li>🔄 <strong>Correlation Matrix:</strong> All metrics vs Happiness_Level</li>
                        <li>📅 <strong>Monthly Summary:</strong> Bar chart by Month</li>
                    </ul>
                </div>
            </div>

            <div style="text-align: left; background: rgba(245, 158, 11, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #f59e0b; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                    <span style="background: #f59e0b; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px;">4</span>
                    Publish & Embed
                </h3>
                <ul style="color: var(--text-secondary); line-height: 1.8; margin-left: 40px;">
                    <li>Click "File" → "Save to Tableau Public"</li>
                    <li>After publishing, click the "Share" button</li>
                    <li>Copy the <strong>Embed Code</strong></li>
                    <li>Paste it in your HappyLife Tracker!</li>
                </ul>
            </div>

            <div style="background: linear-gradient(135deg, rgba(217, 70, 239, 0.1), rgba(236, 72, 153, 0.1)); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h4 style="color: var(--text-primary); margin-bottom: 10px;">💡 Pro Tips:</h4>
                <ul style="color: var(--text-secondary); line-height: 1.8;">
                    <li>Use filters for Month and Day_of_Week for interactivity</li>
                    <li>Create a dashboard combining multiple visualizations</li>
                    <li>Use color gradients based on Wellness_Score</li>
                    <li>Add trend lines to see patterns over time</li>
                </ul>
            </div>

            <div style="display: flex; gap: 15px; justify-content: center; margin-top: 25px;">
                <button onclick="this.closest('.loading-overlay').remove()" 
                    style="padding: 12px 30px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">
                    Got It! ✨
                </button>
                <a href="https://public.tableau.com" target="_blank"
                    style="padding: 12px 30px; background: #3b82f6; color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em; text-decoration: none; display: inline-block;">
                    Go to Tableau Public →
                </a>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}
    // Create embed section for Tableau visualizations
    createEmbedSection() {
        return `
            <div class="tableau-embed-section" style="background: var(--bg-card-hover); padding: 30px; border-radius: 20px; border: 2px solid var(--border-color); margin: 30px 0;">
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
                    <div style="font-size: 40px;">📊</div>
                    <div style="flex: 1;">
                        <h3 style="color: var(--text-primary); margin-bottom: 5px;">Tableau Visualizations</h3>
                        <p style="color: var(--text-secondary); font-size: 0.95em;">Embed your Tableau Public dashboard here</p>
                    </div>
                    <button onclick="window.tableauIntegration.showEmbedInstructions()" 
                        style="background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600;">
                        📝 How to Embed
                    </button>
                </div>

                <div id="tableauEmbedContainer" style="min-height: 200px; border: 2px dashed var(--border-color); border-radius: 15px; padding: 20px; text-align: center;">
                    <div style="padding: 40px;">
                        <div style="font-size: 60px; margin-bottom: 15px;">📈</div>
                        <h4 style="color: var(--text-primary); margin-bottom: 10px;">No Tableau Dashboard Yet</h4>
                        <p style="color: var(--text-secondary); margin-bottom: 20px;">
                            Create stunning visualizations with Tableau Public (FREE) and embed them here!
                        </p>
                        <button onclick="window.tableauIntegration.exportForTableau()" 
                            style="background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; border: none; padding: 12px 24px; border-radius: 10px; cursor: pointer; font-weight: 600; margin-right: 10px;">
                            📥 Export Data for Tableau
                        </button>
                        <button onclick="window.tableauIntegration.showEmbedInstructions()" 
                            style="background: transparent; color: var(--text-primary); border: 2px solid var(--border-color); padding: 12px 24px; border-radius: 10px; cursor: pointer; font-weight: 600;">
                            ℹ️ Setup Guide
                        </button>
                    </div>
                </div>

                <div style="background: rgba(59, 130, 246, 0.05); padding: 15px; border-radius: 10px; margin-top: 20px; border-left: 4px solid #3b82f6;">
                    <p style="color: var(--text-secondary); font-size: 0.9em; line-height: 1.6;">
                        <strong style="color: #3b82f6;">📌 Quick Tip:</strong> After publishing your dashboard on Tableau Public, 
                        click the Share button and copy the embed code. You can paste it directly into the container above!
                    </p>
                </div>
            </div>
        `;
    }

    // Show embed instructions
    showEmbedInstructions() {
        const modal = document.createElement('div');
        modal.className = 'loading-overlay show';
        modal.innerHTML = `
            <div class="loading-spinner" style="max-width: 600px;">
                <div style="font-size: 60px; margin-bottom: 20px;">🎨</div>
                <h2 style="color: #d946ef; margin-bottom: 20px;">How to Embed Your Tableau Dashboard</h2>
                
                <div style="text-align: left;">
                    <div style="background: rgba(217, 70, 239, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 15px;">
                        <h4 style="color: #d946ef; margin-bottom: 10px;">Step 1: Get Your Embed Code</h4>
                        <p style="color: var(--text-secondary); line-height: 1.6;">
                            1. Go to your published dashboard on Tableau Public<br>
                            2. Click the <strong>"Share"</strong> button<br>
                            3. Copy the <strong>Embed Code</strong> (looks like: &lt;div class='tableauPlaceholder'...&gt;)
                        </p>
                    </div>

                    <div style="background: rgba(59, 130, 246, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 15px;">
                        <h4 style="color: #3b82f6; margin-bottom: 10px;">Step 2: Add to Your Site</h4>
                        <p style="color: var(--text-secondary); line-height: 1.6;">
                            1. Open <code style="background: rgba(0,0,0,0.1); padding: 2px 6px; border-radius: 4px;">index.php</code><br>
                            2. Find the Insights section<br>
                            3. Paste your embed code in the <strong>tableauEmbedContainer</strong> div<br>
                            4. Save and refresh your page!
                        </p>
                    </div>

                    <div style="background: rgba(16, 185, 129, 0.05); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                        <h4 style="color: #10b981; margin-bottom: 10px;">Example Embed Code:</h4>
                        <pre style="background: rgba(0,0,0,0.05); padding: 15px; border-radius: 10px; overflow-x: auto; font-size: 0.85em; color: var(--text-primary);">&lt;div class='tableauPlaceholder' style='width: 100%; height: 827px;'&gt;
  &lt;iframe src='https://public.tableau.com/...'&gt;&lt;/iframe&gt;
&lt;/div&gt;</pre>
                    </div>
                </div>

                <button onclick="this.closest('.loading-overlay').remove()" 
                    style="padding: 12px 30px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1em;">
                    Got It! ✨
                </button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Generate sample Tableau workbook ideas
    getVisualizationIdeas() {
        return `
            <div style="background: var(--bg-card-hover); padding: 25px; border-radius: 20px; border: 2px solid var(--border-color); margin: 20px 0;">
                <h3 style="color: var(--text-primary); margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                    <i class="fa-solid fa-lightbulb" style="color: #f59e0b;"></i>
                    Visualization Ideas for Tableau
                </h3>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">
                    <div style="background: rgba(217, 70, 239, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #d946ef;">
                        <h4 style="color: #d946ef; margin-bottom: 8px;">📈 Happiness Timeline</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            Line chart showing your happiness journey over time with trend lines
                        </p>
                    </div>

                    <div style="background: rgba(59, 130, 246, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #3b82f6;">
                        <h4 style="color: #3b82f6; margin-bottom: 8px;">🗓️ Weekly Heatmap</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            See which days of the week are your happiest with color-coded heat map
                        </p>
                    </div>

                    <div style="background: rgba(16, 185, 129, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #10b981;">
                        <h4 style="color: #10b981; margin-bottom: 8px;">🎯 Wellness Score</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            Overall wellness metric combining all your health factors
                        </p>
                    </div>

                    <div style="background: rgba(245, 158, 11, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #f59e0b;">
                        <h4 style="color: #f59e0b; margin-bottom: 8px;">🔄 Correlation Analysis</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            Discover relationships between sleep, exercise, and happiness
                        </p>
                    </div>

                    <div style="background: rgba(236, 72, 153, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #ec4899;">
                        <h4 style="color: #ec4899; margin-bottom: 8px;">📊 Monthly Comparison</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            Compare different months to see your progress and patterns
                        </p>
                    </div>

                    <div style="background: rgba(168, 85, 247, 0.05); padding: 15px; border-radius: 12px; border-left: 4px solid #a855f7;">
                        <h4 style="color: #a855f7; margin-bottom: 8px;">⚡ Activity Dashboard</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9em;">
                            Interactive dashboard showing all activities and their impacts
                        </p>
                    </div>
                </div>

                <div style="margin-top: 20px; padding: 15px; background: rgba(217, 70, 239, 0.05); border-radius: 10px;">
                    <p style="color: var(--text-secondary); font-size: 0.9em; line-height: 1.6;">
                        <strong style="color: #d946ef;">💡 Pro Tip:</strong> Create a comprehensive dashboard combining 3-4 of these visualizations. 
                        Add filters for date ranges and interactive elements to make it engaging!
                    </p>
                </div>
            </div>
        `;
    }
}

// Make available globally
window.TableauIntegration = TableauIntegration;
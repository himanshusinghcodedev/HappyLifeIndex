// Enhanced Data Export System with PDF Support
class ExportSystem {
    constructor(entries, username) {
        this.entries = entries;
        this.username = username;
    }

    exportToCSV() {
        if (this.entries.length === 0) {
            window.showNotification('❌ No data to export!', 'error');
            return;
        }

        const headers = ['Date', 'Sleep (h)', 'Exercise (min)', 'Work (h)', 'Screen (h)', 'Social (h)', 'Stress (1-10)', 'Happiness (1-10)', 'Notes'];
        
        const rows = this.entries.map(entry => {
            return [
                entry.date,
                entry.sleep,
                entry.exercise,
                entry.work,
                entry.screen,
                entry.social,
                entry.stress,
                entry.happiness,
                `"${(entry.notes || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        this.downloadFile(blob, `happylife_data_${this.username}_${this.getDateStamp()}.csv`);

        window.showNotification('📥 CSV exported successfully!', 'success');
    }

    exportToJSON() {
        if (this.entries.length === 0) {
            window.showNotification('❌ No data to export!', 'error');
            return;
        }

        const avgHappiness = (this.entries.reduce((a, b) => a + parseFloat(b.happiness), 0) / this.entries.length).toFixed(2);
        const avgStress = (this.entries.reduce((a, b) => a + parseFloat(b.stress), 0) / this.entries.length).toFixed(2);
        const avgSleep = (this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length).toFixed(2);
        
        const jsonData = {
            username: this.username,
            exportDate: new Date().toISOString(),
            totalEntries: this.entries.length,
            summary: {
                averageHappiness: parseFloat(avgHappiness),
                averageStress: parseFloat(avgStress),
                averageSleep: parseFloat(avgSleep)
            },
            entries: this.entries
        };

        const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
        this.downloadFile(blob, `happylife_data_${this.username}_${this.getDateStamp()}.json`);

        window.showNotification('📥 JSON exported successfully!', 'success');
    }

    async exportToPDF() {
        if (this.entries.length === 0) {
            window.showNotification('❌ No data to export!', 'error');
            return;
        }

        window.showLoading(true);

        try {
            // Load jsPDF library dynamically
            if (typeof window.jspdf === 'undefined') {
                await this.loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Title
            doc.setFontSize(22);
            doc.setTextColor(217, 70, 239);
            doc.text('HappyLife Tracker Report', 105, 20, { align: 'center' });

            // User info
            doc.setFontSize(12);
            doc.setTextColor(100, 100, 100);
            doc.text(`User: ${this.username}`, 20, 35);
            doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 42);
            doc.text(`Total Entries: ${this.entries.length}`, 20, 49);

            // Summary Statistics
            const avgHappiness = (this.entries.reduce((a, b) => a + parseFloat(b.happiness), 0) / this.entries.length).toFixed(1);
            const avgStress = (this.entries.reduce((a, b) => a + parseFloat(b.stress), 0) / this.entries.length).toFixed(1);
            const avgSleep = (this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length).toFixed(1);
            const totalExercise = this.entries.reduce((a, b) => a + parseFloat(b.exercise), 0);

            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            doc.text('Summary Statistics', 20, 60);

            doc.setFontSize(11);
            doc.text(`Average Happiness: ${avgHappiness}/10`, 30, 70);
            doc.text(`Average Stress: ${avgStress}/10`, 30, 77);
            doc.text(`Average Sleep: ${avgSleep} hours`, 30, 84);
            doc.text(`Total Exercise: ${totalExercise} minutes`, 30, 91);

            // Recent Entries Table
            let yPos = 105;
            doc.setFontSize(14);
            doc.text('Recent Entries (Latest 10)', 20, yPos);
            yPos += 10;

            doc.setFontSize(9);
            const recentEntries = this.entries.slice(0, 10);
            
            // Table headers
            doc.setFillColor(217, 70, 239);
            doc.setTextColor(255, 255, 255);
            doc.rect(20, yPos - 5, 170, 8, 'F');
            doc.text('Date', 25, yPos);
            doc.text('Sleep', 50, yPos);
            doc.text('Exercise', 70, yPos);
            doc.text('Stress', 100, yPos);
            doc.text('Happiness', 125, yPos);
            yPos += 10;

            // Table rows
            doc.setTextColor(0, 0, 0);
            recentEntries.forEach((entry, index) => {
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                }
                
                if (index % 2 === 0) {
                    doc.setFillColor(245, 245, 245);
                    doc.rect(20, yPos - 5, 170, 8, 'F');
                }

                doc.text(entry.date, 25, yPos);
                doc.text(`${entry.sleep}h`, 50, yPos);
                doc.text(`${entry.exercise}m`, 70, yPos);
                doc.text(`${entry.stress}/10`, 100, yPos);
                doc.text(`${entry.happiness}/10`, 125, yPos);
                yPos += 8;
            });

            // Add notes section if there are entries with notes
            const entriesWithNotes = this.entries.filter(e => e.notes && e.notes.trim().length > 0);
            if (entriesWithNotes.length > 0) {
                if (yPos > 220) {
                    doc.addPage();
                    yPos = 20;
                } else {
                    yPos += 15;
                }

                doc.setFontSize(14);
                doc.setTextColor(0, 0, 0);
                doc.text('Journal Notes', 20, yPos);
                yPos += 10;

                doc.setFontSize(9);
                entriesWithNotes.slice(0, 5).forEach((entry, index) => {
                    if (yPos > 260) {
                        doc.addPage();
                        yPos = 20;
                    }

                    doc.setFontSize(10);
                    doc.setTextColor(217, 70, 239);
                    doc.text(`${entry.date}:`, 25, yPos);
                    yPos += 7;

                    doc.setFontSize(9);
                    doc.setTextColor(60, 60, 60);
                    
                    // Split long notes into multiple lines
                    const noteLines = doc.splitTextToSize(entry.notes, 160);
                    noteLines.slice(0, 3).forEach(line => {
                        if (yPos > 270) {
                            doc.addPage();
                            yPos = 20;
                        }
                        doc.text(line, 30, yPos);
                        yPos += 5;
                    });
                    yPos += 5;
                });
            }

            // Save PDF
            doc.save(`happylife_report_${this.username}_${this.getDateStamp()}.pdf`);
            
            window.showLoading(false);
            window.showNotification('📄 PDF exported successfully!', 'success');
        } catch (error) {
            window.showLoading(false);
            window.showNotification('❌ PDF export failed: ' + error.message, 'error');
            console.error('PDF Export Error:', error);
        }
    }

    generateShareableSummary() {
        if (this.entries.length === 0) {
            window.showNotification('❌ No data to share!', 'error');
            return;
        }

        const avgHappiness = (this.entries.reduce((a, b) => a + parseFloat(b.happiness), 0) / this.entries.length).toFixed(1);
        const avgStress = (this.entries.reduce((a, b) => a + parseFloat(b.stress), 0) / this.entries.length).toFixed(1);
        const avgSleep = (this.entries.reduce((a, b) => a + parseFloat(b.sleep), 0) / this.entries.length).toFixed(1);
        const totalExercise = this.entries.reduce((a, b) => a + parseFloat(b.exercise), 0);

        const summary = `🌟 My HappyLife Summary 🌟

📊 ${this.entries.length} days tracked
😊 Happiness: ${avgHappiness}/10
😰 Stress: ${avgStress}/10
😴 Sleep: ${avgSleep}h avg
🏋️ Total Exercise: ${totalExercise} minutes

Keep tracking your happiness journey! 💖`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summary).then(() => {
                window.showNotification('📋 Summary copied to clipboard!', 'success');
            }).catch(() => {
                this.fallbackCopyToClipboard(summary);
            });
        } else {
            this.fallbackCopyToClipboard(summary);
        }
    }

    fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            window.showNotification('📋 Summary copied!', 'success');
        } catch (err) {
            window.showNotification('❌ Failed to copy', 'error');
        }
        
        document.body.removeChild(textArea);
    }

    // Helper: Load external script
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Helper: Download file
    downloadFile(blob, filename) {
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // Helper: Get date stamp
    getDateStamp() {
        return new Date().toISOString().split('T')[0];
    }
}

window.ExportSystem = ExportSystem;
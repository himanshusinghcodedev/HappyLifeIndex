<?php
session_start();

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$username = $_SESSION['username'];
$user_id = $_SESSION['user_id'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lifestyle & Happiness Tracker</title>
    <link rel="stylesheet" href="index.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js"></script>
</head>
<body>
    <div class="bodySection">
        <div class="nav">
            <h1><i class="fa-regular fa-heart"></i> HappyLife Index</h1>
            <p>The Science of Happiness Through Data</p>
            <div class="user-info">
                <span>Welcome, <?php echo htmlspecialchars($username); ?>!</span>
                <button class="theme-toggle-btn" onclick="toggleTheme()">
                    <i class="fa-solid fa-sun"></i>
                    <i class="fa-solid fa-moon"></i>
                </button>
                <a href="logout.php">
                    <i class="fa-solid fa-right-from-bracket"></i> Logout
                </a>
            </div>
           <div class="btnSection">
    <input type="button" value="Dashboard" class="Dash">
    <input type="button" value="New Entry" class="Entry">
    <input type="button" value="Insights" class="Insight">
    <input type="button" value="Goals" class="Goals">
    <input type="button" value="Achievements" class="Achievements">
    <input type="button" value="Friends" class="Friends">
    <input type="button" value="Chat" class="Chat">
    </div>
        </div>
        
        <!-- Dashboard -->
        <div class="midBody1">
            <div class="smile"><i class="fa-regular fa-face-smile"></i></div>
            <p class="No">No Data Yet</p>
            <p class="extra">Start tracking your lifestyle to see insights</p>
            <input type="button" value="Add Your First Entry" class="btnEntry">
            <div id="entriesList"></div>
        </div> 
        
        <!-- Entry Form -->
        <div class="midBody2">
            <h2><i class="fa-regular fa-calendar"></i> Daily Entry</h2>
            
            <div class="entry-input-card">
                <b>📅 Date</b>
                <input type="date" id="entryDate">
            </div>
            
            <div class="entry-input-card">
                <b><i class="fa-regular fa-moon"></i> Sleep (hours): <span class="sleepVal">8 h</span></b>
                <input type="range" class="rangeSlider" data-label="sleep" min="0" max="24" value="8" step="0.5">
            </div>
            
            <div class="entry-input-card">
                <b><i class="fa-solid fa-dumbbell"></i> Exercise (minutes): <span class="sleepVal">30 min</span></b>
                <input type="range" class="rangeSlider" data-label="exercise" min="0" max="180" value="30" step="5">
            </div>
            
            <div class="entry-input-card">
                <b><i class="fa-solid fa-briefcase"></i> Work (hours): <span class="sleepVal">8 h</span></b>
                <input type="range" class="rangeSlider" data-label="work" min="0" max="24" value="8" step="0.5">
            </div>
            
            <div class="entry-input-card">
                <b><i class="fa-solid fa-mobile"></i> Screen Time (hours): <span class="sleepVal">4 h</span></b>
                <input type="range" class="rangeSlider" data-label="screen" min="0" max="24" value="4" step="0.5">
            </div>
            
            <div class="entry-input-card">
                <b><i class="fa-solid fa-handshake"></i> Social Time (hours): <span class="sleepVal">2 h</span></b>
                <input type="range" class="rangeSlider" data-label="social" min="0" max="24" value="2" step="0.5">
            </div>

            <!-- Mood Selector -->
            <div class="entry-input-card" style="background: linear-gradient(135deg, rgba(217, 70, 239, 0.08), rgba(236, 72, 153, 0.08)); border: 2px solid rgba(217, 70, 239, 0.3);">
                <b><i class="fa-solid fa-face-smile-beam" style="color: #d946ef;"></i> How are you feeling today?</b>
                <p style="color: var(--text-secondary); font-size: 0.9em; margin: 8px 0 15px 0;">Select the emoji that best describes your mood</p>
                <div id="moodSelectorContainer"></div>
            </div>

            <div id="contextualQuestionsContainer" style="display: none;"></div>
            <div id="recommendationsContainer" style="display: none;"></div>
            
            <!-- Notes Field -->
            <div class="entry-input-card">
                <b><i class="fa-solid fa-pen"></i> Notes (Optional)</b>
                <textarea id="entryNotes" placeholder="How was your day? Any thoughts or reflections..." rows="4" style="width: 100%; padding: 12px; border: 2px solid var(--border-color); border-radius: 12px; font-family: 'Poppins', sans-serif; font-size: 0.95em; resize: vertical; margin-top: 8px; background: var(--bg-card); color: var(--text-primary);"></textarea>
            </div>
            
            <input type="button" value="💾 Save Entry" class="btnSave">
        </div>
        
        <!-- Insights -->
        <div class="midBody3">
            <div id="insightsContent">
                <div class="no-data">
                    <div class="brain"><i class="fa-solid fa-brain"></i></div>
                    <h2>Not Enough Data</h2>
                    <p>Add at least 3 entries to see insights</p>
                </div>
            </div>
        </div>

        <!-- Goals -->
        <div class="midBody4" style="display: none;">
            <div id="goalsContent">
                <h2><i class="fa-solid fa-bullseye"></i> Your Goals</h2>
                <div class="goals-container">
                    <div class="goals-grid" id="goalsGrid"></div>
                </div>
            </div>
        </div>

        <!-- Achievements -->
        <div class="midBody5" style="display: none;">
            <div id="achievementsContent">
                <h2><i class="fa-solid fa-trophy"></i> Your Achievements</h2>
                <div class="achievements-container">
                    <div class="achievements-grid" id="achievementsGrid"></div>
                </div>
            </div>
        </div>

        <!-- Friends -->
        <!-- Friends -->
<div class="midBody-friends" style="display: none;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
        <h2 style="margin: 0; color: var(--text-primary); display: flex; align-items: center; gap: 10px;">
            <i class="fa-solid fa-user-group"></i> Friends
        </h2>
        <button id="addFriendBtn" style="background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600;">
            <i class="fa-solid fa-user-plus"></i> Add Friend
        </button>
    </div>
    <div id="friendsListContainer"></div>
</div>
        <!-- Chat -->
        <div class="midBody6" style="display: none;">
            <div id="chatMainContainer"></div>
        </div>
    </div>
    
    <script>
        const userId = <?php echo $user_id; ?>;
        const username = '<?php echo htmlspecialchars($username); ?>';
        window.userId = userId;
    </script>

    <!-- Load all scripts -->
    <script src="EmotionTracker.js"></script>
    <script src="analytics.js"></script>
    <script src="Achievemnt_System.js"></script>
    <script src="GoalsSystem.js"></script>
    <script src="SmartInsightsEngine.js"></script>
    <script src="TableauIntegration.js"></script>
    <script src="DataExport.js"></script>
    <script src="FriendsSystem.js"></script>
    <script src="ChatSystem.js"></script>
    <script src="script.js"></script>

    
</body>
</html>
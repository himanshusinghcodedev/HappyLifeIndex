<?php
// ============================================
// ai_chat.php - Simple AI responses
// ============================================
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$message = strtolower(trim($_POST['message'] ?? ''));

// Get user's data for context
$sql = "SELECT * FROM daily_entries WHERE user_id = ? ORDER BY entry_date DESC LIMIT 7";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$entries = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Simple pattern matching responses
$reply = '';

if (strpos($message, 'happiness') !== false || strpos($message, 'happy') !== false) {
    if (count($entries) > 0) {
        $avg = array_sum(array_column($entries, 'happiness_level')) / count($entries);
        $reply = "Your average happiness over the last " . count($entries) . " days is " . round($avg, 1) . "/10. ";
        if ($avg >= 8) {
            $reply .= "You're doing amazingly well! Keep up the great work! 🌟";
        } elseif ($avg >= 6) {
            $reply .= "You're doing well! Consider what activities boost your mood the most. 😊";
        } else {
            $reply .= "I notice you might be going through a tough time. Remember, it's okay to seek support. 💙";
        }
    } else {
        $reply = "Start tracking your daily entries and I can give you insights about your happiness! 📊";
    }
} elseif (strpos($message, 'stress') !== false) {
    if (count($entries) > 0) {
        $avg = array_sum(array_column($entries, 'stress_level')) / count($entries);
        $reply = "Your stress level averages " . round($avg, 1) . "/10. ";
        if ($avg <= 3) {
            $reply .= "Great job managing stress! ✨";
        } elseif ($avg <= 6) {
            $reply .= "Try meditation, exercise, or talking to friends to manage stress better. 🧘";
        } else {
            $reply .= "Your stress seems high. Consider professional support or stress management techniques. 💆";
        }
    } else {
        $reply = "Track your stress levels daily so I can help you manage them better!";
    }
} elseif (strpos($message, 'sleep') !== false) {
    if (count($entries) > 0) {
        $avg = array_sum(array_column($entries, 'sleep_hours')) / count($entries);
        $reply = "You're averaging " . round($avg, 1) . " hours of sleep. ";
        if ($avg >= 7 && $avg <= 9) {
            $reply .= "Perfect! That's the ideal range. 😴";
        } elseif ($avg < 7) {
            $reply .= "Try to get more sleep! Aim for 7-9 hours for optimal health. 🌙";
        } else {
            $reply .= "You might be oversleeping. 7-9 hours is ideal. ⏰";
        }
    } else {
        $reply = "Start logging your sleep hours and I'll help optimize them!";
    }
} elseif (strpos($message, 'exercise') !== false || strpos($message, 'workout') !== false) {
    if (count($entries) > 0) {
        $total = array_sum(array_column($entries, 'exercise_minutes'));
        $reply = "You've exercised " . $total . " minutes in the last " . count($entries) . " days. ";
        if ($total >= 150) {
            $reply .= "Excellent! You're meeting the recommended weekly exercise goal! 💪";
        } else {
            $reply .= "Try to aim for 150+ minutes per week for optimal health! 🏃";
        }
    } else {
        $reply = "Start tracking your exercise and I'll cheer you on! 🎯";
    }
} elseif (strpos($message, 'motivate') !== false || strpos($message, 'motivation') !== false) {
    $motivations = [
        "You're doing great! Every small step counts. 🌟",
        "Remember why you started. You've got this! 💪",
        "Progress, not perfection. Keep moving forward! 🚀",
        "Your wellness journey is unique and valuable. Stay strong! ❤️",
        "Today is a new opportunity to prioritize yourself! ✨"
    ];
    $reply = $motivations[array_rand($motivations)];
} elseif (strpos($message, 'tip') !== false || strpos($message, 'advice') !== false) {
    $tips = [
        "Try the 5-4-3-2-1 grounding technique when feeling stressed: Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. 🧘",
        "Take a 10-minute walk outside. Nature and movement boost mood naturally! 🌳",
        "Practice gratitude: Write down 3 things you're thankful for today. 📝",
        "Stay hydrated! Drinking water improves energy and focus. 💧",
        "Connect with a friend or loved one. Social connection is vital for wellbeing. 💬"
    ];
    $reply = $tips[array_rand($tips)];
} elseif (strpos($message, 'hello') !== false || strpos($message, 'hi ') !== false) {
    $reply = "Hello! I'm your wellness AI assistant. How can I help you today? 😊";
} elseif (strpos($message, 'thank') !== false) {
    $reply = "You're very welcome! I'm here to support your wellness journey. 💙";
} else {
    $reply = "I'm here to help with your wellness journey! Ask me about your happiness, stress, sleep, exercise, or request tips and motivation. 🌟";
}

// Save AI response to database
$sql = "INSERT INTO chat_messages (sender_id, receiver_id, chat_type, message) 
        VALUES (0, ?, 'ai', ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("is", $user_id, $reply);
$stmt->execute();

echo json_encode(['success' => true, 'reply' => $reply])
?>
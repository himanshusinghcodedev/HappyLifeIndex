<?php
    session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$unique_id = trim($_POST['unique_id'] ?? '');

if (empty($unique_id)) {
    echo json_encode(['success' => false, 'message' => 'Unique ID required']);
    exit;
}

// Find user by unique_id
$sql = "SELECT id, username FROM users WHERE unique_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $unique_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'User not found']);
    exit;
}

$friend = $result->fetch_assoc();
$friend_id = $friend['id'];

// Check if already friends or request exists
$sql = "SELECT id, status FROM friends 
        WHERE (user_id = ? AND friend_id = ?) 
        OR (user_id = ? AND friend_id = ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("iiii", $user_id, $friend_id, $friend_id, $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $existing = $result->fetch_assoc();
    if ($existing['status'] === 'accepted') {
        echo json_encode(['success' => false, 'message' => 'Already friends']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Request already sent']);
    }
    exit;
}

// Create friend request
$sql = "INSERT INTO friends (user_id, friend_id, status) VALUES (?, ?, 'pending')";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $user_id, $friend_id);

if ($stmt->execute()) {
    // Create notification
    $notif_sql = "INSERT INTO notifications (user_id, type, title, message) 
                  VALUES (?, 'friend_request', 'New Friend Request', ?)";
    $notif_stmt = $conn->prepare($notif_sql);
    $msg = $_SESSION['username'] . " wants to be your friend!";
    $notif_stmt->bind_param("is", $friend_id, $msg);
    $notif_stmt->execute();
    
    echo json_encode([
        'success' => true,
        'message' => 'Friend request sent!',
        'username' => $friend['username']
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to send request']);
}

?>
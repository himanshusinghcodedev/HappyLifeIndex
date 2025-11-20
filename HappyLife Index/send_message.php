<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$sender_id = $_SESSION['user_id'];
$message = trim($_POST['message'] ?? '');
$chat_type = $_POST['chat_type'] ?? 'ai';
$receiver_id = isset($_POST['receiver_id']) ? intval($_POST['receiver_id']) : null;

if (empty($message)) {
    echo json_encode(['success' => false, 'message' => 'Message cannot be empty']);
    exit;
}

$sql = "INSERT INTO chat_messages (sender_id, receiver_id, chat_type, message) 
        VALUES (?, ?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("iiss", $sender_id, $receiver_id, $chat_type, $message);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message_id' => $stmt->insert_id]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to send message']);
}

?>
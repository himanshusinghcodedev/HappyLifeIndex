<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$chat_type = $_POST['chat_type'] ?? 'ai';
$friend_id = isset($_POST['friend_id']) ? intval($_POST['friend_id']) : null;

if ($chat_type === 'ai') {
    $sql = "SELECT sender_id, message, created_at, 
            CASE WHEN sender_id = ? THEN 'me' ELSE 'ai' END as sender
            FROM chat_messages 
            WHERE sender_id = ? AND chat_type = 'ai'
            ORDER BY created_at ASC LIMIT 100";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $user_id, $user_id);
} else {
    $sql = "SELECT sender_id, receiver_id, message, created_at,
            CASE WHEN sender_id = ? THEN 'me' ELSE 'friend' END as sender
            FROM chat_messages 
            WHERE chat_type = 'friend' 
            AND ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
            ORDER BY created_at ASC LIMIT 100";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("iiiii", $user_id, $user_id, $friend_id, $friend_id, $user_id);
}

$stmt->execute();
$result = $stmt->get_result();
$messages = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode(['success' => true, 'messages' => $messages]);

?>
<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

$sql = "SELECT DISTINCT 
        CASE 
            WHEN cm.sender_id = ? THEN cm.receiver_id 
            ELSE cm.sender_id 
        END as friend_id,
        u.username as friend_name,
        MAX(cm.created_at) as last_message_time,
        (SELECT message FROM chat_messages WHERE 
         (sender_id = friend_id AND receiver_id = ?) OR 
         (sender_id = ? AND receiver_id = friend_id)
         ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM chat_messages WHERE 
         sender_id = friend_id AND receiver_id = ? AND read_at IS NULL) as unread_count
        FROM chat_messages cm
        JOIN users u ON (u.id = CASE WHEN cm.sender_id = ? THEN cm.receiver_id ELSE cm.sender_id END)
        WHERE cm.chat_type = 'friend' 
        AND (cm.sender_id = ? OR cm.receiver_id = ?)
        GROUP BY friend_id, u.username
        ORDER BY last_message_time DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("iiiiiii", $user_id, $user_id, $user_id, $user_id, $user_id, $user_id, $user_id);
$stmt->execute();
$result = $stmt->get_result();
$chats = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode(['success' => true, 'chats' => $chats]);
?>
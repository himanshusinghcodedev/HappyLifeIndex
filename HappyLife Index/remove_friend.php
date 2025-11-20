<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$friendship_id = intval($_POST['friendship_id'] ?? 0);

$sql = "DELETE FROM friends WHERE id = ? AND (user_id = ? OR friend_id = ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("iii", $friendship_id, $user_id, $user_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Friend removed']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to remove friend']);
}
?>
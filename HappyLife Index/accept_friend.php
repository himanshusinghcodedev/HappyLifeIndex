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

$sql = "UPDATE friends SET status = 'accepted', accepted_at = NOW() 
        WHERE id = ? AND friend_id = ? AND status = 'pending'";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $friendship_id, $user_id);

if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Friend request accepted!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to accept request']);
}
?>
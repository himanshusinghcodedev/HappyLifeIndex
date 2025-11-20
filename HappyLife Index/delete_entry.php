<?php
header('Content-Type: application/json');
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$entry_id = intval($_POST['entry_id']);
$user_id = intval($_SESSION['user_id']);

$sql = "DELETE FROM daily_entries WHERE id = ? AND user_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $entry_id, $user_id);

if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => '🗑️ Entry deleted!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Delete failed']);
}
?>
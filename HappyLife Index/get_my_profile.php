<?php
// ============================================
// get_my_profile.php
// ============================================
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$sql = "SELECT unique_id, username FROM users WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        'success' => true,
        'unique_id' => $row['unique_id'],
        'username' => $row['username']
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'User not found']);
}

<?php
error_reporting(0);
ini_set('display_errors', 0);
ob_start();
session_start();
require_once 'config.php';
ob_end_clean();

header('Content-Type: application/json');

if (isset($GLOBALS['db_connect_error']) || !$conn) {
    echo json_encode(['success' => false, 'message' => 'Database error', 'friends' => [], 'pending' => []]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in', 'friends' => [], 'pending' => []]);
    exit;
}

$user_id = $_SESSION['user_id'];

try {
    $sql = "SELECT f.id as friendship_id, u.id as user_id, u.username, u.unique_id 
            FROM friends f 
            JOIN users u ON (f.friend_id = u.id) 
            WHERE f.user_id = ? AND f.status = 'accepted'
            UNION
            SELECT f.id as friendship_id, u.id as user_id, u.username, u.unique_id 
            FROM friends f 
            JOIN users u ON (f.user_id = u.id) 
            WHERE f.friend_id = ? AND f.status = 'accepted'
            ORDER BY username";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Query failed');
    
    $stmt->bind_param("ii", $user_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $friends = $result->fetch_all(MYSQLI_ASSOC);
    $stmt->close();

    $sql = "SELECT f.id as friendship_id, u.id as user_id, u.username, u.unique_id, f.requested_at
            FROM friends f 
            JOIN users u ON (f.user_id = u.id) 
            WHERE f.friend_id = ? AND f.status = 'pending'
            ORDER BY f.requested_at DESC";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Query failed');
    
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $pending = $result->fetch_all(MYSQLI_ASSOC);
    $stmt->close();

    echo json_encode(['success' => true, 'friends' => $friends, 'pending' => $pending]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Error', 'friends' => [], 'pending' => []]);
}

$conn->close();
?>
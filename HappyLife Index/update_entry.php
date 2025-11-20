<?php
// Turn off all output buffering and error display
error_reporting(0);
ini_set('display_errors', 0);

// Start output buffering to catch any stray output
ob_start();

session_start();
require_once 'config.php';

// Clean the buffer before sending JSON
ob_end_clean();

// Now send headers
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function json_end($arr, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($arr, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Check login
if (!isset($_SESSION['user_id'])) {
    json_end(['success' => false, 'message' => 'Not logged in'], 401);
}

// Check method
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_end(['success' => false, 'message' => 'Invalid request method'], 405);
}

// Check database connection
if (!$conn) {
    json_end(['success' => false, 'message' => 'Database connection failed'], 500);
}

// Get user ID and entry ID
$user_id = (int) $_SESSION['user_id'];
$entry_id = isset($_POST['entry_id']) ? (int) $_POST['entry_id'] : 0;

if (!$entry_id) {
    json_end(['success' => false, 'message' => 'Entry ID required'], 422);
}

// Get all POST data with defaults
$entry_date = isset($_POST['date']) ? trim($_POST['date']) : '';
$sleep = isset($_POST['sleep']) ? (int) $_POST['sleep'] : 8;
$exercise = isset($_POST['exercise']) ? (int) $_POST['exercise'] : 30;
$work = isset($_POST['work']) ? (int) $_POST['work'] : 8;
$screen = isset($_POST['screen']) ? (int) $_POST['screen'] : 4;
$social = isset($_POST['social']) ? (int) $_POST['social'] : 2;
$stress = isset($_POST['stress']) ? (int) $_POST['stress'] : 5;
$happiness = isset($_POST['happiness']) ? (int) $_POST['happiness'] : 5;
$notes = isset($_POST['notes']) ? trim($_POST['notes']) : '';

// Mood data with safe defaults
$mood_emoji = isset($_POST['mood_emoji']) ? trim($_POST['mood_emoji']) : '😊';
$mood_score = isset($_POST['mood_score']) ? (int) $_POST['mood_score'] : 7;
$mood_factors = isset($_POST['mood_factors']) ? trim($_POST['mood_factors']) : '[]';
$mood_change = isset($_POST['mood_change_detected']) ? (int) $_POST['mood_change_detected'] : 0;

// Validate date
if (empty($entry_date)) {
    json_end(['success' => false, 'message' => 'Date is required'], 422);
}

// Build UPDATE query
$sql = "UPDATE daily_entries SET 
        entry_date = ?,
        sleep_hours = ?,
        exercise_minutes = ?,
        work_hours = ?,
        screen_hours = ?,
        social_hours = ?,
        stress_level = ?,
        happiness_level = ?,
        notes = ?,
        mood_emoji = ?,
        mood_score = ?,
        mood_factors = ?,
        mood_change_detected = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    json_end(['success' => false, 'message' => 'Database error: ' . $conn->error], 500);
}

// Bind parameters - 15 total (13 SET + 2 WHERE)
$stmt->bind_param(
    "siiiiiiiissiii",
    $entry_date,
    $sleep,
    $exercise,
    $work,
    $screen,
    $social,
    $stress,
    $happiness,
    $notes,
    $mood_emoji,
    $mood_score,
    $mood_factors,
    $mood_change,
    $entry_id,
    $user_id
);

// Execute
if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    json_end(['success' => false, 'message' => 'Update failed: ' . $stmt->error], 500);
}

$affected = $stmt->affected_rows;
$stmt->close();
$conn->close();

// Check if anything was updated
if ($affected === 0) {
    json_end(['success' => false, 'message' => 'No changes made or entry not found'], 404);
}

// Success!
json_end([
    'success' => true,
    'message' => '✏️ Entry updated successfully!',
    'entry_id' => $entry_id
]);
?>
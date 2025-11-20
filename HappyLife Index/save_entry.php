<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once 'config.php';

function json_end($arr, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($arr, JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    json_end(['success' => false, 'message' => 'Not logged in'], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_end(['success' => false, 'message' => 'Invalid request method'], 405);
}

if (!$conn) {
    $detail = $GLOBALS['db_connect_error'] ?? 'unknown error';
    json_end([
        'success' => false, 
        'message' => 'Database connection not available', 
        'detail' => $detail
    ], 500);
}

// ✅ FIXED: Removed duplicate variable declarations
$user_id   = (int) $_SESSION['user_id'];
$entry_date = $_POST['date'] ?? null;

$sleep     = isset($_POST['sleep'])     ? (int) $_POST['sleep']     : null;
$exercise  = isset($_POST['exercise'])  ? (int) $_POST['exercise']  : null;
$work      = isset($_POST['work'])      ? (int) $_POST['work']      : null;
$screen    = isset($_POST['screen'])    ? (int) $_POST['screen']    : null;
$social    = isset($_POST['social'])    ? (int) $_POST['social']    : null;
$stress    = isset($_POST['stress'])    ? (int) $_POST['stress']    : null;
$happiness = isset($_POST['happiness']) ? (int) $_POST['happiness'] : null;
$notes     = isset($_POST['notes'])     ? trim($_POST['notes'])     : '';

// NEW: Mood tracking fields
$mood_emoji = isset($_POST['mood_emoji']) ? trim($_POST['mood_emoji']) : '😐';
$mood_score = isset($_POST['mood_score']) ? (int) $_POST['mood_score'] : 7;
$mood_factors = isset($_POST['mood_factors']) ? trim($_POST['mood_factors']) : '[]';
$mood_change = isset($_POST['mood_change_detected']) ? (int) $_POST['mood_change_detected'] : 0;

if (!$entry_date) {
    json_end(['success' => false, 'message' => 'Please select a date'], 422);
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $entry_date)) {
    json_end(['success' => false, 'message' => 'Invalid date format'], 422);
}

// Check for duplicate entry
$check_sql = "SELECT id FROM daily_entries WHERE user_id = ? AND entry_date = ?";
$check_stmt = $conn->prepare($check_sql);

if (!$check_stmt) {
    json_end(['success' => false, 'message' => 'Database error: ' . $conn->error], 500);
}

$check_stmt->bind_param("is", $user_id, $entry_date);
$check_stmt->execute();
$check_result = $check_stmt->get_result();

if ($check_result->num_rows > 0) {
    $check_stmt->close();
    $conn->close();
    json_end([
        'success' => false, 
        'message' => 'Entry already exists for this date.',
        'duplicate' => true
    ], 409);
}

$check_stmt->close();

// Validate ranges
$errors = [];
if ($sleep < 0 || $sleep > 24) $errors[] = 'Sleep hours must be 0-24';
if ($exercise < 0 || $exercise > 1440) $errors[] = 'Exercise must be 0-1440 minutes';
if ($work < 0 || $work > 24) $errors[] = 'Work hours must be 0-24';
if ($screen < 0 || $screen > 24) $errors[] = 'Screen hours must be 0-24';
if ($social < 0 || $social > 24) $errors[] = 'Social hours must be 0-24';
if ($stress < 0 || $stress > 10) $errors[] = 'Stress must be 0-10';
if ($happiness < 0 || $happiness > 10) $errors[] = 'Happiness must be 0-10';

if (!empty($errors)) {
    json_end(['success' => false, 'message' => implode(', ', $errors)], 422);
}

// ✅ FIXED: Corrected SQL with all fields
$sql = "INSERT INTO daily_entries 
        (user_id, entry_date, sleep_hours, exercise_minutes, work_hours, screen_hours, 
         social_hours, stress_level, happiness_level, notes, 
         mood_emoji, mood_score, mood_factors, mood_change_detected, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    json_end(['success' => false, 'message' => 'Prepare failed: ' . $conn->error], 500);
}

// ✅ FIXED: Correct bind_param type string (14 parameters)
// i=integer, s=string
// user_id(i), entry_date(s), sleep(i), exercise(i), work(i), screen(i), 
// social(i), stress(i), happiness(i), notes(s), 
// mood_emoji(s), mood_score(i), mood_factors(s), mood_change(i)
if (!$stmt->bind_param(
        "isiiiiiisssisi",  // ✅ FIXED: 14 parameter types
        $user_id, 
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
        $mood_change
    )) {
    json_end(['success' => false, 'message' => 'Bind failed: ' . $stmt->error], 500);
}

if (!$stmt->execute()) {
    $msg = $stmt->error ?: $conn->error;
    
    if (strpos($msg, 'Duplicate entry') !== false) {
        $stmt->close();
        $conn->close();
        json_end([
            'success' => false, 
            'message' => 'Entry already exists',
            'duplicate' => true
        ], 409);
    }
    
    $stmt->close();
    $conn->close();
    json_end(['success' => false, 'message' => 'Database error: ' . $msg], 500);
}

$entry_id = $stmt->insert_id;
$stmt->close();
$conn->close();

json_end([
    'success' => true, 
    'message' => 'Entry saved successfully!',
    'entry_id' => $entry_id,
    'date' => $entry_date
]);
?>
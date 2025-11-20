<?php
error_reporting(0);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ob_start();

$host = "sql100.infinityfree.com";
$username = "if0_40433571";
$password = "YOUR_PASSWORD";
$database = "if0_40433571_my_app_db";

mysqli_report(MYSQLI_REPORT_OFF);
$GLOBALS['db_connect_error'] = null;
$conn = @new mysqli($host, $user, $pass, $db);

if ($conn->connect_errno) {
    $GLOBALS['db_connect_error'] = $conn->connect_error;
    $conn = null;
} else {
    @$conn->set_charset('utf8mb4');
}
ob_end_clean();
?>
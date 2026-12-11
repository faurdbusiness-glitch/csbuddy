<?php

require_once __DIR__ . "/config.php";

mysqli_report(MYSQLI_REPORT_OFF);

function getConnection() {
    global $dbHost, $dbUser, $dbPass, $dbName;

    $conn = @mysqli_connect($dbHost, $dbUser, $dbPass, $dbName);

    if (!$conn) {
        return null;
    }

    mysqli_set_charset($conn, "utf8mb4");
    return $conn;
}

function sendJson($data, $status = 200) {
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody() {
    $data = json_decode(file_get_contents("php://input"), true);

    if (!is_array($data)) {
        return [];
    }

    return $data;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") === "OPTIONS") {
    sendJson(["ok" => true]);
}

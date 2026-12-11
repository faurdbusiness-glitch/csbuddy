<?php

require_once __DIR__ . "/db.php";

$conn = getConnection();

if (!$conn) {
    sendJson([
        "ok" => false,
        "message" => "Nem sikerült csatlakozni az adatbázishoz: " . mysqli_connect_error()
    ], 500);
}

sendJson([
    "ok" => true,
    "message" => "Sikeres adatbázis kapcsolat",
    "database" => $dbName
]);

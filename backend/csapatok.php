<?php

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);
}

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$result = mysqli_query($conn, "SELECT id, name, description, member_count, created_at FROM csapatok ORDER BY created_at DESC");

if (!$result) {
    sendJson(["ok" => false, "message" => mysqli_error($conn)], 500);
}

$csapatok = [];

while ($row = mysqli_fetch_assoc($result)) {
    $id = (int)$row["id"];
    $members = [];

    $tagResult = mysqli_query($conn, "SELECT name FROM csapat_tagok WHERE csapat_id = " . $id);

    while ($tag = mysqli_fetch_assoc($tagResult)) {
        $members[] = $tag["name"];
    }

    $csapatok[] = [
        "id" => $id,
        "name" => $row["name"],
        "description" => $row["description"],
        "memberCount" => (int)$row["member_count"],
        "members" => $members,
        "createdAt" => $row["created_at"]
    ];
}

sendJson(["ok" => true, "csapatok" => $csapatok]);

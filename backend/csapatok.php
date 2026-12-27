<?php

require_once __DIR__ . "/db.php";

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $result = mysqli_query($conn, "SELECT id, name, description, member_count, created_at FROM csapatok ORDER BY created_at DESC");

    if (!$result) {
        sendJson(["ok" => false, "message" => mysqli_error($conn)], 500);
    }

    $csapatok = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $id = (int)$row["id"];
        $members = [];

        $tagResult = mysqli_query($conn, "SELECT name FROM csapat_tagok WHERE csapat_id = " . $id . " ORDER BY id");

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
}

if ($method === "POST") {
    $data = getJsonBody();
    $name = trim($data["name"] ?? "");
    $description = trim($data["description"] ?? "");
    $members = $data["members"] ?? [];

    if ($name === "") {
        sendJson(["ok" => false, "message" => "Adj meg egy csapat nevet!"], 400);
    }

    if (!is_array($members) || count($members) < 1) {
        sendJson(["ok" => false, "message" => "Legalább 1 tag szükséges!"], 400);
    }

    $memberCount = count($members);

    $stmt = mysqli_prepare($conn, "INSERT INTO csapatok (name, description, member_count) VALUES (?, ?, ?)");
    mysqli_stmt_bind_param($stmt, "ssi", $name, $description, $memberCount);

    if (!mysqli_stmt_execute($stmt)) {
        sendJson(["ok" => false, "message" => "Nem sikerült menteni a csapatot"], 500);
    }

    $id = mysqli_insert_id($conn);

    $stmt = mysqli_prepare($conn, "INSERT INTO csapat_tagok (csapat_id, name) VALUES (?, ?)");

    foreach ($members as $member) {
        $memberName = trim((string)$member);
        mysqli_stmt_bind_param($stmt, "is", $id, $memberName);
        mysqli_stmt_execute($stmt);
    }

    sendJson([
        "ok" => true,
        "csapat" => [
            "id" => $id,
            "name" => $name,
            "description" => $description,
            "memberCount" => $memberCount,
            "members" => $members,
            "createdAt" => date("Y-m-d H:i:s")
        ]
    ], 201);
}

if ($method === "DELETE") {
    $id = (int)($_GET["id"] ?? 0);

    if ($id < 1) {
        sendJson(["ok" => false, "message" => "Hibás azonosító"], 400);
    }

    $stmt = mysqli_prepare($conn, "DELETE FROM csapatok WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    sendJson(["ok" => true]);
}

sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);

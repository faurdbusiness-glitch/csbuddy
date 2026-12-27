<?php

require_once __DIR__ . "/db.php";

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $result = mysqli_query($conn, "SELECT id, name, description, bracket_count, team_count, created_at FROM tornak ORDER BY created_at DESC");

    if (!$result) {
        sendJson(["ok" => false, "message" => mysqli_error($conn)], 500);
    }

    $tornak = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $id = (int)$row["id"];
        $teams = [];

        $csapatResult = mysqli_query($conn, "SELECT name FROM torna_csapatok WHERE torna_id = " . $id . " ORDER BY id");

        while ($csapat = mysqli_fetch_assoc($csapatResult)) {
            $teams[] = $csapat["name"];
        }

        $tornak[] = [
            "id" => $id,
            "name" => $row["name"],
            "description" => $row["description"],
            "bracketCount" => (int)$row["bracket_count"],
            "teamCount" => (int)$row["team_count"],
            "teams" => $teams,
            "createdAt" => $row["created_at"]
        ];
    }

    sendJson(["ok" => true, "tornak" => $tornak]);
}

if ($method === "POST") {
    $data = getJsonBody();
    $name = trim($data["name"] ?? "");
    $description = trim($data["description"] ?? "");
    $bracketCount = (int)($data["bracketCount"] ?? 0);
    $teams = $data["teams"] ?? [];

    if ($name === "") {
        sendJson(["ok" => false, "message" => "Adj meg egy torna nevet!"], 400);
    }

    if ($bracketCount < 1) {
        sendJson(["ok" => false, "message" => "A bracketek száma legalább 1 legyen!"], 400);
    }

    if (!is_array($teams) || count($teams) < 2) {
        sendJson(["ok" => false, "message" => "Legalább 2 csapat szükséges!"], 400);
    }

    $teamCount = count($teams);

    $stmt = mysqli_prepare($conn, "INSERT INTO tornak (name, description, bracket_count, team_count) VALUES (?, ?, ?, ?)");
    mysqli_stmt_bind_param($stmt, "ssii", $name, $description, $bracketCount, $teamCount);

    if (!mysqli_stmt_execute($stmt)) {
        sendJson(["ok" => false, "message" => "Nem sikerült menteni a tornát"], 500);
    }

    $id = mysqli_insert_id($conn);

    $stmt = mysqli_prepare($conn, "INSERT INTO torna_csapatok (torna_id, name) VALUES (?, ?)");

    foreach ($teams as $team) {
        $teamName = trim((string)$team);
        mysqli_stmt_bind_param($stmt, "is", $id, $teamName);
        mysqli_stmt_execute($stmt);
    }

    sendJson([
        "ok" => true,
        "torna" => [
            "id" => $id,
            "name" => $name,
            "description" => $description,
            "bracketCount" => $bracketCount,
            "teamCount" => $teamCount,
            "teams" => $teams,
            "createdAt" => date("Y-m-d H:i:s")
        ]
    ], 201);
}

if ($method === "DELETE") {
    $id = (int)($_GET["id"] ?? 0);

    if ($id < 1) {
        sendJson(["ok" => false, "message" => "Hibás azonosító"], 400);
    }

    $stmt = mysqli_prepare($conn, "DELETE FROM tornak WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    sendJson(["ok" => true]);
}

sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);

<?php

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);
}

$data = getJsonBody();
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    sendJson(["ok" => false, "message" => "Add meg az e-mail címet és a jelszót"], 400);
}

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$stmt = mysqli_prepare($conn, "SELECT id, username, email, password_hash, avatar FROM users WHERE email = ?");
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt, $id, $username, $userEmail, $hash, $avatar);

if (!mysqli_stmt_fetch($stmt) || !password_verify($password, $hash)) {
    sendJson(["ok" => false, "message" => "Hibás e-mail cím vagy jelszó"], 401);
}

sendJson([
    "ok" => true,
    "message" => "Sikeres bejelentkezés",
    "user" => [
        "id" => $id,
        "username" => $username,
        "email" => $userEmail,
        "avatar" => $avatar
    ]
]);

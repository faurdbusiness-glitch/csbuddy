<?php

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);
}

$data = getJsonBody();
$username = trim($data["username"] ?? "");
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($username === "" || $email === "" || $password === "") {
    sendJson(["ok" => false, "message" => "Minden mezőt ki kell tölteni"], 400);
}

if (strlen($username) > 50) {
    sendJson(["ok" => false, "message" => "A felhasználónév túl hosszú"], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson(["ok" => false, "message" => "Hibás e-mail cím"], 400);
}

if (strlen($password) < 6) {
    sendJson(["ok" => false, "message" => "A jelszónak legalább 6 karakterből kell állnia"], 400);
}

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$stmt = mysqli_prepare($conn, "SELECT id FROM users WHERE email = ? OR username = ?");
mysqli_stmt_bind_param($stmt, "ss", $email, $username);
mysqli_stmt_execute($stmt);
mysqli_stmt_store_result($stmt);

if (mysqli_stmt_num_rows($stmt) > 0) {
    sendJson(["ok" => false, "message" => "Ez a felhasználónév vagy e-mail cím már foglalt"], 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = mysqli_prepare($conn, "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)");
mysqli_stmt_bind_param($stmt, "sss", $username, $email, $hash);

if (!mysqli_stmt_execute($stmt)) {
    sendJson(["ok" => false, "message" => "Nem sikerült a regisztráció"], 500);
}

sendJson([
    "ok" => true,
    "message" => "Sikeres regisztráció",
    "user" => [
        "id" => mysqli_insert_id($conn),
        "username" => $username,
        "email" => $email,
        "avatar" => null
    ]
], 201);

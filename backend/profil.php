<?php

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendJson(["ok" => false, "message" => "Nem támogatott metódus"], 405);
}

$data = getJsonBody();
$id = (int)($data["id"] ?? 0);
$currentPassword = $data["currentPassword"] ?? "";
$username = trim($data["username"] ?? "");
$email = trim($data["email"] ?? "");
$newPassword = $data["newPassword"] ?? "";
$avatar = $data["avatar"] ?? null;

if ($id <= 0 || $currentPassword === "") {
    sendJson(["ok" => false, "message" => "A mentéshez add meg a jelenlegi jelszavad"], 400);
}

if ($username === "" || $email === "") {
    sendJson(["ok" => false, "message" => "A felhasználónév és az e-mail nem lehet üres"], 400);
}

if (strlen($username) > 50) {
    sendJson(["ok" => false, "message" => "A felhasználónév túl hosszú"], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson(["ok" => false, "message" => "Hibás e-mail cím"], 400);
}

if ($newPassword !== "" && strlen($newPassword) < 6) {
    sendJson(["ok" => false, "message" => "Az új jelszónak legalább 6 karakterből kell állnia"], 400);
}

if ($avatar !== null && $avatar !== "") {
    if (!preg_match('/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/', $avatar)) {
        sendJson(["ok" => false, "message" => "Hibás képformátum"], 400);
    }

    if (strlen($avatar) > 700000) {
        sendJson(["ok" => false, "message" => "A kép túl nagy"], 400);
    }
}

if ($avatar === "") {
    $avatar = null;
}

$conn = getConnection();

if (!$conn) {
    sendJson(["ok" => false, "message" => "Adatbázis hiba"], 500);
}

$stmt = mysqli_prepare($conn, "SELECT password_hash FROM users WHERE id = ?");
mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt, $hash);

if (!mysqli_stmt_fetch($stmt) || !password_verify($currentPassword, $hash)) {
    sendJson(["ok" => false, "message" => "Hibás jelenlegi jelszó"], 401);
}

mysqli_stmt_close($stmt);

$stmt = mysqli_prepare($conn, "SELECT id FROM users WHERE (email = ? OR username = ?) AND id <> ?");
mysqli_stmt_bind_param($stmt, "ssi", $email, $username, $id);
mysqli_stmt_execute($stmt);
mysqli_stmt_store_result($stmt);

if (mysqli_stmt_num_rows($stmt) > 0) {
    sendJson(["ok" => false, "message" => "Ez a felhasználónév vagy e-mail cím már foglalt"], 409);
}

mysqli_stmt_close($stmt);

if ($newPassword !== "") {
    $newHash = password_hash($newPassword, PASSWORD_DEFAULT);

    $stmt = mysqli_prepare($conn, "UPDATE users SET username = ?, email = ?, avatar = ?, password_hash = ? WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "ssssi", $username, $email, $avatar, $newHash, $id);
}
else {
    $stmt = mysqli_prepare($conn, "UPDATE users SET username = ?, email = ?, avatar = ? WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "sssi", $username, $email, $avatar, $id);
}

if (!mysqli_stmt_execute($stmt)) {
    sendJson(["ok" => false, "message" => "Nem sikerült menteni a változásokat"], 500);
}

sendJson([
    "ok" => true,
    "message" => "Sikeres mentés",
    "user" => [
        "id" => $id,
        "username" => $username,
        "email" => $email,
        "avatar" => $avatar
    ]
]);

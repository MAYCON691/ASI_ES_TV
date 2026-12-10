<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$usuario = trim($input['usuario'] ?? '');
$password = $input['password'] ?? '';

if (!$usuario || !$password) {
    http_response_code(400);
    echo json_encode(['error' => 'Usuario y contraseña son obligatorios']);
    exit();
}

$pdo = getDBConnection();
$stmt = $pdo->prepare("SELECT * FROM admin_usuarios WHERE usuario = ?");
$stmt->execute([$usuario]);
$admin = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$admin || !password_verify($password, $admin['password_hash'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Usuario o contraseña incorrectos']);
    exit();
}

$token = bin2hex(random_bytes(32));
$expira = date('Y-m-d H:i:s', strtotime('+7 days'));

$stmt = $pdo->prepare("INSERT INTO admin_sesiones (token, admin_id, expira_en) VALUES (?, ?, ?)");
$stmt->execute([$token, $admin['id'], $expira]);

$stmt = $pdo->prepare("UPDATE admin_usuarios SET ultimo_acceso = NOW() WHERE id = ?");
$stmt->execute([$admin['id']]);

echo json_encode(['token' => $token, 'usuario' => $admin['usuario']]);
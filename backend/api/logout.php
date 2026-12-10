<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? '';

if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("DELETE FROM admin_sesiones WHERE token = ?");
    $stmt->execute([$matches[1]]);
}

echo json_encode(['ok' => true]);
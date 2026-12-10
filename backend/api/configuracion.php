<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT clave, valor FROM configuracion");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $config = [];
    foreach ($rows as $row) {
        $config[$row['clave']] = $row['valor'];
    }
    echo json_encode($config);
    exit();
}

require_once __DIR__ . '/../config/auth.php';
requireAuth();

if ($method === 'POST' || $method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = ?");
    foreach ($input as $clave => $valor) {
        $stmt->execute([$clave, $valor, $valor]);
    }
    echo json_encode(['ok' => true]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
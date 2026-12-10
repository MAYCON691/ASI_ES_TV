<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM programacion 
                          ORDER BY CASE WHEN hora_inicio < '06:00:00' THEN 1 ELSE 0 END, hora_inicio ASC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit();
}

require_once __DIR__ . '/../config/auth.php';
requireAuth();

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $stmt = $pdo->prepare("INSERT INTO programacion (dia_semana, hora_inicio, hora_fin, nombre_programa, imagen, descripcion)
                            VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        !empty($input['dia_semana']) ? $input['dia_semana'] : null,
        $input['hora_inicio'],
        $input['hora_fin'],
        $input['nombre_programa'],
        $input['imagen'] ?? null,
        $input['descripcion'] ?? null,
    ]);

    echo json_encode(['id' => $pdo->lastInsertId()]);
    exit();
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta el id']);
        exit();
    }
    $stmt = $pdo->prepare("DELETE FROM programacion WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['ok' => true]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
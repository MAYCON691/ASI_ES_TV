<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET es público: lo usa la página /rostros.
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT * FROM talento WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        $item = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$item) {
            http_response_code(404);
            echo json_encode(['error' => 'No encontrado']);
            exit();
        }
        echo json_encode($item);
        exit();
    }

    $stmt = $pdo->query("SELECT * FROM talento ORDER BY orden ASC, id ASC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit();
}

// POST / PUT / DELETE quedan protegidos y listos para cuando se
// construya la sección de administración de "Nuestros Rostros".
require_once __DIR__ . '/../config/auth.php';
requireAuth();

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $stmt = $pdo->prepare("INSERT INTO talento (nombre, foto, rol, programa, instagram, facebook, tiktok, orden)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $input['nombre'] ?? '',
        $input['foto'] ?? null,
        $input['rol'] ?? null,
        $input['programa'] ?? null,
        $input['instagram'] ?? null,
        $input['facebook'] ?? null,
        $input['tiktok'] ?? null,
        $input['orden'] ?? 0,
    ]);

    echo json_encode(['id' => $pdo->lastInsertId(), 'success' => true]);
    exit();
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? ($_GET['id'] ?? null);

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta el id']);
        exit();
    }

    $stmt = $pdo->prepare("UPDATE talento SET nombre=?, foto=?, rol=?, programa=?, instagram=?, facebook=?, tiktok=?, orden=? WHERE id=?");
    $stmt->execute([
        $input['nombre'] ?? '',
        $input['foto'] ?? null,
        $input['rol'] ?? null,
        $input['programa'] ?? null,
        $input['instagram'] ?? null,
        $input['facebook'] ?? null,
        $input['tiktok'] ?? null,
        $input['orden'] ?? 0,
        $id,
    ]);

    echo json_encode(['success' => true]);
    exit();
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta el id']);
        exit();
    }
    $stmt = $pdo->prepare("DELETE FROM talento WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);

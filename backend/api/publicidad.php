<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $ubicacion = $_GET['ubicacion'] ?? null;

        if ($ubicacion) {
            $stmt = $pdo->prepare(
                "SELECT * FROM publicidad WHERE ubicacion = ? AND activo = 1 ORDER BY orden ASC, id DESC"
            );
            $stmt->execute([$ubicacion]);
        } else {
            $stmt = $pdo->query("SELECT * FROM publicidad ORDER BY ubicacion ASC, orden ASC, id DESC");
        }

        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        require_once __DIR__ . '/../config/auth.php';
        requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        $stmt = $pdo->prepare(
            "INSERT INTO publicidad (nombre_empresa, ubicacion, etiqueta, imagen, destacada, link_externo, activo, orden)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $data['nombre_empresa'] ?? '',
            $data['ubicacion'] ?? 'general',
            $data['etiqueta'] ?? null,
            $data['imagen'] ?? '',
            $data['destacada'] ?? 0,
            $data['link_externo'] ?? null,
            $data['activo'] ?? 1,
            $data['orden'] ?? 0,
        ]);

        echo json_encode(['id' => $pdo->lastInsertId(), 'success' => true]);
        break;

    case 'PUT':
        require_once __DIR__ . '/../config/auth.php';
        requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $data['id'] ?? null;

        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'ID requerido']);
            break;
        }

        $stmt = $pdo->prepare(
            "UPDATE publicidad SET nombre_empresa = ?, ubicacion = ?, etiqueta = ?, imagen = ?,
             destacada = ?, link_externo = ?, activo = ?, orden = ? WHERE id = ?"
        );
        $stmt->execute([
            $data['nombre_empresa'] ?? '',
            $data['ubicacion'] ?? 'general',
            $data['etiqueta'] ?? null,
            $data['imagen'] ?? '',
            $data['destacada'] ?? 0,
            $data['link_externo'] ?? null,
            $data['activo'] ?? 1,
            $data['orden'] ?? 0,
            $id,
        ]);

        echo json_encode(['success' => true]);
        break;

    case 'DELETE':
        require_once __DIR__ . '/../config/auth.php';
        requireAuth();
        $id = $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'ID requerido']);
            break;
        }

        $stmt = $pdo->prepare("DELETE FROM publicidad WHERE id = ?");
        $stmt->execute([$id]);

        echo json_encode(['success' => true]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Método no permitido']);
}

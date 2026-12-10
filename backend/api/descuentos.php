<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT * FROM descuentos WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        $item = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$item) {
            http_response_code(404);
            echo json_encode(['error' => 'Descuento no encontrado']);
            exit();
        }
        echo json_encode($item);
        exit();
    }

    // Por defecto solo se muestran los activos (para la web pública).
    // El panel de administración pide ?todos=1 para ver también los inactivos.
    $sql = "SELECT * FROM descuentos";
    if (!isset($_GET['todos'])) {
        $sql .= " WHERE activo = 1";
    }
    if (!empty($_GET['categoria'])) {
        $sql .= (strpos($sql, 'WHERE') !== false ? ' AND' : ' WHERE') . " categoria = " . $pdo->quote($_GET['categoria']);
    }
    $sql .= " ORDER BY orden ASC, id DESC";

    $stmt = $pdo->query($sql);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit();
}

require_once __DIR__ . '/../config/auth.php';
requireAuth();

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $stmt = $pdo->prepare("INSERT INTO descuentos (nombre_empresa, descuento, categoria, descripcion, imagen, link_externo, activo, orden)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $input['nombre_empresa'] ?? '',
        $input['descuento'] ?? '',
        $input['categoria'] ?? null,
        $input['descripcion'] ?? null,
        $input['imagen'] ?? '',
        $input['link_externo'] ?? null,
        array_key_exists('activo', $input) ? (!empty($input['activo']) ? 1 : 0) : 1,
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

    $stmt = $pdo->prepare("UPDATE descuentos SET nombre_empresa=?, descuento=?, categoria=?, descripcion=?, imagen=?, link_externo=?, activo=?, orden=? WHERE id=?");
    $stmt->execute([
        $input['nombre_empresa'] ?? '',
        $input['descuento'] ?? '',
        $input['categoria'] ?? null,
        $input['descripcion'] ?? null,
        $input['imagen'] ?? '',
        $input['link_externo'] ?? null,
        !empty($input['activo']) ? 1 : 0,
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
    $stmt = $pdo->prepare("DELETE FROM descuentos WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);

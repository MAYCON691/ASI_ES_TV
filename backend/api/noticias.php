<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT noticias.*, categorias_noticias.nombre AS categoria_nombre, categorias_noticias.slug AS categoria_slug
                                FROM noticias
                                LEFT JOIN categorias_noticias ON categorias_noticias.id = noticias.categoria_id
                                WHERE noticias.id = ?");
        $stmt->execute([$_GET['id']]);
        $noticia = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$noticia) {
            http_response_code(404);
            echo json_encode(['error' => 'Noticia no encontrada']);
            exit();
        }
        echo json_encode($noticia);
        exit();
    }

    $sql = "SELECT noticias.*, categorias_noticias.nombre AS categoria_nombre, categorias_noticias.slug AS categoria_slug
            FROM noticias
            LEFT JOIN categorias_noticias ON categorias_noticias.id = noticias.categoria_id";
    $params = [];

    if (!empty($_GET['categoria'])) {
        $sql .= " WHERE categorias_noticias.slug = ?";
        $params[] = $_GET['categoria'];
    }

    $sql .= " ORDER BY noticias.fecha_publicacion DESC";

    if (!empty($_GET['limite'])) {
        $sql .= " LIMIT " . intval($_GET['limite']);
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit();
}

require_once __DIR__ . '/../config/auth.php';
requireAuth();

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $stmt = $pdo->prepare("INSERT INTO noticias (titulo, resumen, contenido, imagen_portada, categoria_id, autor, video_youtube_url, destacada)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $input['titulo'],
        $input['resumen'] ?? null,
        $input['contenido'],
        $input['imagen_portada'] ?? null,
        $input['categoria_id'] ?? null,
        $input['autor'] ?? null,
        $input['video_youtube_url'] ?? null,
        !empty($input['destacada']) ? 1 : 0,
    ]);

    echo json_encode(['id' => $pdo->lastInsertId()]);
    exit();
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta el id']);
        exit();
    }

    $stmt = $pdo->prepare("UPDATE noticias SET titulo=?, resumen=?, contenido=?, imagen_portada=?, categoria_id=?, autor=?, video_youtube_url=?, destacada=? WHERE id=?");
    $stmt->execute([
        $input['titulo'],
        $input['resumen'] ?? null,
        $input['contenido'],
        $input['imagen_portada'] ?? null,
        $input['categoria_id'] ?? null,
        $input['autor'] ?? null,
        $input['video_youtube_url'] ?? null,
        !empty($input['destacada']) ? 1 : 0,
        $id,
    ]);

    echo json_encode(['ok' => true]);
    exit();
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta el id']);
        exit();
    }
    $stmt = $pdo->prepare("DELETE FROM noticias WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['ok' => true]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
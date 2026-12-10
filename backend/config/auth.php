<?php
require_once __DIR__ . '/database.php';

function requireAuth() {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? '';

    if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        http_response_code(401);
        echo json_encode(['error' => 'No autorizado']);
        exit();
    }

    $token = $matches[1];
    $pdo = getDBConnection();

    $stmt = $pdo->prepare("SELECT admin_sesiones.admin_id, admin_usuarios.usuario 
                            FROM admin_sesiones 
                            JOIN admin_usuarios ON admin_usuarios.id = admin_sesiones.admin_id
                            WHERE token = ? AND expira_en > NOW()");
    $stmt->execute([$token]);
    $session = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$session) {
        http_response_code(401);
        echo json_encode(['error' => 'Sesión expirada o inválida']);
        exit();
    }

    return $session;
}
<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/auth.php';

$session = requireAuth();
echo json_encode(['usuario' => $session['usuario']]);
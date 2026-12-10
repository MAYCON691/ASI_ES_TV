<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
$stmt = $pdo->query("SELECT * FROM categorias_noticias ORDER BY nombre");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
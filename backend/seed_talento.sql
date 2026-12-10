-- Datos de ejemplo para probar /rostros mientras no hay admin para "talento".
-- Sube antes las fotos a backend/uploads/ (o usa upload.php manualmente) y
-- reemplaza las rutas de "foto" por las reales, ej: '/uploads/img_abc123.jpg'

USE asi_es_tv_base;

INSERT INTO talento (nombre, foto, rol, programa, instagram, facebook, tiktok, orden) VALUES
('María Fernanda Rojas', '/uploads/placeholder1.jpg', 'Conductora Principal', 'Noticiero Central', 'https://instagram.com/usuario1', 'https://facebook.com/usuario1', 'https://tiktok.com/@usuario1', 1),
('Carlos Andrade', '/uploads/placeholder2.jpg', 'Presentador de Deportes', 'Así Es TV Deportes', 'https://instagram.com/usuario2', 'https://facebook.com/usuario2', '', 2),
('Lucía Gonzales', '/uploads/placeholder3.jpg', 'Conductora', 'Magazine de la Tarde', 'https://instagram.com/usuario3', '', 'https://tiktok.com/@usuario3', 3),
('Jorge Paredes', '/uploads/placeholder4.jpg', 'Periodista', 'Noticiero Central', 'https://instagram.com/usuario4', 'https://facebook.com/usuario4', '', 4);

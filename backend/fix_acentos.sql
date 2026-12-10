USE asi_es_tv_base;

UPDATE programacion SET nombre_programa = 'Películas Infantiles' WHERE hora_inicio = '06:00:00';
UPDATE programacion SET nombre_programa = 'Películas Cristianas' WHERE hora_inicio = '10:00:00';
UPDATE programacion SET nombre_programa = 'Películas de Acción' WHERE hora_inicio = '16:00:00';
UPDATE programacion SET nombre_programa = 'Películas de Terror' WHERE hora_inicio = '22:00:00';

UPDATE categorias_noticias SET nombre = 'Política' WHERE slug = 'politica';
UPDATE categorias_noticias SET nombre = 'Economía' WHERE slug = 'economia';
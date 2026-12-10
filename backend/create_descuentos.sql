-- Nueva tabla para la sección "Descuentos"
-- Ejecuta esto una sola vez en tu base de datos (phpMyAdmin, HeidiSQL, o consola mysql)

USE asi_es_tv_base;

CREATE TABLE descuentos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_empresa VARCHAR(100) NOT NULL,
  descuento VARCHAR(50) NOT NULL,        -- ej: "20% OFF", "2x1", "Bs. 50 de descuento"
  categoria VARCHAR(50),                 -- ej: "Comida", "Salud", "Ropa", "Servicios"
  descripcion VARCHAR(300),
  imagen VARCHAR(255) NOT NULL,
  link_externo VARCHAR(255),
  activo BOOLEAN DEFAULT TRUE,
  orden INT DEFAULT 0,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

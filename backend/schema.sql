USE asi_es_tv_base;

CREATE TABLE admin_usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  ultimo_acceso DATETIME NULL
);

CREATE TABLE categorias_noticias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE noticias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  resumen VARCHAR(300),
  contenido TEXT NOT NULL,
  imagen_portada VARCHAR(255),
  categoria_id INT,
  autor VARCHAR(100),
  video_youtube_url VARCHAR(255),
  destacada BOOLEAN DEFAULT FALSE,
  fecha_publicacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias_noticias(id)
);

CREATE TABLE programacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dia_semana TINYINT NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  nombre_programa VARCHAR(100) NOT NULL,
  imagen VARCHAR(255),
  descripcion VARCHAR(255)
);

CREATE TABLE publicidad (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_empresa VARCHAR(100) NOT NULL,
  imagen VARCHAR(255) NOT NULL,
  destacada BOOLEAN DEFAULT FALSE,
  link_externo VARCHAR(255),
  activo BOOLEAN DEFAULT TRUE,
  orden INT DEFAULT 0
);

CREATE TABLE talento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  foto VARCHAR(255),
  rol VARCHAR(100),
  programa VARCHAR(100),
  instagram VARCHAR(255),
  facebook VARCHAR(255),
  tiktok VARCHAR(255),
  orden INT DEFAULT 0
);

CREATE TABLE configuracion (
  clave VARCHAR(50) PRIMARY KEY,
  valor VARCHAR(255)
);

INSERT INTO configuracion (clave, valor) VALUES
('en_vivo_activo', '0'),
('en_vivo_youtube_id', ''),
('cotizacion_dolar', '11.57'),
('cotizacion_dolar_fecha', '2026-08-24'),
('redes_instagram', ''),
('redes_tiktok', ''),
('redes_facebook', ''),
('redes_youtube', '');
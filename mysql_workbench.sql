
CREATE DATABASE IF NOT EXISTS ojoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ojoDB;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_hash VARCHAR(64) NOT NULL COMMENT 'Hash SHA-256 del nombre',
    email_hash VARCHAR(64) NOT NULL UNIQUE COMMENT 'Hash SHA-256 del email',
    password_hash VARCHAR(64) NOT NULL COMMENT 'Hash SHA-256 de la contraseña',
    ubicacion VARCHAR(50) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_hash (email_hash),
    INDEX idx_ubicacion (ubicacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS denuncias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    categoria ENUM('bache', 'alumbrado', 'basura') NOT NULL,
    tipo ENUM('privada', 'publica') NOT NULL,
    municipio VARCHAR(50) NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT NOT NULL,
    imagenes JSON NULL COMMENT 'Array JSON con rutas de imágenes',
    estado ENUM('pendiente', 'recibida', 'proceso', 'resuelta') DEFAULT 'pendiente',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (usuario_id),
    INDEX idx_estado (estado),
    INDEX idx_categoria (categoria),
    INDEX idx_municipio (municipio),
    INDEX idx_fecha_creacion (fecha_creacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

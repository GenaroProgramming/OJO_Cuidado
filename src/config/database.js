const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ojoDB',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function crearBaseDatosSiNoExiste() {
  const dbName = dbConfig.database;
  
  const configSinDB = {
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    port: dbConfig.port
  };

  try {
    const connection = await mysql.createConnection(configSinDB);
    
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`Base de datos '${dbName}' verificada/creada`);
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('Error al crear la base de datos:', error.message);
    return false;
  }
}

const pool = mysql.createPool(dbConfig);

async function crearTablasSiNoExisten() {
  try {
    const connection = await pool.getConnection();
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre_hash VARCHAR(64) NOT NULL COMMENT 'Hash SHA-256 del nombre',
        email_hash VARCHAR(64) NOT NULL UNIQUE COMMENT 'Hash SHA-256 del email',
        password_hash VARCHAR(64) NOT NULL COMMENT 'Hash SHA-256 de la contraseña',
        ubicacion VARCHAR(50) NOT NULL,
        fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email_hash (email_hash),
        INDEX idx_ubicacion (ubicacion)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
   
    await connection.execute(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    console.log('Tablas verificadas/creadas correctamente');
    connection.release();
    return true;
  } catch (error) {
    console.error('Error al crear las tablas:', error.message);
    return false;
  }
}

async function testConnection() {
  try {
    await crearBaseDatosSiNoExiste();
    
    const connection = await pool.getConnection();
    console.log('Conexión a MySQL establecida correctamente');
    connection.release();
    
    await crearTablasSiNoExisten();
    
    return true;
  } catch (error) {
    console.error('❌ Error al conectar con MySQL:', error.message);
    return false;
  }
}

async function query(sql, params = []) {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Error en query:', error.message);
    throw error;
  }
}

module.exports = {
  pool,
  query,
  testConnection
};


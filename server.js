const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./src/config/database');
const authRoutes = require('./src/routes/authRoutes');
const denunciaRoutes = require('./src/routes/denunciaRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/denuncias', denunciaRoutes);

// Ruta para verificar el cifrado SHA-256
app.get('/api/test-hash', (req, res) => {
  const { hashearPassword, cifrarDatosSensibles } = require('./src/utils/hasher');
  
  const ejemplo = {
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    password: 'miPassword123'
  };

  const resultado = {
    original: ejemplo,
    password_hash: hashearPassword(ejemplo.password),
    nombre_hash: cifrarDatosSensibles(ejemplo.nombre),
    email_hash: cifrarDatosSensibles(ejemplo.email),
    mensaje: 'Estos son los hashes SHA-256 de los datos sensibles'
  };

  res.json({
    success: true,
    data: resultado,
    algoritmo: 'SHA-2 256'
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

// Inicializar servidor
async function iniciarServidor() {
  // Probar conexión a la base de datos
  const dbConectada = await testConnection();
  
  if (!dbConectada) {
    console.log('⚠️  Advertencia: No se pudo conectar a la base de datos');
    console.log('⚠️  Asegúrate de que MySQL esté corriendo y la base de datos esté creada');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}

iniciarServidor();



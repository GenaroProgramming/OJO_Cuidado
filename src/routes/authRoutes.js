const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');

// Rutas de autenticación
router.post('/registro', AuthController.registrar);
router.post('/login', AuthController.login);
router.get('/perfil/:usuarioId', AuthController.obtenerPerfil);
router.put('/perfil/:usuarioId', AuthController.actualizarPerfil);

module.exports = router;



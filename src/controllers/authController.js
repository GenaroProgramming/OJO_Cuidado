const Usuario = require('../models/Usuario');

class AuthController {

  static async registrar(req, res) {
    try {
      const { nombre, email, password, ubicacion } = req.body;

      if (!nombre || !email || !password || !ubicacion) {
        return res.status(400).json({
          success: false,
          message: 'Todos los campos son requeridos'
        });
      }
      const usuarioExistente = await Usuario.buscarPorEmail(email);
      if (usuarioExistente) {
        return res.status(409).json({
          success: false,
          message: 'El correo electrónico ya está registrado'
        });
      }

      const nuevoUsuario = await Usuario.crear({
        nombre,
        email,
        password,
        ubicacion
      });

      res.status(201).json({
        success: true,
        message: 'Usuario registrado correctamente',
        data: {
          id: nuevoUsuario.id,
          ubicacion: nuevoUsuario.ubicacion
        }
      });
    } catch (error) {
      console.error('Error en registro:', error);
      res.status(500).json({
        success: false,
        message: 'Error al registrar usuario',
        error: error.message
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email y contraseña son requeridos'
        });
      }

      const usuario = await Usuario.verificarCredenciales(email, password);

      if (!usuario) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales incorrectas'
        });
      }

      res.json({
        success: true,
        message: 'Login exitoso',
        data: {
          id: usuario.id,
          ubicacion: usuario.ubicacion
        }
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({
        success: false,
        message: 'Error al iniciar sesión',
        error: error.message
      });
    }
  }

  static async obtenerPerfil(req, res) {
    try {
      const { usuarioId } = req.params;

      const usuario = await Usuario.buscarPorId(usuarioId);

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        data: usuario
      });
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener perfil',
        error: error.message
      });
    }
  }

  static async actualizarPerfil(req, res) {
    try {
      const { usuarioId } = req.params;
      const { ubicacion, password } = req.body;

      const datosActualizar = {};
      if (ubicacion) datosActualizar.ubicacion = ubicacion;
      if (password) datosActualizar.password = password;

      if (Object.keys(datosActualizar).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No hay datos para actualizar'
        });
      }

      const usuario = await Usuario.actualizar(usuarioId, datosActualizar);

      res.json({
        success: true,
        message: 'Perfil actualizado correctamente',
        data: usuario
      });
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      res.status(500).json({
        success: false,
        message: 'Error al actualizar perfil',
        error: error.message
      });
    }
  }
}

module.exports = AuthController;



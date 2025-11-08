const Denuncia = require('../models/Denuncia');

class DenunciaController {
  /**
   * Crear una nueva denuncia
   */
  static async crear(req, res) {
    try {
      const { categoria, tipo, municipio, titulo, descripcion, usuario_id } = req.body;
      const usuarioId = usuario_id;

      if (!categoria || !tipo || !municipio || !titulo || !descripcion) {
        return res.status(400).json({
          success: false,
          message: 'Todos los campos son requeridos'
        });
      }

      let imagenes = [];
      if (req.files && req.files.length > 0) {
        imagenes = req.files.map(file => ({
          nombre: file.filename,
          ruta: `/uploads/${file.filename}`,
          tipo: file.mimetype
        }));
      }

      const nuevaDenuncia = await Denuncia.crear({
        usuario_id: usuarioId,
        categoria,
        tipo,
        municipio,
        titulo,
        descripcion,
        imagenes
      });

      res.status(201).json({
        success: true,
        message: 'Denuncia creada correctamente',
        data: nuevaDenuncia
      });
    } catch (error) {
      console.error('Error al crear denuncia:', error);
      res.status(500).json({
        success: false,
        message: 'Error al crear denuncia',
        error: error.message
      });
    }
  }

  static async obtenerPorUsuario(req, res) {
    try {
      const { usuarioId } = req.params;
      const { estado } = req.query;

      const denuncias = await Denuncia.obtenerPorUsuario(usuarioId, estado);

      res.json({
        success: true,
        data: denuncias,
        total: denuncias.length
      });
    } catch (error) {
      console.error('Error al obtener denuncias:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener denuncias',
        error: error.message
      });
    }
  }

  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const denuncia = await Denuncia.buscarPorId(id);

      if (!denuncia) {
        return res.status(404).json({
          success: false,
          message: 'Denuncia no encontrada'
        });
      }

      res.json({
        success: true,
        data: denuncia
      });
    } catch (error) {
      console.error('Error al obtener denuncia:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener denuncia',
        error: error.message
      });
    }
  }

  static async actualizarEstado(req, res) {
    try {
      const { id } = req.params;
      const { estado } = req.body;

      if (!estado) {
        return res.status(400).json({
          success: false,
          message: 'El estado es requerido'
        });
      }

      const estadosValidos = ['pendiente', 'recibida', 'proceso', 'resuelta'];
      if (!estadosValidos.includes(estado)) {
        return res.status(400).json({
          success: false,
          message: 'Estado no válido'
        });
      }

      const denuncia = await Denuncia.actualizarEstado(id, estado);

      res.json({
        success: true,
        message: 'Estado actualizado correctamente',
        data: denuncia
      });
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      res.status(500).json({
        success: false,
        message: 'Error al actualizar estado',
        error: error.message
      });
    }
  }

  static async obtenerTodas(req, res) {
    try {
      const { estado, municipio, categoria, tipo } = req.query;

      const denuncias = await Denuncia.obtenerTodas({
        estado,
        municipio,
        categoria,
        tipo
      });

      res.json({
        success: true,
        data: denuncias,
        total: denuncias.length
      });
    } catch (error) {
      console.error('Error al obtener denuncias:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener denuncias',
        error: error.message
      });
    }
  }
}

module.exports = DenunciaController;


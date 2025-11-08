const { query } = require('../config/database');

class Denuncia {
  /**
   * Crear una nueva denuncia
   * @param {object} datosDenuncia - {usuario_id, categoria, tipo, municipio, titulo, descripcion, imagenes}
   * @returns {Promise<object>} Denuncia creada
   */
  static async crear(datosDenuncia) {
    try {
      const sql = `
        INSERT INTO denuncias (
          usuario_id,
          categoria,
          tipo,
          municipio,
          titulo,
          descripcion,
          imagenes,
          estado,
          fecha_creacion
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente', NOW())
      `;

      const imagenesJson = datosDenuncia.imagenes ? JSON.stringify(datosDenuncia.imagenes) : null;

      const result = await query(sql, [
        datosDenuncia.usuario_id,
        datosDenuncia.categoria,
        datosDenuncia.tipo,
        datosDenuncia.municipio,
        datosDenuncia.titulo,
        datosDenuncia.descripcion,
        imagenesJson
      ]);

      return await this.buscarPorId(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener todas las denuncias de un usuario
   * @param {number} usuarioId - ID del usuario
   * @param {string} estado - Filtro por estado (opcional)
   * @returns {Promise<array>} Lista de denuncias
   */
  static async obtenerPorUsuario(usuarioId, estado = null) {
    try {
      let sql = `
        SELECT 
          id,
          categoria,
          tipo,
          municipio,
          titulo,
          descripcion,
          imagenes,
          estado,
          fecha_creacion,
          fecha_actualizacion
        FROM denuncias 
        WHERE usuario_id = ?
      `;

      const params = [usuarioId];

      if (estado && estado !== 'todos') {
        sql += ' AND estado = ?';
        params.push(estado);
      }

      sql += ' ORDER BY fecha_creacion DESC';

      const resultados = await query(sql, params);

      // Parsear JSON de imágenes
      return resultados.map(denuncia => {
        let imagenes = [];
        if (denuncia.imagenes) {
          if (typeof denuncia.imagenes === 'string') {
            try {
              imagenes = JSON.parse(denuncia.imagenes);
            } catch (e) {
              imagenes = [];
            }
          } else if (typeof denuncia.imagenes === 'object') {
            imagenes = denuncia.imagenes;
          }
        }
        return {
          ...denuncia,
          imagenes: imagenes
        };
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener una denuncia por ID
   * @param {number} id - ID de la denuncia
   * @returns {Promise<object|null>} Denuncia encontrada
   */
  static async buscarPorId(id) {
    try {
      const sql = `
        SELECT 
          d.*,
          u.ubicacion as usuario_ubicacion
        FROM denuncias d
        LEFT JOIN usuarios u ON d.usuario_id = u.id
        WHERE d.id = ?
      `;

      const resultados = await query(sql, [id]);

      if (resultados.length === 0) {
        return null;
      }

      const denuncia = resultados[0];
      
      if (denuncia.imagenes) {
        if (typeof denuncia.imagenes === 'string') {
          try {
            denuncia.imagenes = JSON.parse(denuncia.imagenes);
          } catch (e) {
            denuncia.imagenes = [];
          }
        } else if (typeof denuncia.imagenes === 'object') {
        } else {
          denuncia.imagenes = [];
        }
      } else {
        denuncia.imagenes = [];
      }

      return denuncia;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Actualizar estado de una denuncia
   * @param {number} id - ID de la denuncia
   * @param {string} estado - Nuevo estado
   * @returns {Promise<object>} Denuncia actualizada
   */
  static async actualizarEstado(id, estado) {
    try {
      const sql = `
        UPDATE denuncias 
        SET estado = ?, fecha_actualizacion = NOW()
        WHERE id = ?
      `;

      await query(sql, [estado, id]);
      return await this.buscarPorId(id);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener todas las denuncias (para administración)
   * @param {object} filtros - {estado, municipio, categoria}
   * @returns {Promise<array>} Lista de denuncias
   */
  static async obtenerTodas(filtros = {}) {
    try {
      let sql = `
        SELECT 
          d.*,
          u.ubicacion as usuario_ubicacion
        FROM denuncias d
        LEFT JOIN usuarios u ON d.usuario_id = u.id
        WHERE 1=1
      `;

      const params = [];

      // Filtrar por tipo si se especifica
      if (filtros.tipo) {
        sql += ' AND d.tipo = ?';
        params.push(filtros.tipo);
      }

      if (filtros.estado && filtros.estado !== 'todos') {
        sql += ' AND d.estado = ?';
        params.push(filtros.estado);
      }

      if (filtros.municipio) {
        sql += ' AND d.municipio = ?';
        params.push(filtros.municipio);
      }

      if (filtros.categoria) {
        sql += ' AND d.categoria = ?';
        params.push(filtros.categoria);
      }

      sql += ' ORDER BY d.fecha_creacion DESC';

      const resultados = await query(sql, params);

      // Parsear JSON de imágenes
      return resultados.map(denuncia => {
        let imagenes = [];
        if (denuncia.imagenes) {
          if (typeof denuncia.imagenes === 'string') {
            try {
              imagenes = JSON.parse(denuncia.imagenes);
            } catch (e) {
              imagenes = [];
            }
          } else if (typeof denuncia.imagenes === 'object') {
            imagenes = denuncia.imagenes;
          }
        }
        return {
          ...denuncia,
          imagenes: imagenes
        };
      });
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Denuncia;



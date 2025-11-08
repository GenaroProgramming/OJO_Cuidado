const { query } = require('../config/database');
const { hashearPassword, cifrarCamposUsuario } = require('../utils/hasher');

class Usuario {
  /**
   * Crear un nuevo usuario
   * @param {object} datosUsuario - {nombre, email, password, ubicacion}
   * @returns {Promise<object>} Usuario creado
   */
  static async crear(datosUsuario) {
    try {
      const passwordHash = hashearPassword(datosUsuario.password);
      
      const datosCifrados = cifrarCamposUsuario({
        nombre: datosUsuario.nombre,
        email: datosUsuario.email,
        password: passwordHash,
        ubicacion: datosUsuario.ubicacion
      });

      const sql = `
        INSERT INTO usuarios (
          nombre_hash, 
          email_hash, 
          password_hash, 
          ubicacion,
          fecha_registro
        ) VALUES (?, ?, ?, ?, NOW())
      `;

      const result = await query(sql, [
        datosCifrados.nombre_hash,
        datosCifrados.email_hash,
        datosCifrados.password,
        datosCifrados.ubicacion
      ]);

      return {
        id: result.insertId,
        nombre_hash: datosCifrados.nombre_hash,
        email_hash: datosCifrados.email_hash,
        ubicacion: datosCifrados.ubicacion
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Buscar usuario por email (comparando hash)
   * @param {string} email - Email del usuario
   * @returns {Promise<object|null>} Usuario encontrado o null
   */
  static async buscarPorEmail(email) {
    try {
      const { cifrarDatosSensibles } = require('../utils/hasher');
      const emailHash = cifrarDatosSensibles(email);

      const sql = 'SELECT * FROM usuarios WHERE email_hash = ?';
      const resultados = await query(sql, [emailHash]);

      return resultados.length > 0 ? resultados[0] : null;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Verificar credenciales de login
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña en texto plano
   * @returns {Promise<object|null>} Usuario si las credenciales son correctas
   */
  static async verificarCredenciales(email, password) {
    try {
      const usuario = await this.buscarPorEmail(email);
      
      if (!usuario) {
        return null;
      }

      const { hashearPassword } = require('../utils/hasher');
      const passwordHash = hashearPassword(password);

      if (usuario.password_hash === passwordHash) {
        return usuario;
      }

      return null;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener usuario por ID
   * @param {number} id - ID del usuario
   * @returns {Promise<object|null>} Usuario encontrado
   */
  static async buscarPorId(id) {
    try {
      const sql = 'SELECT id, nombre_hash, email_hash, ubicacion, fecha_registro FROM usuarios WHERE id = ?';
      const resultados = await query(sql, [id]);

      return resultados.length > 0 ? resultados[0] : null;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Actualizar perfil de usuario
   * @param {number} id - ID del usuario
   * @param {object} datos - {ubicacion, password}
   * @returns {Promise<object>} Usuario actualizado
   */
  static async actualizar(id, datos) {
    try {
      const campos = [];
      const valores = [];

      if (datos.ubicacion) {
        campos.push('ubicacion = ?');
        valores.push(datos.ubicacion);
      }

      if (datos.password) {
        const passwordHash = hashearPassword(datos.password);
        campos.push('password_hash = ?');
        valores.push(passwordHash);
      }

      if (campos.length === 0) {
        return await this.buscarPorId(id);
      }

      valores.push(id);
      const sql = `UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`;

      await query(sql, valores);
      return await this.buscarPorId(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Usuario;



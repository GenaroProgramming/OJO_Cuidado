const crypto = require('crypto');

/**
 * Función que aplica hash SHA-2 256 a una contraseña
 * @param {string} password La contraseña en texto plano
 * @returns {string} El hash en formato hexadecimal
 */
function hashearPassword(password) {
  const hash = crypto.createHash('sha256');
  hash.update(password);
  return hash.digest('hex');
}

/**
 * Función que cifra información sensible del usuario (nombre, correo) con SHA-256
 * @param {string} data Los datos a cifrar
 * @returns {string} El hash en formato hexadecimal
 */
function cifrarDatosSensibles(data) {
  if (!data) return null;
  const hash = crypto.createHash('sha256');
  hash.update(data);
  return hash.digest('hex');
}

/**
 * Función que cifra múltiples campos de un objeto
 * @param {object} datos Objeto con los datos a cifrar
 * @param {array} campos Array con los nombres de los campos a cifrar
 * @returns {object} Objeto con los campos cifrados
 */
function cifrarCamposUsuario(datos, campos = ['nombre', 'email']) {
  const datosCifrados = { ...datos };
  
  campos.forEach(campo => {
    if (datosCifrados[campo]) {
      datosCifrados[`${campo}_hash`] = cifrarDatosSensibles(datosCifrados[campo]);
    }
  });
  
  return datosCifrados;
}

module.exports = {
  hashearPassword,
  cifrarDatosSensibles,
  cifrarCamposUsuario
};

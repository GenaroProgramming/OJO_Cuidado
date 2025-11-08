const API_URL = 'http://localhost:3000/api';

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Error en la petición');
  }
  return data;
}

async function registrarUsuario(datosUsuario) {
  try {
    const response = await fetch(`${API_URL}/auth/registro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosUsuario)
    });

    const result = await handleResponse(response);
    
    if (result.data && result.data.id) {
      localStorage.setItem('usuarioId', result.data.id);
      localStorage.setItem('usuarioUbicacion', result.data.ubicacion);
    }

    return result;
  } catch (error) {
    console.error('Error al registrar:', error);
    throw error;
  }
}

async function iniciarSesion(email, password) {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const result = await handleResponse(response);
    
    if (result.data && result.data.id) {
      localStorage.setItem('usuarioId', result.data.id);
      localStorage.setItem('usuarioUbicacion', result.data.ubicacion);
    }

    return result;
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    throw error;
  }
}

function getUsuarioId() {
  return localStorage.getItem('usuarioId');
}

function isAuthenticated() {
  return getUsuarioId() !== null;
}

function cerrarSesion() {
  localStorage.removeItem('usuarioId');
  localStorage.removeItem('usuarioUbicacion');
  window.location.href = '/auth/login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const registroForm = document.querySelector('form');
  
  if (registroForm && window.location.pathname.includes('registro.html')) {
    registroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const nombre = registroForm.querySelector('input[type="name"]')?.value || 
                     registroForm.querySelector('input[placeholder*="Nombre"]')?.value;
      const email = registroForm.querySelector('input[type="text"]')?.value || 
                    registroForm.querySelector('input[placeholder*="Correo"]')?.value;
      const password = registroForm.querySelector('input[type="password"]')?.value;
      const ubicacion = registroForm.querySelector('select[name="ubicacion"]')?.value;

      if (!nombre || !email || !password || !ubicacion) {
        alert('Por favor, completa todos los campos');
        return;
      }

      try {
        const result = await registrarUsuario({ nombre, email, password, ubicacion });
        
        localStorage.setItem('usuarioNombre', nombre);
        localStorage.setItem('usuarioEmail', email);
        
        alert('Registro exitoso. Por favor inicia sesión.');
        window.location.href = '/auth/login.html';
      } catch (error) {
        alert('Error al registrar: ' + error.message);
      }
    });
  }

  if (registroForm && window.location.pathname.includes('login.html')) {
    registroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = registroForm.querySelector('input[type="text"]')?.value || 
                    registroForm.querySelector('input[placeholder*="Correo"]')?.value;
      const password = registroForm.querySelector('input[type="password"]')?.value;

      if (!email || !password) {
        alert('Por favor, ingresa tu correo y contraseña');
        return;
      }

      try {
        const result = await iniciarSesion(email, password);
        
        localStorage.setItem('usuarioEmail', email);
        
        alert('Inicio de sesión exitoso. Redirigiendo...');
        window.location.href = '/app/index.html';
      } catch (error) {
        alert('Error al iniciar sesión: ' + error.message);
      }
    });
  }
});


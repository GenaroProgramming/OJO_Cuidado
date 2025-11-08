// Configuración de la API
const API_URL = 'http://localhost:3000/api';

function getUsuarioId() {
  return localStorage.getItem('usuarioId');
}

function verificarAutenticacion() {
  if (!getUsuarioId()) {
    window.location.href = '/auth/login.html';
    return false;
  }
  return true;
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Error en la petición');
  }
  return data;
}


async function crearDenuncia(datosDenuncia) {
  try {
    const usuarioId = getUsuarioId();
    if (!usuarioId) {
      throw new Error('Usuario no autenticado');
    }

    const formData = new FormData();
    formData.append('usuario_id', usuarioId);
    formData.append('categoria', datosDenuncia.categoria);
    formData.append('tipo', datosDenuncia.tipo);
    formData.append('municipio', datosDenuncia.municipio);
    formData.append('titulo', datosDenuncia.titulo);
    formData.append('descripcion', datosDenuncia.descripcion);

    if (datosDenuncia.imagenes && datosDenuncia.imagenes.length > 0) {
      datosDenuncia.imagenes.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });
    }

    const response = await fetch(`${API_URL}/denuncias/crear`, {
      method: 'POST',
      body: formData
    });

    const result = await handleResponse(response);
    return result;
  } catch (error) {
    console.error('Error al crear denuncia:', error);
    throw error;
  }
}

async function obtenerMisDenuncias(estado = null) {
  try {
    const usuarioId = getUsuarioId();
    if (!usuarioId) {
      throw new Error('Usuario no autenticado');
    }

    let url = `${API_URL}/denuncias/usuario/${usuarioId}`;
    if (estado && estado !== 'todos') {
      url += `?estado=${estado}`;
    }

    const response = await fetch(url);
    const result = await handleResponse(response);
    return result.data || [];
  } catch (error) {
    console.error('Error al obtener denuncias:', error);
    throw error;
  }
}

async function obtenerDenunciasPublicas() {
  try {
    const response = await fetch(`${API_URL}/denuncias?tipo=publica`);
    const result = await handleResponse(response);
    return result.data || [];
  } catch (error) {
    console.error('Error al obtener denuncias públicas:', error);
    return [];
  }
}

function renderizarDenuncias(denuncias) {
  const contenedor = document.querySelector('.lista-denuncias') || 
                     document.querySelector('.cards-container') ||
                     document.querySelector('main') ||
                     document.body;

  if (!denuncias || denuncias.length === 0) {
    contenedor.innerHTML = '<p>No hay denuncias registradas</p>';
    return;
  }

  const esListaDenuncias = document.querySelector('.lista-denuncias');
  
  const html = denuncias.map(denuncia => {
    const estadoClass = denuncia.estado || 'pendiente';

    let imagenSrc = '../images/denuncia.jpeg'; 
    if (denuncia.imagenes && denuncia.imagenes.length > 0) {
      const primeraImagen = denuncia.imagenes[0];
      if (typeof primeraImagen === 'object' && primeraImagen.ruta) {
        imagenSrc = primeraImagen.ruta;
      } else if (typeof primeraImagen === 'string') {
        imagenSrc = primeraImagen;
      }
    }

    if (esListaDenuncias) {
      return `
        <div class="denuncia ${estadoClass}">
          <img src="${imagenSrc}" alt="imagen denuncia" />
          <div class="contenido">
            <h2>${denuncia.titulo || 'Sin título'}</h2>
            <p>${denuncia.descripcion || 'Sin descripción'}</p>
            <small>Categoría: ${denuncia.categoria} | Municipio: ${denuncia.municipio}</small>
          </div>
          <div class="estado ${estadoClass}">
            <span>${denuncia.estado || 'Pendiente'}</span>
            <div class="iconos">
              <span>❤️</span>
              <span>💬</span>
            </div>
          </div>
        </div>
      `;
    }
    
    return `
      <div class="card">
        <img src="${imagenSrc}" alt="${denuncia.titulo || 'Denuncia'}" />
        <div class="card-content">
          <p><strong>${denuncia.municipio || 'Sin municipio'}</strong> | ${denuncia.estado || 'Pendiente'}</p>
          <h3>${denuncia.titulo || 'Sin título'}</h3>
          <p>${denuncia.descripcion || 'Sin descripción'}</p>
        </div>
      </div>
    `;
  }).join('');

  contenedor.innerHTML = html;
}

async function obtenerPerfil() {
  try {
    const usuarioId = getUsuarioId();
    if (!usuarioId) {
      throw new Error('Usuario no autenticado');
    }

    const response = await fetch(`${API_URL}/auth/perfil/${usuarioId}`);
    const result = await handleResponse(response);
    return result.data;
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    throw error;
  }
}

async function actualizarPerfil(datosPerfil) {
  try {
    const usuarioId = getUsuarioId();
    if (!usuarioId) {
      throw new Error('Usuario no autenticado');
    }

    const response = await fetch(`${API_URL}/auth/perfil/${usuarioId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosPerfil)
    });

    const result = await handleResponse(response);
    return result;
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    throw error;
  }
}

async function cargarDatosPerfil() {
  try {
    const perfil = await obtenerPerfil();

    const nombreUsuario = localStorage.getItem('usuarioNombre');
    const emailUsuario = localStorage.getItem('usuarioEmail');
    
    const nombreInput = document.getElementById('nombre');
    const correoInput = document.getElementById('correo');
    
    if (nombreInput && nombreUsuario) {
      nombreInput.value = nombreUsuario;
    }
    
    if (correoInput && emailUsuario) {
      correoInput.value = emailUsuario;
    }
    
    const ubicacionSelect = document.getElementById('ubicacion');
    if (ubicacionSelect && perfil.ubicacion) {
      ubicacionSelect.value = perfil.ubicacion;
    }
    
    const denuncias = await obtenerMisDenuncias();
    const totalDenuncias = denuncias.length;
    
    const actividadItems = document.querySelectorAll('.actividad-item');
    if (actividadItems.length >= 2) {
      const postItem = actividadItems[1];
      const postSpan = postItem.querySelector('span:last-child');
      if (postSpan) {
        postSpan.textContent = totalDenuncias;
      }
    }
    
    if (perfil.fecha_registro) {
      const fechaRegistro = new Date(perfil.fecha_registro).toLocaleDateString('es-ES');
      console.log('Fecha de registro:', fechaRegistro);
    }
    
  } catch (error) {
    console.error('Error al cargar perfil:', error);
    alert('Error al cargar los datos del perfil');
  }
}


document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('/app/')) {
    if (!verificarAutenticacion()) {
      return;
    }
  }
  const denunciaForm = document.querySelector('form');
  
  if (denunciaForm && window.location.pathname.includes('denuncia.html')) {
    denunciaForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const categoria = document.getElementById('categoria')?.value;
      const tipo = document.getElementById('tipo')?.value;
      const municipio = document.getElementById('municipio')?.value;
      const titulo = document.getElementById('titulo')?.value;
      const descripcion = document.getElementById('descripcion')?.value;
      const imagenesInput = document.getElementById('imagenes');
      const imagenes = imagenesInput?.files ? Array.from(imagenesInput.files) : [];

      if (!categoria || !tipo || !municipio || !titulo || !descripcion) {
        alert('Por favor, completa todos los campos requeridos');
        return;
      }

      try {
        const result = await crearDenuncia({
          categoria,
          tipo,
          municipio,
          titulo,
          descripcion,
          imagenes
        });
        
        alert('Denuncia creada exitosamente');
        window.location.href = '/app/misDenuncias.html';
      } catch (error) {
        alert('Error al crear denuncia: ' + error.message);
      }
    });
  }

  if (window.location.pathname.includes('misDenuncias.html')) {
    cargarDenuncias();
    
    const filtroEstado = document.getElementById('estado');
    if (filtroEstado) {
      filtroEstado.addEventListener('change', async (e) => {
        const estado = e.target.value;
        await cargarDenuncias(estado);
      });
    }
  }

  if (window.location.pathname.includes('index.html') || 
      window.location.pathname.includes('dashboard.html')) {
    cargarDenuncias();
  }

  if (window.location.pathname.includes('miPerfil.html')) {
    cargarDatosPerfil();
    
    const perfilForm = document.querySelector('form');
    if (perfilForm) {
      perfilForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nombre = document.getElementById('nombre')?.value;
        const correo = document.getElementById('correo')?.value;
        const contrasena = document.getElementById('contrasena')?.value;
        const ubicacion = document.getElementById('ubicacion')?.value;

        try {
          const datosActualizar = {};
          if (ubicacion) datosActualizar.ubicacion = ubicacion;
          if (contrasena) datosActualizar.password = contrasena;
          
          await actualizarPerfil(datosActualizar);
          alert('Perfil actualizado exitosamente');
          location.reload();
        } catch (error) {
          alert('Error al actualizar perfil: ' + error.message);
        }
      });
    }
  }
});

async function cargarDenuncias(estado = null) {
  try {
    const denuncias = await obtenerMisDenuncias(estado);
    renderizarDenuncias(denuncias);
  } catch (error) {
    console.error('Error al cargar denuncias:', error);
    alert('Error al cargar denuncias: ' + error.message);
  }
}

async function cargarDenunciasPublicas() {
  try {
    const denuncias = await obtenerDenunciasPublicas();
    renderizarDenuncias(denuncias);
  } catch (error) {
    console.error('Error al cargar denuncias públicas:', error);
  }
}

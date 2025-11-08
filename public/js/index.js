// Script para el index principal (página pública)
const API_URL = 'http://localhost:3000/api';

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Error en la petición');
  }
  return data;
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
  const contenedor = document.querySelector('.cards-container');
  
  if (!contenedor) return;

  if (!denuncias || denuncias.length === 0) {
    contenedor.innerHTML = '<p style="text-align: center; padding: 20px;">No hay denuncias públicas disponibles</p>';
    return;
  }

  const html = denuncias.map(denuncia => {
    let imagenSrc = './images/denuncia.jpeg'; 
    if (denuncia.imagenes && denuncia.imagenes.length > 0) {
      const primeraImagen = denuncia.imagenes[0];
      if (typeof primeraImagen === 'object' && primeraImagen.ruta) {
        imagenSrc = primeraImagen.ruta;
      } else if (typeof primeraImagen === 'string') {
        imagenSrc = primeraImagen;
      }
    }
  
    const municipioMap = {
      'izucar': 'Izúcar de Matamoros',
      'atlixco': 'Atlixco',
      'tepeojuma': 'Tepeojuma'
    };
    const municipioNombre = municipioMap[denuncia.municipio] || denuncia.municipio || 'Sin municipio';
    
    return `
      <div class="card">
        <img src="${imagenSrc}" alt="${denuncia.titulo || 'Denuncia'}" onerror="this.src='./images/denuncia.jpeg'" />
        <div class="card-content">
          <p><strong>${municipioNombre}</strong> | ${denuncia.estado || 'Pendiente'}</p>
          <h3>${denuncia.titulo || 'Sin título'}</h3>
          <p>${denuncia.descripcion || 'Sin descripción'}</p>
        </div>
      </div>
    `;
  }).join('');

  contenedor.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Script index.js cargado correctamente');
  const contenedor = document.querySelector('.cards-container');
  
  if (!contenedor) {
    console.error('No se encontró el contenedor .cards-container');
    return;
  }
  
  try {
    console.log('Obteniendo denuncias públicas...');
    const denuncias = await obtenerDenunciasPublicas();
    console.log('Denuncias obtenidas:', denuncias);
    renderizarDenuncias(denuncias);
  } catch (error) {
    console.error('Error al cargar denuncias:', error);
    contenedor.innerHTML = '<p style="text-align: center; padding: 20px; color: red;">Error al cargar denuncias. Verifica la consola para más detalles.</p>';
  }
});


# Plataforma de Denuncias Ciudadanas - Ojo Cuidado

Plataforma web para que los ciudadanos reporten incidentes urbanos (baches, basura, alumbrado) con implementación de cifrado SHA-2 256 para proteger datos sensibles.

## Características

- ✅ Registro e inicio de sesión de usuarios
- ✅ Creación de denuncias ciudadanas
- ✅ Gestión de denuncias por usuario
- ✅ Cifrado SHA-2 256 para datos sensibles (nombre, email, contraseña)
- ✅ Subida de imágenes para denuncias
- ✅ Filtros por estado y categoría
- ✅ Base de datos MySQL

## Requisitos Previos

- Node.js (v14 o superior)
- MySQL (v8.0 o superior)
- npm o yarn

## Instalación

### 1. Clonar o descargar el proyecto

```bash
cd Ojo_Cuidado
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar base de datos MySQL

1. Crear la base de datos ejecutando el script SQL:

```bash
mysql -u root -p < database.sql
```

O ejecuta manualmente en MySQL:

```sql
CREATE DATABASE ojo_cuidado;
USE ojo_cuidado;
-- Luego ejecuta el contenido de database.sql
```

### 4. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto (puedes copiar `.env.example`):

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=ojo_cuidado
DB_PORT=3306
PORT=3000
```

### 5. Crear directorio para uploads

El directorio se crea automáticamente, pero puedes crearlo manualmente:

```bash
mkdir -p public/uploads
```

## Ejecución

### Modo desarrollo (con nodemon)

```bash
npm run dev
```

### Modo producción

```bash
npm start
```

El servidor estará disponible en: `http://localhost:3000`

## Estructura del Proyecto

```
Ojo_Cuidado/
├── public/                 # Archivos estáticos (HTML, CSS, JS frontend)
│   ├── app/               # Páginas de la aplicación
│   ├── auth/              # Páginas de autenticación
│   ├── css/               # Estilos
│   ├── images/            # Imágenes
│   └── uploads/           # Imágenes subidas por usuarios
├── src/
│   ├── config/            # Configuración (base de datos)
│   ├── controllers/       # Controladores (lógica de negocio)
│   ├── models/            # Modelos (interacción con BD)
│   ├── routes/            # Rutas de la API
│   └── utils/             # Utilidades (hasher SHA-256)
├── database.sql           # Script de inicialización de BD
├── server.js              # Servidor Express principal
└── package.json           # Dependencias del proyecto
```

## API Endpoints

### Autenticación

- `POST /api/auth/registro` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/perfil/:usuarioId` - Obtener perfil de usuario

### Denuncias

- `POST /api/denuncias/crear` - Crear nueva denuncia (con imágenes)
- `GET /api/denuncias/usuario/:usuarioId` - Obtener denuncias de un usuario
- `GET /api/denuncias/:id` - Obtener denuncia por ID
- `PUT /api/denuncias/:id/estado` - Actualizar estado de denuncia
- `GET /api/denuncias` - Obtener todas las denuncias (con filtros)

### Utilidades

- `GET /api/test-hash` - Probar cifrado SHA-256

## Cifrado SHA-2 256

El proyecto implementa cifrado SHA-2 256 para proteger datos sensibles:

- **Contraseñas**: Se hashean con SHA-256 antes de almacenarse
- **Nombres**: Se cifran con SHA-256 antes de almacenarse
- **Emails**: Se cifran con SHA-256 antes de almacenarse

### Ejemplo de uso:

```javascript
const { hashearPassword, cifrarDatosSensibles } = require('./src/utils/hasher');

// Cifrar contraseña
const passwordHash = hashearPassword('miPassword123');

// Cifrar datos sensibles
const nombreHash = cifrarDatosSensibles('Juan Pérez');
const emailHash = cifrarDatosSensibles('juan@example.com');
```

### Probar cifrado:

Visita: `http://localhost:3000/api/test-hash`

## Base de Datos

### Tabla: usuarios

- `id` - ID único del usuario
- `nombre_hash` - Hash SHA-256 del nombre
- `email_hash` - Hash SHA-256 del email
- `password_hash` - Hash SHA-256 de la contraseña
- `ubicacion` - Ubicación del usuario
- `fecha_registro` - Fecha de registro

### Tabla: denuncias

- `id` - ID único de la denuncia
- `usuario_id` - ID del usuario que creó la denuncia
- `categoria` - Categoría (bache, alumbrado, basura)
- `tipo` - Tipo (privada, publica)
- `municipio` - Municipio
- `titulo` - Título de la denuncia
- `descripcion` - Descripción detallada
- `imagenes` - JSON con rutas de imágenes
- `estado` - Estado (pendiente, recibida, proceso, resuelta)
- `fecha_creacion` - Fecha de creación
- `fecha_actualizacion` - Fecha de última actualización

## Uso de la Aplicación

1. **Registro**: Los usuarios se registran con nombre, email, contraseña y ubicación
2. **Login**: Los usuarios inician sesión con email y contraseña
3. **Crear Denuncia**: Los usuarios autenticados pueden crear denuncias con:
   - Categoría (bache, alumbrado, basura)
   - Tipo (privada, pública)
   - Municipio
   - Título y descripción
   - Imágenes (opcional)
4. **Mis Denuncias**: Los usuarios pueden ver y filtrar sus denuncias por estado

## Notas de Seguridad

- Los datos sensibles (nombre, email) se almacenan como hash SHA-256
- Las contraseñas nunca se almacenan en texto plano
- Se recomienda usar HTTPS en producción
- Considera implementar JWT para autenticación en producción

## Tecnologías Utilizadas

- **Backend**: Node.js, Express.js
- **Base de Datos**: MySQL
- **Cifrado**: SHA-2 256 (crypto nativo de Node.js)
- **Subida de Archivos**: Multer
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)

## Desarrollo Futuro

- Implementar JWT para autenticación
- Agregar validación de email
- Implementar recuperación de contraseña
- Agregar mapa interactivo para ubicación
- Sistema de notificaciones
- Panel de administración

## Autor

Proyecto desarrollado para la plataforma de denuncias ciudadanas.

## Licencia

Este proyecto es de uso educativo.



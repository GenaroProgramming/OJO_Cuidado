# Instrucciones Rápidas de Instalación

## Paso 1: Instalar Dependencias

```bash
npm install
```

## Paso 2: Configurar Base de Datos MySQL

1. Abre MySQL y ejecuta el script `database.sql`:

```bash
mysql -u root -p < database.sql
```

O copia y pega el contenido de `database.sql` en tu cliente MySQL.

## Paso 3: Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=ojo_cuidado
DB_PORT=3306
PORT=3000
```

**IMPORTANTE**: Reemplaza `tu_password_mysql` con tu contraseña real de MySQL.

## Paso 4: Iniciar el Servidor

```bash
npm start
```

O en modo desarrollo:

```bash
npm run dev
```

## Paso 5: Probar la Aplicación

1. Abre tu navegador en: `http://localhost:3000`
2. Ve a registro y crea una cuenta
3. Inicia sesión
4. Crea una denuncia

## Probar el Cifrado SHA-256

Visita: `http://localhost:3000/api/test-hash`

Esto mostrará un ejemplo de cómo se cifran los datos sensibles (nombre, email, contraseña) con SHA-2 256.

## Solución de Problemas

### Error de conexión a MySQL

- Verifica que MySQL esté corriendo
- Verifica las credenciales en el archivo `.env`
- Asegúrate de que la base de datos `ojo_cuidado` esté creada

### Error al instalar dependencias

```bash
rm -rf node_modules package-lock.json
npm install
```

### El servidor no inicia

- Verifica que el puerto 3000 no esté en uso
- Cambia el puerto en el archivo `.env` si es necesario

## Estructura de Archivos Importantes

- `server.js` - Servidor Express principal
- `database.sql` - Script de inicialización de BD
- `src/utils/hasher.js` - Funciones de cifrado SHA-256
- `src/models/` - Modelos de datos (Usuario, Denuncia)
- `src/controllers/` - Controladores (lógica de negocio)
- `src/routes/` - Rutas de la API
- `public/` - Archivos frontend (HTML, CSS, JS)

## Endpoints de la API

### Autenticación
- `POST /api/auth/registro` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Denuncias
- `POST /api/denuncias/crear` - Crear denuncia
- `GET /api/denuncias/usuario/:usuarioId` - Obtener denuncias del usuario
- `GET /api/denuncias/:id` - Obtener denuncia por ID

### Utilidades
- `GET /api/test-hash` - Probar cifrado SHA-256



# Planify

Aplicación web para organizar eventos mediante tableros, columnas y tareas. Proyecto grupal para Mediapila.

## Funcionalidades

- Crear y organizar tableros para distintos eventos.
- Gestionar tareas en columnas, con prioridad y fecha límite.
- Iniciar sesión para acceder a los tableros.
- Buscar contenido y usar el modo noche.

## Tecnologías

- **Frontend:** HTML, CSS, JavaScript y Bootstrap.
- **Backend:** Node.js y Express.
- **Base de datos:** MongoDB con Mongoose.

## Requisitos

- Node.js y npm.
- Una instancia de MongoDB local o en la nube.
- Visual Studio Code con la extensión Live Server para servir el frontend.

## Configuración y ejecución

### 1. Configurar el backend

Desde la carpeta raíz del proyecto, instala las dependencias:

```bash
cd back
npm install
```

Crea un archivo `back/.env` con la configuración de MongoDB y una clave secreta para los tokens:

```env
MONGO_URI=tu_uri_de_mongodb
JWT_SECRET=reemplaza_esto_por_una_clave_secreta
PORT=4000
```

Inicia el servidor desde `back`:

```bash
node server.js
```

La API estará disponible en `http://localhost:4000`.

### 2. Abrir el frontend

En Visual Studio Code, abre `front/login.html` con Live Server. El frontend se conecta a la API en `http://localhost:4000`.

## Datos de demostración

Para cargar tableros, tareas y un usuario de prueba, ejecuta desde la carpeta `back`:

```bash
node seed.js
```

Luego puedes iniciar sesión con:

- **Email:** `admin@planify.com`
- **Contraseña:** `admin1234`

> **Importante:** el script de datos de demostración elimina primero los datos existentes de usuarios, tableros, columnas y tareas. Úsalo solo en desarrollo o demostración; no lo ejecutes sobre una base de datos con información que quieras conservar.

## Estructura del proyecto

```text
back/
  config/       Conexión a MongoDB
  controllers/  Lógica de las rutas
  middlewares/  Autenticación
  models/       Modelos de datos
  routes/       Rutas de la API
  seed.js       Datos de demostración
  server.js     Inicio del servidor
front/
  css/          Estilos
  img/          Imágenes para los eventos
  js/           Lógica del frontend
  *.html        Pantallas de la aplicación
```

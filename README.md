# Mi colección de videojuegos API · versión JavaScript

API REST para gestionar una colección personal de videojuegos. Los usuarios
pueden registrarse, iniciar sesión y gestionar sus videojuegos y notas personales.

La API está hecha con **Node.js, Express y MongoDB (Mongoose)**, en JavaScript.

## Requisitos

- **Node.js 22 o superior** y npm.
- **MongoDB**, para guardar los datos. Durante el desarrollo usamos MongoDB
  en un contenedor Docker.

```bash
node --version
npm --version
docker --version
```

## Instalación

```bash
git clone https://github.com/Squinnigol/mi-coleccion-videojuegos.git
cd mi-coleccion-videojuegos
npm install
cp .env.example .env
```

Edita el archivo `.env` y sustituye `JWT_SECRET` por una cadena larga y
aleatoria. No publiques el archivo `.env`: contiene la configuración privada.

## Variables de entorno

El archivo `.env` contiene la configuración de la aplicación. Puedes crearlo
a partir de `.env.example`.

| Variable | Para qué sirve |
|---|---|
| `APP_PORT` | Puerto en el que escucha la API. |
| `MONGO_URI` | Dirección de conexión y nombre de la base de datos MongoDB. |
| `JWT_SECRET` | Clave secreta utilizada para firmar los tokens JWT. |

## Arrancar el proyecto

La primera vez, crea y arranca un contenedor de MongoDB:

```bash
docker run -d --name mi-coleccion-mongodb -p 127.0.0.1:27017:27017 -v mi-coleccion-mongodb-data:/data/db mongo:8.0
```

En los siguientes arranques, si el contenedor ya existe pero está detenido:

```bash
docker start mi-coleccion-mongodb
```

Después, arranca la API:

```bash
npm run dev
```

La API estará disponible en `http://localhost:3001/api`. Para comprobar que
responde, abre `http://localhost:3001/api/health`.

Para detener la API, pulsa `Ctrl + C` en el terminal donde está en ejecución.

## Tests

Los tests unitarios utilizan **Vitest** y no necesitan conexión a la base de
datos. Comprueban el middleware de administrador y la función de permisos.

```bash
npm test          # modo watch: se repiten al guardar
npm run test:run  # una sola vez
```

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/health` | Público | Comprobar que la API responde |
| POST | `/api/auth/register` | Público | Registrar un usuario |
| POST | `/api/auth/login` | Público | Iniciar sesión y obtener un token |
| GET | `/api/auth/users` | Administrador | Listar usuarios |
| GET | `/api/videojuegos` | Público | Listar videojuegos |
| POST | `/api/videojuegos` | Autenticado | Crear un videojuego |
| PATCH | `/api/videojuegos/:id` | Propietario o admin | Editar un videojuego |
| DELETE | `/api/videojuegos/:id` | Propietario o admin | Borrar un videojuego |
| POST | `/api/videojuegos/:id/notas` | Propietario o admin | Añadir una nota |
| DELETE | `/api/videojuegos/:id/notas/:notaId` | Propietario o admin | Borrar una nota |

Las rutas protegidas necesitan el token obtenido en el login, enviado en la
cabecera `Authorization: Bearer <token>`.

## Estructura del proyecto

```text
src/
├── index.js          # Arranque de la aplicación
├── config/           # Conexión a MongoDB y constantes
├── routes/           # Rutas de la API
├── controllers/     # Funciones que procesan las peticiones
├── models/           # Modelos de usuario y videojuego
├── middlewares/      # Autenticación, autorización y errores
└── utils/            # HttpError y funciones de permisos
__tests__/            # Tests unitarios
postman/              # Carpeta para la colección de Postman
```
## Administrador de prueba

El registro público crea siempre usuarios con el rol `user`. Para preparar
un administrador en el entorno local:

1. Registra un usuario mediante `/api/auth/register`.
2. Con MongoDB en marcha, cambia el rol de ese usuario. Sustituye
   `correo@ejemplo.com` por el correo con el que lo registraste:

```bash
docker exec -it mi-coleccion-mongodb mongosh mi_coleccion_videojuegos --eval 'db.users.updateOne({ email: "correo@ejemplo.com" }, { $set: { role: "admin" } })'
```

3. Inicia sesión de nuevo para obtener un token con el rol actualizado.
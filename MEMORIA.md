# Mi colección de videojuegos — Memoria técnica

## 1. Descripción de la API

### 1.1. Qué problema resuelve

La API permite gestionar una colección de videojuegos. Cada usuario puede
registrarse, iniciar sesión y guardar videojuegos con su título, plataforma
y estado. También puede añadir notas personales a sus videojuegos.

La aplicación es una API REST desarrollada con JavaScript, Node.js, Express,
MongoDB y Mongoose. Las peticiones se realizan mediante un cliente como
Postman; no hay una interfaz frontend.

### 1.2. Usuarios y roles

La aplicación utiliza dos roles:

- `user`: puede crear videojuegos y modificar o borrar los suyos.
- `admin`: puede gestionar los videojuegos de todos los usuarios y acceder
  a la lista de usuarios.

El registro público asigna siempre el rol `user`.

### 1.3. Entidades

El modelo tiene tres entidades: usuarios, videojuegos y notas. Los usuarios y
los videojuegos se guardan en dos colecciones de MongoDB. Las notas se guardan
como subdocumentos dentro de cada videojuego.

## 2. Por qué MongoDB

MongoDB es una base de datos orientada a documentos. Los documentos se agrupan
en colecciones y contienen campos con sus valores.

Se ha elegido MongoDB porque permite guardar las notas dentro del documento
de cada videojuego. Así, las notas se obtienen junto con el videojuego al que
pertenecen.

Mongoose permite definir los modelos y sus validaciones desde JavaScript,
además de realizar consultas a MongoDB.

## 3. Modelo de datos

### 3.1. Usuario

El modelo `User` contiene nombre de usuario, correo electrónico, contraseña
protegida y rol. El nombre y el correo son únicos. El rol puede ser `user` o
`admin`; por defecto es `user`.

### 3.2. Videojuego

El modelo `Videojuego` contiene título, plataforma y estado. Los estados
permitidos son `pendiente`, `jugando` y `completado`.

Cada videojuego guarda una referencia a su propietario mediante un
identificador de usuario. También contiene una lista de notas.

### 3.3. Nota

Cada nota es un subdocumento embebido en un videojuego y contiene un campo de
texto. Cuando se elimina el videojuego, también se eliminan sus notas.

## 4. Arquitectura

El proyecto separa las responsabilidades en varias carpetas:

- `routes`: relaciona cada método y URL con su controlador.
- `controllers`: procesa las peticiones, comprueba permisos y prepara respuestas.
- `models`: define la estructura y las validaciones de los datos con Mongoose.
- `middlewares`: comprueba la autenticación y el rol, y gestiona los errores.
- `utils`: contiene la clase `HttpError` y las funciones de permisos.
- `config`: contiene la conexión a MongoDB y las constantes de roles.

Cuando llega una petición, Express la dirige a la ruta correspondiente.
Si la ruta está protegida, los middlewares comprueban el token y, cuando es
necesario, el rol. Después, el controlador realiza la operación y responde.

Los errores se gestionan de forma centralizada mediante `errorHandler`,
que devuelve un código HTTP y un mensaje.

## 5. Seguridad

### 5.1. Registro y login

En el registro se comprueba que la contraseña tenga al menos ocho caracteres
y coincida con su repetición. Después, bcrypt genera un hash que se guarda
en lugar de la contraseña original.

En el login, la aplicación busca al usuario por su correo y utiliza bcrypt
para comparar la contraseña recibida con el hash almacenado. Si las
credenciales son correctas, genera un token JWT.

### 5.2. Autenticación y roles

El token contiene el identificador, el nombre y el rol del usuario, y caduca
después de 24 horas. Las rutas protegidas reciben el token en la cabecera
`Authorization: Bearer <token>`.

El middleware `isAuthenticated` verifica el token. El middleware `isAdmin`
comprueba si el usuario tiene el rol `admin`.

### 5.3. Permisos y errores

Para modificar o borrar un videojuego, la API comprueba que el usuario sea
su propietario o un administrador. El mismo control se aplica al añadir o
borrar notas.

Si faltan credenciales o son inválidas, la API responde con el código `401`.
Si el usuario está autenticado pero no tiene permiso, responde con `403`.

## 6. Endpoints

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/health` | Comprobar que la API responde |
| POST | `/api/auth/register` | Registrar un usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/users` | Listar usuarios; solo admin |
| GET | `/api/videojuegos` | Listar videojuegos |
| POST | `/api/videojuegos` | Crear un videojuego |
| PATCH | `/api/videojuegos/:id` | Editar un videojuego |
| DELETE | `/api/videojuegos/:id` | Borrar un videojuego |
| POST | `/api/videojuegos/:id/notas` | Añadir una nota |
| DELETE | `/api/videojuegos/:id/notas/:notaId` | Borrar una nota |

Las rutas de creación, modificación y eliminación requieren autenticación.
Las operaciones de modificación y eliminación comprueban los permisos.

## 7. Pruebas

Se han creado ocho tests unitarios con Vitest, sin conexión a MongoDB:

- Cuatro pruebas del middleware `isAdmin`.
- Cuatro pruebas de la función `isOwnerOrAdmin`.

Para ejecutarlos una vez:

```bash
npm run test:run
```

## 8. Mejoras futuras

- Añadir pruebas de integración para comprobar automáticamente las rutas,
  los controladores y su interacción con la base de datos.
- Añadir filtros para buscar videojuegos por plataforma o estado.
- Añadir paginación para consultar colecciones grandes por partes.

## 9. Retos y soluciones

### 9.1. Conexión con MongoDB

**Problema:** al iniciar la API, no había un servidor MongoDB escuchando
en el puerto local `27017`, por lo que la conexión falló.

**Solución:** se inició MongoDB en un contenedor Docker local llamado
`mi-coleccion-mongodb`. Después, la API pudo conectarse a la base de datos.
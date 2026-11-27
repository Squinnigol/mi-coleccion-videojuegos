import express from "express";
import router from "./routes/router.js";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());

app.use("/api", router);

// Siempre después de las rutas, y en este orden:
app.use(notFound); // ninguna ruta ha respondido → 404
app.use(errorHandler); // el último: recibe todos los errores

// Primero la base de datos; si falla, connectDB detiene la aplicación
await connectDB();

app.listen(process.env.APP_PORT, () => {
  console.log(`app en marcha: http://localhost:${process.env.APP_PORT}/api`);
});
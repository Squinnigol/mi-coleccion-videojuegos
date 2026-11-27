import { Router } from "express";
import videojuegoController from "../controllers/videojuego.controller.js";
import notaController from "../controllers/nota.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const videojuegoRouter = Router();

// Videojuegos: leer es público; crear, editar y borrar requiere login
videojuegoRouter.get("/", videojuegoController.getAll);
videojuegoRouter.post("/", isAuthenticated, videojuegoController.create);
videojuegoRouter.patch("/:id", isAuthenticated, videojuegoController.update);
videojuegoRouter.delete("/:id", isAuthenticated, videojuegoController.remove);

// Notas
videojuegoRouter.post("/:id/notas", isAuthenticated, notaController.create);
videojuegoRouter.delete("/:id/notas/:notaId", isAuthenticated, notaController.remove);

export default videojuegoRouter;
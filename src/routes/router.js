import { Router } from "express";
import authRouter from "./auth.routes.js";
import videojuegoRouter from "./videojuego.routes.js";

// El índice de la API: cada grupo de rutas vive en su propio archivo
const router = Router();

router.get("/health", (req, res) => {
  res.json({ message: "API en funcionamiento" });
});

router.use("/auth", authRouter);
router.use("/videojuegos", videojuegoRouter);

export default router;
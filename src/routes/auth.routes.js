import { Router } from "express";
import authController from "../controllers/auth.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.get("/users", isAuthenticated, isAdmin, authController.getUsers);

export default authRouter;
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";

/**
 * Registra un usuario nuevo. POST /api/auth/register
 *
 * Cifra la contraseña con bcrypt y fuerza el rol "user" (nadie puede registrarse como admin).
 *
 * @param {Object} req - body: username, email, password y passwordRepeat
 * @param {Object} res - 201 con el usuario creado, sin la contraseña
 * @throws {HttpError} 400 si la contraseña es corta o no coincide con passwordRepeat
 */
const register = async (req, res) => {
    const { username, email, password, passwordRepeat } = req.body;

    // Validamos la contraseña aquí porque Mongoose solo verá el hash (que siempre mide 60)
    if (typeof password !== "string" || password.length < 8) {
        throw new HttpError(400, "La contraseña debe tener al menos 8 caracteres");
    }
    if (password !== passwordRepeat) {
        throw new HttpError(400, "Las contraseñas no coinciden");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // role: "user" siempre. Aunque alguien envíe "role": "admin" en el body, no lo usamos
    const user = await UserModel.create({ username, email, password: hashedPassword, role: "user" });

    res.status(201).json({ data: user }); // toJSON del modelo quita la contraseña
};

/**
 * Inicia sesión. POST /api/auth/login
 *
 * El token lleva { _id, role, username } y caduca en 24 horas. Se entrega
 * en el body ({ token, user }), para enviarlo después en la cabecera Authorization.
 *
 * @param {Object} req - body: email y password
 * @param {Object} res - 200 con { token, user }
 * @throws {HttpError} 400 si email o password no son texto (evita la inyección NoSQL)
 * @throws {HttpError} 401 si el email no existe o la contraseña no coincide (mismo mensaje en los dos casos)
 */
const login = async (req, res) => {
    const { email, password } = req.body;

    // Si no son texto, alguien podría enviar { "email": { "$ne": null } } (inyección NoSQL)
    if (typeof email !== "string" || typeof password !== "string") {
        throw new HttpError(400, "El email y la contraseña son obligatorios");
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() }).select("+password");
    // Mismo mensaje si no existe el email o si la contraseña falla: no damos pistas
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, "Credenciales incorrectas");
    }

    const payload = {
        _id: user._id.toString(),
        role: user.role,
        username: user.username,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });

    res.json({ data: { token, user } });
};

/**
 * Devuelve la lista de usuarios. GET /api/auth/users
 *
 * @param {Object} req - La petición de Express
 * @param {Object} res - 200 con la lista de usuarios
 */
const getUsers = async (req, res) => {
    const users = await UserModel.find();
    res.json({ data: users });
};

export default { register, login, getUsers };
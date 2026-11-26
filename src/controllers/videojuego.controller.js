import { Types } from "mongoose";
import { VideojuegoModel } from "../models/videojuego.model.js";
import { isOwnerOrAdmin } from "../utils/permissions.js";
import { HttpError } from "../utils/HttpError.js";


// Los campos que el usuario puede escribir. Nunca propietario ni notas
const EDITABLE_FIELDS = ["titulo", "plataforma", "estado"];
/**
 * Lista los videojuegos. GET /api/videojuegos
 *
 * @param {Object} req - La petición de Express
 * @param {Object} res - 200 con la lista de videojuegos, los más recientes primero
 */
const getAll = async (req, res) => {
    const videojuegos = await VideojuegoModel.find()
        .sort({ createdAt: -1 })
        .populate("propietario", "username");

    res.json({ data: videojuegos });
};

/**
 * Registra un videojuego nuevo. POST /api/videojuegos
 *
 * Solo usa los campos permitidos del body. El propietario sale del token y el videojuego nace sin notas.
 *
 * @param {Object} req - body: titulo, plataforma y estado
 * @param {Object} res - 201 con el videojuego creado
 */
const create = async (req, res) => {
    // Cogemos SOLO los campos permitidos (si envían propietario o notas, se ignoran)
    const { titulo, plataforma, estado } = req.body;

    const videojuego = await VideojuegoModel.create({
        titulo,
        plataforma,
        estado,
        propietario: new Types.ObjectId(req.user._id), // el propietario sale del token, nunca del body
        notas: [], // un videojuego puede nacer sin notas
    });

    res.status(201).json({ data: videojuego });
};

/**
 * Edita un videojuego: solo el propietario o un admin. PATCH /api/videojuegos/:id
 *
 * Cambia solo los campos de EDITABLE_FIELDS que lleguen en el body; propietario y notas no se tocan.
 *
 * @param {Object} req - params.id y, en el body, los campos a cambiar
 * @param {Object} res - 200 con el videojuego actualizado
 * @throws {HttpError} 404 si el videojuego no existe
 * @throws {HttpError} 403 si el usuario no es el propietario ni admin
 */
const update = async (req, res) => {
    const videojuego = await VideojuegoModel.findById(req.params.id);
    if (!videojuego) {
        throw new HttpError(404, "Ese videojuego no existe");
    }
    if (!isOwnerOrAdmin(req.user, videojuego.propietario)) {
        throw new HttpError(403, "Solo el propietario o un admin pueden editar este videojuego");
    }

    // Solo cambiamos los campos permitidos que hayan llegado en el body
    for (const field of EDITABLE_FIELDS) {
        if (req.body[field] !== undefined) {
            videojuego.set(field, req.body[field]);
        }
    }

    const updatedVideojuego = await videojuego.save(); // save() ejecuta las validaciones del esquema
    res.json({ data: updatedVideojuego });
};

/**
 * Borra un videojuego y sus notas: solo el propietario o un admin. DELETE /api/videojuegos/:id
 *
 * @param {Object} req - params.id: el _id del videojuego
 * @param {Object} res - 200 con un mensaje de confirmación
 * @throws {HttpError} 404 si el videojuego no existe
 * @throws {HttpError} 403 si el usuario no es el propietario ni admin
 */
const remove = async (req, res) => {
    const videojuego = await VideojuegoModel.findById(req.params.id);
    if (!videojuego) {
        throw new HttpError(404, "Ese videojuego no existe");
    }
    if (!isOwnerOrAdmin(req.user, videojuego.propietario)) {
        throw new HttpError(403, "Solo el propietario o un admin pueden borrar este videojuego");
    }

    await videojuego.deleteOne();
    res.json({ message: "Videojuego eliminado de la colección" });
};
export default { getAll, create, update, remove };
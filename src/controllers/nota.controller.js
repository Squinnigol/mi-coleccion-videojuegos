import { VideojuegoModel } from "../models/videojuego.model.js";
import { isOwnerOrAdmin } from "../utils/permissions.js";
import { HttpError } from "../utils/HttpError.js";

/**
 * Añade una nota a un videojuego. POST /api/videojuegos/:id/notas
 *
 * Solo el propietario del videojuego o un admin puede añadir una nota.
 *
 * @param {Object} req - params.id y, en el body, texto
 * @param {Object} res - 201 con el videojuego actualizado
 * @throws {HttpError} 404 si el videojuego no existe
 * @throws {HttpError} 403 si el usuario no es el propietario ni admin
 */
const create = async (req, res) => {
  const videojuego = await VideojuegoModel.findById(req.params.id);
  if (!videojuego) {
    throw new HttpError(404, "Ese videojuego no existe");
  }
  if (!isOwnerOrAdmin(req.user, videojuego.propietario)) {
    throw new HttpError(403, "Solo el propietario o un admin pueden añadir una nota");
  }

  const { texto } = req.body;
  videojuego.notas.push({ texto });

  const updatedVideojuego = await videojuego.save();
  res.status(201).json({ data: updatedVideojuego });
};

export default { create };
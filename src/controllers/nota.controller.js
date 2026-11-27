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
/**
 * Borra una nota: solo el propietario del videojuego o un admin.
 * DELETE /api/videojuegos/:id/notas/:notaId
 *
 * @param {Object} req - params.id (videojuego) y params.notaId
 * @param {Object} res - 200 con el videojuego actualizado
 * @throws {HttpError} 404 si no existe el videojuego o la nota
 * @throws {HttpError} 403 si el usuario no es el propietario ni admin
 */
const remove = async (req, res) => {
  const videojuego = await VideojuegoModel.findById(req.params.id);
  if (!videojuego) {
    throw new HttpError(404, "Ese videojuego no existe");
  }

  // .id() es el método de Mongoose para buscar un subdocumento por su _id
  const nota = videojuego.notas.id(req.params.notaId);
  if (!nota) {
    throw new HttpError(404, "Esa nota no existe");
  }
  // El permiso es sobre el videojuego: su propietario o un admin
  if (!isOwnerOrAdmin(req.user, videojuego.propietario)) {
    throw new HttpError(403, "Solo el propietario o un admin pueden borrar esta nota");
  }

  nota.deleteOne(); // la quita del array; se guarda con save()
  const updatedVideojuego = await videojuego.save();
  res.json({ data: updatedVideojuego });
};

export default { create, remove };
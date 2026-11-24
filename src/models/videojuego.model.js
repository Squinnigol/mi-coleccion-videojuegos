import { Schema, model } from "mongoose";

const notaSchema = new Schema({
  texto: {
    type: String,
    required: [true, "El texto de la nota es obligatorio"],
    trim: true,
  },
});

const videojuegoSchema = new Schema({
  titulo: {
    type: String,
    required: [true, "El título es obligatorio"],
    trim: true,
  },
  plataforma: {
    type: String,
    required: [true, "La plataforma es obligatoria"],
    trim: true,
  },
  estado: {
    type: String,
    enum: ["pendiente", "jugando", "completado"],
    default: "pendiente",
  },
  propietario: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: [true, "El propietario es obligatorio"],
  },
  notas: [notaSchema],
});

export const VideojuegoModel = model("Videojuego", videojuegoSchema);
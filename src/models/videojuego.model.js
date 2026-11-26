import { Schema, model } from "mongoose";

/** Una nota: va EMBEBIDA dentro de su videojuego */
const notaSchema = new Schema(
  {
    texto: {
      type: String,
      required: [true, "La nota no puede estar vacía"],
      trim: true,
      maxlength: [2000, "La nota no puede tener más de 2000 caracteres"],
    },
  },
  { timestamps: true },
);

/** Un videojuego de la colección */
const videojuegoSchema = new Schema(
  {
    titulo: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
      maxlength: [60, "El título no puede tener más de 60 caracteres"],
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
      ref: "User", // REFERENCIA a User (se rellena con populate)
      required: true,
    },
    notas: {
      type: [notaSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false }, // sin __v en las respuestas
  },
);

export const VideojuegoModel = model("Videojuego", videojuegoSchema);

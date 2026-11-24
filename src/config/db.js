import "dotenv/config";
import mongoose from "mongoose";

/**
 * Conecta a MongoDB una sola vez al arrancar. Si no puede, detiene la aplicación (process.exit).
 *
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Conectado a MongoDB");
  } catch (error) {
    console.error("❌ Error de conexión:", error.message);
    process.exit(1);
  }
};

export default connectDB;
import mongoose from "mongoose";

const CaballeroSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  constelacion: { type: String },
  edad: { type: Number },
  altura: { type: String },
  peso: { type: String },
  imagen: { type: String }
});

const Caballero = mongoose.model("Caballero", CaballeroSchema);

export default Caballero;

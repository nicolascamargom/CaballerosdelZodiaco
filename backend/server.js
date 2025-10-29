// server.js
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { conectarDB } from "./db.js";
import Caballero from "./models/Caballero.js";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";

// 🔧 Configuración inicial
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// 📘 Documentación Swagger (opcional)
const swaggerDocument = YAML.load(path.join(__dirname, "openapi.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ✅ Endpoint principal (para probar que el server funciona)
app.get("/", (req, res) => {
  res.send("🚀 API de Caballeros del Zodiaco - Conectada a MongoDB Atlas (cluster0.a0r35zs)");
});

// 📦 Obtener todos los caballeros
app.get("/caballeros", async (req, res) => {
  try {
    const list = await Caballero.find();
    res.json(list);
  } catch (error) {
    console.error("❌ Error al obtener caballeros:", error);
    res.status(500).json({ mensaje: "Error del servidor" });
  }
});

// Función auxiliar para buscar caballeros de forma flexible
async function buscarCaballero(nombre) {
  console.log(`🔎 Buscando caballero: "${nombre}"`);

  // Usar directamente una búsqueda case-insensitive (similar a LIKE)
  // El $regex con $options: 'i' hace que la búsqueda sea insensible a mayúsculas/minúsculas
  // Por ejemplo: 'milo', 'Milo', 'MILO', 'MiLo' encontrarán todos lo mismo
  const caballero = await Caballero.findOne({ 
    nombre: { 
      $regex: String(nombre), 
      $options: 'i'  // 'i' significa case-insensitive
    } 
  });

  return caballero;
}

// 🔍 Obtener un caballero por nombre (por ejemplo /caballeros/Seiya)
app.get("/caballeros/:nombre", async (req, res) => {
  try {
    const { nombre } = req.params;
    if (!nombre) return res.status(400).json({ mensaje: "Falta parámetro nombre" });

    const resultado = await buscarCaballero(nombre);
    if (resultado) {
      return res.json(resultado);
    }

    return res.status(404).json({ mensaje: "Caballero no encontrado" });
  } catch (error) {
    console.error("❌ Error al buscar caballero:", error);
    res.status(500).json({ mensaje: "Error del servidor" });
  }
});

// Búsqueda tolerante por query parameter
app.get("/caballeros/search", async (req, res) => {
  try {
    const nombreRaw = req.query.nombre;
    const nombre = Array.isArray(nombreRaw) ? nombreRaw[0] : nombreRaw;
    if (!nombre) return res.status(400).json({ mensaje: "Falta parámetro nombre" });

    const resultado = await buscarCaballero(nombre);
    if (resultado) {
      return res.json(resultado);
    }

    return res.status(404).json({ mensaje: "Caballero no encontrado" });
  } catch (error) {
    console.error("❌ Error en búsqueda:", error);
    res.status(500).json({ mensaje: "Error del servidor" });
  }
});

// �🚀 Conexión y arranque del servidor
const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    // Conectar a Mongo Atlas
    await conectarDB(process.env.MONGODB_URI);

    // Confirmar conexión a Atlas
    const count = await Caballero.countDocuments();
    console.log(`📡 Conectado a MongoDB Atlas (cluster0.a0r35zs) - ${count} caballeros cargados`);

    // Iniciar servidor API
    app.listen(PORT, () => {
      console.log(`✅ API iniciada en puerto ${PORT} - Usando MongoDB Atlas (cluster0.a0r35zs)`);
    });
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

start();

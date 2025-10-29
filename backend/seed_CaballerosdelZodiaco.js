import mongoose from "mongoose";
import dotenv from "dotenv";
import { conectarDB } from "./db.js";
import Caballero from "./models/Caballero.js";

dotenv.config();

const datos = [
  { nombre: "Seiya", constelacion: "Pegaso", edad: 13, altura: "1.65 m", peso: "53 kg", imagen: "https://i.pinimg.com/564x/3d/65/59/3d6559a89b3a4985ba7f0f924147fc81.jpg" },
  { nombre: "Shiryu", constelacion: "Dragón", edad: 14, altura: "1.72 m", peso: "58 kg", imagen: "https://i.pinimg.com/736x/ee/8f/c4/ee8fc4d0035b3584c49a24006fa0be9b.jpg" },
  { nombre: "Hyoga", constelacion: "Cisne", edad: 14, altura: "1.70 m", peso: "56 kg", imagen: "https://heraldodemexico.com.mx/u/fotografias/fotosnoticias/2024/12/13/1056952.png" },
  { nombre: "Shun", constelacion: "Andrómeda", edad: 14, altura: "1.68 m", peso: "55 kg", imagen: "https://i0.wp.com/codigoespagueti.com/wp-content/uploads/2022/04/Los-Caballeros-del-Zodiaco-Artista-mexicana-realiza-un-impactante-cosplay-de-Shun-de-Andro%CC%81meda.jpg" },
  { nombre: "Ikki", constelacion: "Fénix", edad: 15, altura: "1.80 m", peso: "65 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9_i6MSzHF7xqo4efz_XIkvkM6mO2CrX5ofQ&s" },
  { nombre: "Mu", constelacion: "Aries", edad: 20, altura: "1.78 m", peso: "70 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtwZnGRrQKWoMBQiVJYsLkyMwuoXK1oIDyPQ&s" },
  { nombre: "Aldebarán", constelacion: "Tauro", edad: 25, altura: "1.95 m", peso: "120 kg", imagen: "https://pm1.aminoapps.com/6586/3997fa8208c661f5995e175d7d54d1ea027d16d5_00.jpg" },
  { nombre: "Saga", constelacion: "Géminis", edad: 26, altura: "1.83 m", peso: "78 kg", imagen: "https://static.wikia.nocookie.net/caballeros-del-zodiaco/images/5/5e/Saga.jpg/revision/latest?cb=20150921135123&path-prefix=es" },
  { nombre: "Aiolia", constelacion: "Leo", edad: 24, altura: "1.84 m", peso: "79 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGyXiJlw5h0-9pKbSywAEaEmq6QBqfHtB0Dg&s" },
  { nombre: "Shaka", constelacion: "Virgo", edad: 28, altura: "1.82 m", peso: "76 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1jbW0D-_NCtcl3Cqvzk03WW-Rve7rZgQOPQ&s" },
  { nombre: "Dohko", constelacion: "Libra", edad: 30, altura: "1.78 m", peso: "75 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtTy9URBtpZDw9BdkC8ZfFHZOREJiXeVonLg&s" },
  { nombre: "Milo", constelacion: "Escorpio", edad: 23, altura: "1.76 m", peso: "72 kg", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUtrS6mFen1QlRBS8r7oSBQT9K_ihOAiRcxQ&s" }
];

(async () => {
  try {
    console.log("🌍 Conectando a MongoDB Atlas para crear 'CaballerosdelZodiaco'...");

    const base = process.env.MONGODB_URI || process.env.MONGODB_URI_2;
    if (!base) throw new Error('No se encontró MONGODB_URI ni MONGODB_URI_2 en .env');

    // Construir URI que apunte exactamente a /CaballerosdelZodiaco
    let uri = process.env.MONGODB_URI_2 || base;
    if (!uri.includes('/CaballerosdelZodiaco')) {
      if (uri.includes('?')) {
        uri = uri.replace('/?', '/CaballerosdelZodiaco?');
      } else if (uri.endsWith('/')) {
        uri = uri + 'CaballerosdelZodiaco';
      } else {
        uri = uri + '/CaballerosdelZodiaco';
      }
    }

    console.log('🔗 Usando URI (sanitizada):', uri.replace(/(mongodb\+srv:\/\/[^:]+:)[^@]+(@.+)/, '$1***$2'));

    await conectarDB(uri);
    console.log("✅ Conectado a la base CaballerosdelZodiaco");

    await Caballero.deleteMany({});
    console.log("🗑️ Base limpiada (CaballerosdelZodiaco)");

    const resultado = await Caballero.insertMany(datos);
    console.log("🌟 Caballeros insertados:", resultado.length);

    const caballerosEnDB = await Caballero.find({});
    console.log("📊 Cantidad en CaballerosdelZodiaco:", caballerosEnDB.length);
    console.log("🔍 Nombres:", caballerosEnDB.map(c => c.nombre));

  } catch (error) {
    console.error('❌ Error al ejecutar seed_CaballerosdelZodiaco:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexión cerrada');
  }
})();

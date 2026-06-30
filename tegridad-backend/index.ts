import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { AppDataSource } from "./src/config/db";

import authRoutes from "./src/routes/authRoutes";
import busRoutes from "./src/routes/busRoutes";
import tripRoutes from "./src/routes/tripRoutes";
import ticketRoutes from "./src/routes/ticketRoutes";
import mapsRoutes from "./src/routes/mapsRoutes";
import weatherRoutes from "./src/routes/weatherRoutes";
import dniRoutes from "./src/routes/dniRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
| Permite frontend Vite en desarrollo y preview PWA.
| 5173 = Vite normal
| 4173 = Vite preview
| 5175 = Vite cuando 5173 está ocupado
|--------------------------------------------------------------------------
*/

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:4173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

/*
|--------------------------------------------------------------------------
| Rutas base
|--------------------------------------------------------------------------
*/

app.use("/api/auth", authRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/maps", mapsRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/dni", dniRoutes);

/*
|--------------------------------------------------------------------------
| Ruta de prueba
|--------------------------------------------------------------------------
*/

app.get("/", (req, res) => {
  res.json({
    message: "API de Tegridad funcionando correctamente.",
    status: "OK",
  });
});

/*
|--------------------------------------------------------------------------
| Servidor
|--------------------------------------------------------------------------
*/

AppDataSource.initialize()
  .then(() => {
    console.log("✅ Conexión exitosa a la base de datos MySQL (Tegridad)");

    app.listen(PORT, () => {
      console.log(
        `🚀 Servidor en TypeScript corriendo en http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error("❌ Error conectando a la BD:", error);
  });
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Bus } from "../entities/Bus";   // <-- 1. Importas el Bus
import { Trip } from "../entities/Trip";
import { Ticket } from "../entities/Ticket"
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "3306"),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: true, // Crea y actualiza las tablas automáticamente al guardar código
  logging: false,
  entities: [User, Bus, Trip, Ticket], // ¡Registramos la entidad User aquí!
  subscribers: [],
  migrations: [],
});

export const connectDB = async () => {
  try {
    await AppDataSource.initialize();
    console.log("✅ Conexión exitosa a la base de datos MySQL (Tegridad)");
  } catch (error) {
    console.error("❌ Error al conectar a la base de datos:", error);
    process.exit(1);
  }
};
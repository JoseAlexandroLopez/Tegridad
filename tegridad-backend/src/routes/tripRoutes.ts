import { Router } from "express";
import {
  createTrip,
  getTrips,
  getTripById,
  cancelTrip,
} from "../controllers/tripController";
import { verifyToken, isAdmin } from "../middlewares/authMiddleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| Rutas públicas / consulta
| Se dejan públicas porque Home.jsx muestra salidas disponibles sin login.
|--------------------------------------------------------------------------
*/

router.get("/", getTrips);

router.get("/:id", getTripById);

/*
|--------------------------------------------------------------------------
| Rutas administrativas
| Solo ADMIN puede crear o cancelar viajes.
|--------------------------------------------------------------------------
*/

router.post("/", verifyToken, isAdmin, createTrip);

router.patch("/:id/cancel", verifyToken, isAdmin, cancelTrip);

export default router;
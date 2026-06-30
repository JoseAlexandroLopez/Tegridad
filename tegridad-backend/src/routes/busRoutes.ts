import { Router } from "express";
import {
  createBus,
  getBuses,
  getBusById,
  updateBus,
  deleteBus,
} from "../controllers/busController";
import { verifyToken, isAdmin } from "../middlewares/authMiddleware";

const router = Router();

// Todas las rutas de buses son administrativas.
router.get("/", verifyToken, isAdmin, getBuses);

router.get("/:id", verifyToken, isAdmin, getBusById);

router.post("/", verifyToken, isAdmin, createBus);

router.put("/:id", verifyToken, isAdmin, updateBus);

router.delete("/:id", verifyToken, isAdmin, deleteBus);

export default router;
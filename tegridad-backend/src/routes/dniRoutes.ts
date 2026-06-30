import { Router } from "express";
import { lookupDni } from "../controllers/dniController";

const router = Router();

router.get("/:dni", lookupDni);

export default router;
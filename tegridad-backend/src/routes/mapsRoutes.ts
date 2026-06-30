import { Router } from "express";
import { getCuscoLimaRoute } from "../controllers/mapsController";

const router = Router();

router.get("/cusco-lima", getCuscoLimaRoute);

export default router;
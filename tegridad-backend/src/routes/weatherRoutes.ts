import { Router } from "express";
import { getCuscoLimaWeather } from "../controllers/weatherController";

const router = Router();

router.get("/cusco-lima", getCuscoLimaWeather);

export default router;
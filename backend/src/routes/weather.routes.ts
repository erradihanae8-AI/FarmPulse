import { Router } from "express";
import { getPlotWeather } from "../controllers/weather.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/:plotId", getPlotWeather);

export default router;
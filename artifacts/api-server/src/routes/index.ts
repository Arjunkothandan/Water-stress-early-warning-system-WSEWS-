import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import reservoirsRouter from "./reservoirs";
import forecastRouter from "./forecast";
import heatmapRouter from "./heatmap";
import alertsRouter from "./alerts";
import predictionsRouter from "./predictions";
import recommendationsRouter from "./recommendations";
import simulatorRouter from "./simulator";
import weatherRouter from "./weather";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(reservoirsRouter);
router.use(forecastRouter);
router.use(heatmapRouter);
router.use(alertsRouter);
router.use(predictionsRouter);
router.use(recommendationsRouter);
router.use(simulatorRouter);
router.use(weatherRouter);

export default router;

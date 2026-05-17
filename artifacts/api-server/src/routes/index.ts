import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import propertiesRouter from "./properties";
import agentsRouter from "./agents";
import favoritesRouter from "./favorites";
import userRouter from "./user";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(propertiesRouter);
router.use(agentsRouter);
router.use(favoritesRouter);
router.use(userRouter);

export default router;

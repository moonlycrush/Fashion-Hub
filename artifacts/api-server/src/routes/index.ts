import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import catalogRouter from "./catalog";
import commerceRouter from "./commerce";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(catalogRouter);
router.use(commerceRouter);

export default router;

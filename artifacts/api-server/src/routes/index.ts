import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { predictRouter } from "./predict";
import { recommendRouter } from "./recommend";
import { cropsRouter } from "./crops";

const router: IRouter = Router();

router.use(healthRouter);
router.use(predictRouter);
router.use(recommendRouter);
router.use(cropsRouter);

export default router;

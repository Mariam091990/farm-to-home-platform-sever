
import { Router } from "express";
import { BatchRoutes } from "../modules/batch/batch.route.js";
import { UserRoutes } from "../modules/user/user.route.js";
import { CropRoutes } from "../modules/crops/crop.route.js";

const router = Router();

router.use("/batches", BatchRoutes);

router.use("/users", UserRoutes);

router.use("/crops", CropRoutes);


export default router;


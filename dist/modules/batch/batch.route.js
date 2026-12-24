import verifyOperator from "../../middlewares/verifyOperator.js";
import { BatchController } from "./batch.controller.js";
import express from "express";
const router = express.Router();
router.get("/", BatchController.getAllBatches);
router.get("/operator", verifyOperator, BatchController.getOperatorBatches);
router.get("/:id", BatchController.getBatchById);
router.post("/", verifyOperator, BatchController.createBatch);
// router.put ("/:id",BatchController.updateBatch);
// router.delete ("/:id",BatchController.deleteBatch);
export const BatchRoutes = router;
//# sourceMappingURL=batch.route.js.map
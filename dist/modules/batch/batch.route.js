import verifyOperator from "../../middlewares/verifyOperator.js";
import { BatchController } from "./batch.controller.js";
import express from "express";
const router = express.Router();
router.get("/", BatchController.getAllBatches);
router.get("/operator", verifyOperator, BatchController.getOperatorBatches);
router.get("/:id/orders", verifyOperator, BatchController.getBatchOrders);
router.get("/:id", BatchController.getBatchById);
router.post("/", verifyOperator, BatchController.createBatch);
router.patch("/:id", verifyOperator, BatchController.updateBatch);
router.delete("/:id", verifyOperator, BatchController.deleteBatch);
router.patch("/:id/status", verifyOperator, BatchController.updateBatchStatus);
export const BatchRoutes = router;
//# sourceMappingURL=batch.route.js.map
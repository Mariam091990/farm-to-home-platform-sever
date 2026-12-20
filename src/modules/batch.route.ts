import { BatchController } from "./batch/batch.controller.js";
import express from "express";

const router = express.Router();

router.get ("/",BatchController.getAllBatches);
router.get ("/:id",BatchController.getBatchById);
router.post ("/",BatchController.createBatch);
router.put ("/:id",BatchController.updateBatch);
router.delete ("/:id",BatchController.deleteBatch);

export const BatchRoutes = router;
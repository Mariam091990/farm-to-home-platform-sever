import express from "express";
import { CropController } from "./crop.controller.js";
import verifyAdmin from "../../middlewares/verifyAdmin.js";
import verifyOperator from "../../middlewares/verifyOperator.js";
const router = express.Router();
// All crop management operations require admin access
router.get("/", verifyAdmin, CropController.getAllCrops);
// Verified operator: fetch active crops
router.get("/active", verifyOperator, CropController.getActiveCrops);
// Admin crop operations
router.get("/:id", verifyAdmin, CropController.getCropById);
router.post("/", verifyAdmin, CropController.createCrop);
router.patch("/:id", verifyAdmin, CropController.updateCrop);
router.delete("/:id", verifyAdmin, CropController.deleteCrop);
export const CropRoutes = router;
//# sourceMappingURL=crop.route.js.map
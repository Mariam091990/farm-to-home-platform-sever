import { Router } from "express";
import { BatchRoutes } from "../modules/batch/batch.route.js";
import { UserRoutes } from "../modules/user/user.route.js";
import { CropRoutes } from "../modules/crops/crop.route.js";
import { OrderRoutes } from "../modules/orders/order.route.js";
import { PaymentRoutes } from "../modules/payments/payment.route.js";
const router = Router();
router.use("/batches", BatchRoutes);
router.use("/users", UserRoutes);
router.use("/crops", CropRoutes);
router.use("/orders", OrderRoutes);
router.use("/payments", PaymentRoutes);
export default router;
//# sourceMappingURL=index.js.map
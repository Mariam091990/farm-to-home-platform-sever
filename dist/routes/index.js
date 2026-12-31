import { Router } from "express";
import { BatchRoutes } from "../modules/batch/batch.route.js";
import { UserRoutes } from "../modules/user/user.route.js";
import { CropRoutes } from "../modules/crops/crop.route.js";
import { OrderRoutes } from "../modules/orders/order.route.js";
import { PaymentRoutes } from "../modules/payments/payment.route.js";
import { aiRouter } from "../modules/ai/ai.routes.js";
const router = Router();
router.use("/batches", BatchRoutes);
router.use("/users", UserRoutes);
router.use("/crops", CropRoutes);
router.use("/orders", OrderRoutes);
router.use("/payments", PaymentRoutes);
router.use("/payments", (req, res) => {
    console.log("Payment fallback reached:", req.method, req.originalUrl);
    res.status(404).json({
        success: false,
        message: "Payment route not matched",
    });
});
router.use("/ai", aiRouter);
export default router;
//# sourceMappingURL=index.js.map
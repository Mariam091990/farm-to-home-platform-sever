import express from "express";
import { OrderController } from "./order.controller.js";
import verifyBuyer from "../../middlewares/verifyBuyer.js";
const router = express.Router();
router.post("/", verifyBuyer, OrderController.createOrder);
router.get("/", verifyBuyer, OrderController.getMyOrders);
export const OrderRoutes = router;
//# sourceMappingURL=order.route.js.map
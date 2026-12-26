
import express from "express";

import { PaymentController } from "./payment.controller.js";
import verifyBuyer from "../../middlewares/verifyBuyer.js";

const router = express.Router();

// Buyer creates a Stripe Checkout Session
router.post(
    "/checkout",
    verifyBuyer,
    PaymentController.createCheckoutSession
);

// Stripe webhook (signature verification happens in controller)
router.post(
    "/webhook",
    PaymentController.handleStripeWebhook
);

router.get("/", verifyBuyer, PaymentController.getMyPayments);

export const PaymentRoutes = router;

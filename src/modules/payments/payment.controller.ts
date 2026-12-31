import type { Request, Response } from "express";
import Stripe from "stripe";

import env from "../../config/env.js";
import { PaymentService } from "./payment.service.js";

if (!env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
}

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

// Create Stripe Checkout Session
const createCheckoutSession = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { orderId } = req.body;

        if (!orderId || typeof orderId !== "string") {
            res.status(400).json({
                success: false,
                message: "Valid order ID is required",
            });
            return;
        }

        if (!req.buyer?.email) {
            res.status(401).json({
                success: false,
                message: "Buyer authentication is required",
            });
            return;
        }

        const result = await PaymentService.createCheckoutSession(
            orderId,
            req.buyer.email
        );

        res.status(200).json({
            success: true,
            message: "Stripe Checkout session created successfully",
            data: result,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Unable to create Stripe Checkout session",
        });
    }
};

// Handle Stripe webhook
const handleStripeWebhook = async (
    req: Request,
    res: Response
): Promise<void> => {
    const signature = req.headers["stripe-signature"];

    if (!env.STRIPE_WEBHOOK_SECRET) {
        res.status(500).json({
            success: false,
            message: "Stripe webhook secret is not configured",
        });
        return;
    }

    if (typeof signature !== "string") {
        res.status(400).json({
            success: false,
            message: "Stripe signature is missing",
        });
        return;
    }

console.log("Webhook signature received:", !!signature);
console.log("Webhook body is Buffer:", Buffer.isBuffer(req.body));
console.log("Webhook body type:", typeof req.body);

    if (!Buffer.isBuffer(req.body)) {
        res.status(400).json({
            success: false,
            message: "Invalid webhook request body",
        });
        return;
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        res.status(400).json({
            success: false,
            message:
                error instanceof Error
                    ? `Webhook signature verification failed: ${error.message}`
                    : "Invalid Stripe webhook signature",
        });
console.error("Webhook signature verification error:", error);

        return;
        
    }

    try {
        await PaymentService.handleStripeWebhook(event);

        res.status(200).json({
            success: true,
            message: "Stripe webhook processed successfully",
        });
    } catch (error) {
        console.error("Stripe webhook processing error:", error);

        // Return 500 so Stripe can retry the event.
        res.status(500).json({
            success: false,
            message: "Unable to process Stripe webhook",
        });
    }
};
const getMyPayments = async (req: Request, res: Response) => {
    try {
        if (!req.buyer?.email) {
            res.status(401).json({
                success: false,
                message: "Buyer authentication is required",
            });
            return;
        }

        const buyerEmail = req.buyer.email;

        const payments = await PaymentService.getMyPayments(buyerEmail);

        res.status(200).json({
            success: true,
            message: "Payment history retrieved successfully",
            data: payments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve payment history",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getAllPayments = async (req: Request, res: Response) => {
    try {
        const result = await PaymentService.getAllPayments();

        res.status(200).json({
            success: true,
            message: "Payments retrieved successfully",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve payments",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};


export const PaymentController = {
    createCheckoutSession,
    handleStripeWebhook,
    getMyPayments,
    getAllPayments
};

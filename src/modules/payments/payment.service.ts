
import Stripe from "stripe";
import mongoose from "mongoose";

import env from "../../config/env.js";
import { Batch } from "../batch/batch.model.js";
import { Order } from "../orders/order.model.js";
import { Payment } from "./payment.model.js";

if (!env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
}

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

// Create Stripe Checkout Session
const createCheckoutSession = async (
    orderId: string,
    buyerEmail: string
) => {
    const order = await Order.findById(orderId);

    if (!order) {
        throw new Error("Order not found");
    }

    if (order.buyerEmail !== buyerEmail.toLowerCase()) {
        throw new Error("You are not authorized to pay for this order");
    }

    if (order.paymentStatus === "paid") {
        throw new Error("This order has already been paid");
    }

    if (order.status === "cancelled") {
        throw new Error("This order has been cancelled");
    }

    // Check for an existing active payment attempt
    const existingPayment = await Payment.findOne({
        orderId: order._id,
        status: "PENDING",
    }).sort({ createdAt: -1 });

    if (existingPayment) {
        // A previous payment attempt may still be creating its session.
        if (!existingPayment.stripeSessionId) {
            throw new Error(
                "A payment session is already being created. Please try again shortly."
            );
        }

        const existingSession = await stripe.checkout.sessions.retrieve(
            existingPayment.stripeSessionId
        );

        // Reuse an existing open Checkout Session.
        if (
            existingSession.status === "open" &&
            existingSession.url
        ) {
            return {
                checkoutUrl: existingSession.url,
                sessionId: existingSession.id,
                orderId: order._id,
                tranId: order.tranId,
            };
        }

        // Do not create another session while payment is completing.
        if (existingSession.status === "complete") {
            throw new Error(
                "Payment is already being processed. Please wait for confirmation."
            );
        }

        // Expired sessions are no longer active.
        if (existingSession.status === "expired") {
            await Payment.findByIdAndUpdate(existingPayment._id, {
                status: "CANCELLED",
            });
        }
    }


    const payment = await Payment.create({
        orderId: order._id,
        batchId: order.batchId,
        tranId: order.tranId,
        amount: order.totalAmount,
        currency: "BDT",
        status: "PENDING",
        buyerEmail: order.buyerEmail,
        operatorEmail: order.operatorEmail,
        cropName: order.cropName,
    });

    try {
        const metadata = {
            orderId: order._id.toString(),
            paymentId: payment._id.toString(),
            tranId: order.tranId,
        };

        const checkoutSession =
            await stripe.checkout.sessions.create({
                mode: "payment",
                customer_email: order.buyerEmail,

                line_items: [
                    {
                        price_data: {
                            currency: "bdt",
                            product_data: {
                                name: order.cropName,
                                description: `${order.quantityKg} kg - ${order.batchTitle}`,
                            },
                            unit_amount: Math.round(
                                order.totalAmount * 100
                            ),
                        },
                        quantity: 1,
                    },
                ],

                metadata,

                payment_intent_data: {
                    metadata,
                },

                success_url: `${env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${env.CLIENT_URL}/payment/cancel?orderId=${order._id}`,
            });

        if (!checkoutSession.url) {
            throw new Error("Stripe Checkout URL was not generated");
        }

        const updatedPayment = await Payment.findByIdAndUpdate(
            payment._id,
            {
                $set: {
                    stripeSessionId: checkoutSession.id,
                },
            },
            { new: true }
        );

        if (!updatedPayment) {
            throw new Error("Payment record could not be updated");
        }

        return {
            checkoutUrl: checkoutSession.url,
            sessionId: checkoutSession.id,
            orderId: order._id,
            tranId: order.tranId,
        };
    } catch (error) {
        await Payment.findByIdAndUpdate(payment._id, {
            status: "FAILED",
        });

        throw error;
    }
};



// Process successful Stripe payment
const handleSuccessfulPayment = async (
    checkoutSession: Stripe.Checkout.Session
) => {
    if (checkoutSession.payment_status !== "paid") {
        return;
    }

    const paymentId = checkoutSession.metadata?.paymentId;

    if (!paymentId) {
        throw new Error("Payment ID is missing from Stripe metadata");
    }
    const paymentIntentId =
        typeof checkoutSession.payment_intent === "string"
            ? checkoutSession.payment_intent
            : checkoutSession.payment_intent?.id;

    const dbSession = await mongoose.startSession();

    try {
        await dbSession.withTransaction(async () => {
            const payment = await Payment.findById(paymentId)
                .session(dbSession);

            // Prevent duplicate webhook processing.
            if (!payment || payment.status !== "PENDING") {
                return;
            }

            const order = await Order.findById(payment.orderId)
                .session(dbSession);

            if (!order) {
                throw new Error("Associated order not found");
            }

            // If the order is already paid, only validate this payment record.reducing batch quantity a second time.
            if (order.paymentStatus === "paid") {
                await Payment.updateOne(
                    {
                        _id: payment._id,
                        status: "PENDING",
                    },
                    {
                        $set: {
                            status: "VALID",
                            stripeSessionId: checkoutSession.id,
                        },
                    },
                    { session: dbSession }
                );

                return;
            }



            // Atomically check availability and reduce batch quantity.
            const updatedBatch = await Batch.findOneAndUpdate(
                {
                    _id: order.batchId,
                    status: "open",
                    availableKg: { $gte: order.quantityKg },
                },
                {
                    $inc: {
                        availableKg: -order.quantityKg,
                    },
                },
                {
                    new: true,
                    session: dbSession,
                }
            );

            // Payment succeeded, but the requested stock is unavailable.
            if (!updatedBatch) {
                const orderUpdate = await Order.updateOne(
                    {
                        _id: order._id,
                        paymentStatus: "unpaid",
                    },
                    {
                        $set: {
                            status: "cancelled",
                            paymentStatus: "refund_pending",
                        },
                    },
                    { session: dbSession }
                );

                if (orderUpdate.modifiedCount !== 1) {
                    throw new Error(
                        "Order could not be updated after insufficient stock"
                    );
                }

                // Preserve the successful Stripe payment record.
                const paymentUpdate = await Payment.updateOne(
                    {
                        _id: payment._id,
                        status: "PENDING",
                    },
                    {
                        $set: {
                            status: "VALID",
                            stripeSessionId: checkoutSession.id,
                            ...(paymentIntentId
                                ? { paymentIntentId }
                                : {}),
                        },
                    },
                    { session: dbSession }
                );

                if (paymentUpdate.modifiedCount !== 1) {
                    throw new Error(
                        "Valid payment record could not be saved"
                    );
                }

                return;
            }

            // Stock was successfully reserved. Confirm the order.
            const orderUpdate = await Order.updateOne(
                {
                    _id: order._id,
                    paymentStatus: "unpaid",
                },
                {
                    $set: {
                        paymentStatus: "paid",
                        status: "confirmed",
                    },
                },
                { session: dbSession }
            );

            if (orderUpdate.modifiedCount !== 1) {
                throw new Error(
                    "Order payment status could not be updated"
                );
            }

            // Mark payment as valid.
            const paymentUpdate = await Payment.updateOne(
                {
                    _id: payment._id,
                    status: "PENDING",
                },
                {
                    $set: {
                        status: "VALID",
                        stripeSessionId: checkoutSession.id,
                        ...(paymentIntentId
                            ? { paymentIntentId }
                            : {}),
                    },
                },
                { session: dbSession }
            );

            if (paymentUpdate.modifiedCount !== 1) {
                throw new Error("Payment status could not be updated");
            }
        });
    } finally {
        await dbSession.endSession();
    }
};


// Process expired Checkout Session
const handleExpiredPayment = async (
    checkoutSession: Stripe.Checkout.Session
) => {
    await Payment.findOneAndUpdate(
        {
            stripeSessionId: checkoutSession.id,
            status: "PENDING",
        },
        {
            $set: {
                status: "CANCELLED",
            },
        }
    );
};



const handleFailedPayment = async (
    paymentIntent: Stripe.PaymentIntent
) => {
    const paymentId = paymentIntent.metadata?.paymentId;

    if (!paymentId) {
        return;
    }

    // Record the Payment Intent reference only.
    // Keep the payment PENDING because the customer
    // may retry payment within the same Checkout Session.
    await Payment.findOneAndUpdate(
        {
            _id: paymentId,
            status: "PENDING",
        },
        {
            $set: {
                paymentIntentId: paymentIntent.id,
            },
        }
    );
};


// Main Stripe webhook event handler
const handleStripeWebhook = async (event: Stripe.Event) => {
    switch (event.type) {
        case "checkout.session.completed": {
            const checkoutSession = event.data.object as
                Stripe.Checkout.Session;

            await handleSuccessfulPayment(checkoutSession);
            break;
        }

        case "checkout.session.expired": {
            const checkoutSession = event.data.object as
                Stripe.Checkout.Session;

            await handleExpiredPayment(checkoutSession);
            break;
        }

        case "payment_intent.payment_failed": {
            const paymentIntent = event.data.object as
                Stripe.PaymentIntent;

            await handleFailedPayment(paymentIntent);
            break;
        }

        default:
            break;
    }
};

// Get payment history for the logged-in buyer
const getMyPayments = async (buyerEmail: string) => {
    return await Payment.find({
        buyerEmail: buyerEmail.toLowerCase(),
    })
        .populate({
            path: "orderId",
            select: "batchTitle",
        })
        .sort({ createdAt: -1 });
};

const getAllPayments = async () => {
    return Payment.find().sort({ createdAt: -1 })
}




export const PaymentService = {
    createCheckoutSession,
    handleStripeWebhook,
    getMyPayments,
    getAllPayments
};

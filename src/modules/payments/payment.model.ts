
import { Schema, model } from "mongoose";
import type { IPayment } from "./payment.interface.js";


const paymentSchema = new Schema<IPayment>(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            index: true,
        },

        batchId: {
            type: Schema.Types.ObjectId,
            ref: "Batch",
            required: true,
        },

        tranId: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        // Stripe references
        stripeSessionId: {
            type: String,
            trim: true,
            sparse: true,
        },

        paymentIntentId: {
            type: String,
            trim: true,
        },


        stripeRefundId: {
            type: String,
            trim: true,
        },

        refundStatus: {
            type: String,
            enum: ["PENDING", "SUCCEEDED", "FAILED"],
        },

        // Kept for assignment compatibility
        valId: {
            type: String,
            trim: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0,
        },

        currency: {
            type: String,
            required: true,
            default: "BDT",
            uppercase: true,
        },

        status: {
            type: String,
            enum: ["PENDING", "VALID", "FAILED", "CANCELLED"],
            default: "PENDING",
            required: true,
        },

        cardType: {
            type: String,
            trim: true,
        },

        buyerEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        operatorEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        cropName: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

paymentSchema.index(
    { stripeSessionId: 1 },
    { unique: true, sparse: true }
);

export const Payment = model<IPayment>("Payment", paymentSchema);

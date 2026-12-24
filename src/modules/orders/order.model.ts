
import { Schema, model } from "mongoose";
import type { IOrder } from "./order.interface.js";

const orderSchema = new Schema<IOrder>(
    {
        batchId: {
            type: Schema.Types.ObjectId,
            ref: "Batch",
            required: true,
        },

        // Batch information copied at order time
        batchTitle: {
            type: String,
            required: true,
            trim: true,
        },
        cropName: {
            type: String,
            required: true,
            trim: true,
        },
        image: {
            type: String,
            required: true,
        },
        harvestDate: {
            type: Date,
            required: true,
        },
        operatorEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        farmName: {
            type: String,
            required: true,
            trim: true,
        },

        // Buyer information
        buyerId: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        buyerName: {
            type: String,
            required: true,
            trim: true,
        },
        buyerEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        buyerPhone: {
            type: String,
            required: true,
            trim: true,
        },
        deliveryAddress: {
            type: String,
            required: true,
            trim: true,
        },
        deliveryDistrict: {
            type: String,
            required: true,
            trim: true,
        },

        // Order and pricing information
        quantityKg: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Quantity must be a whole number",
            },
        },
        pricePerKg: {
            type: Number,
            required: true,
            min: 0,
        },
        deliveryCharge: {
            type: Number,
            required: true,
            min: 0,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        // Order and payment tracking
        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "dispatched",
                "delivered",
                "failed",
                "cancelled",
            ],
            default: "pending",
        },
        paymentStatus: {
            type: String,
            enum: ["unpaid", "paid", "refund_pending"],
            default: "unpaid",
        },
        tranId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

export const Order = model<IOrder>("Order", orderSchema);

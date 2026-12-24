
import mongoose, { Schema } from "mongoose";
import type { IBatch } from "./batch.interface.js";

const batchSchema = new Schema<IBatch>(
    {
        cropId: {
            type: Schema.Types.ObjectId,
            ref: "Crop",
            required: true,
        },
        operatorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        cropName: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        image: {
            type: String,
            required: true,
        },

        district: {
            type: String,
            required: true,
            trim: true,
        },

        harvestDate: {
            type: Date,
            required: true,
        },

        totalKg: {
            type: Number,
            required: true,
            min: 1,
        },

        availableKg: {
            type: Number,
            required: true,
            min: 0,
        },

        pricePerKg: {
            type: Number,
            required: true,
            min: 0,
        },

        minOrderKg: {
            type: Number,
            required: true,
            min: 1,
        },

        deliveryCharge: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: ["open", "dispatched", "delivered", "cancelled"],
            default: "open",
        },

        operatorName: {
            type: String,
            required: true,
            trim: true,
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
    },
    {
        timestamps: true,
    }
);

export const Batch = mongoose.model<IBatch>("Batch", batchSchema);

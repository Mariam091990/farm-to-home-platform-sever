import { model, Schema } from "mongoose";
import type { ICrop } from "./crop.interface.js";

const cropSchema = new Schema<ICrop>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Fruit",
                "Vegetable",
                "Rice & Grain",
                "Fish",
                "Honey & Dairy",
                "Spice",
            ],
        },
        image: {
            type: String,
            required: true,
        },
        season: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

export const Crop = model<ICrop>("Crop", cropSchema);
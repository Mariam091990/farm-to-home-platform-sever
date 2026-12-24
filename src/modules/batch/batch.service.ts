
import { Types } from "mongoose";
import { IBatch, BatchStatus } from "./batch.interface.js";
import { Batch } from "./batch.model.js";
import { Crop } from "../crops/crop.model.js";

const getallBatches = async (): Promise<IBatch[]> => {
    return await Batch.find().sort({ createdAt: -1 });
};
const getOperatorBatches = async (operatorId: string) => {
    if (!Types.ObjectId.isValid(operatorId)) {
        throw new Error("Invalid operator ID");
    }

    return await Batch.find({
        operatorId: new Types.ObjectId(operatorId),
    }).sort({ createdAt: -1 });
};

const getBatchById = async (id: string) => {
    const batch = await Batch.findById(id);

    if (!batch) {
        throw new Error(`Batch with id ${id} not found`);
    }

    return batch;
};

const createBatch = async (
    payload: Record<string, unknown>,
    operator: {
        id: string;
        name: string;
        email: string;
        farmName: string;
    }
) => {
    // 1. Validate operator information
    if (
        !operator.id ||
        !operator.name?.trim() ||
        !operator.email?.trim() ||
        !operator.farmName?.trim()
    ) {
        throw new Error("Complete operator information is required");
    }

    // 2. Validate crop ID
    const cropId = String(payload.cropId ?? "");

    if (!Types.ObjectId.isValid(cropId)) {
        throw new Error("Please select a valid crop");
    }

    // 3. Find active crop created by Admin
    const crop = await Crop.findOne({
        _id: cropId,
        isActive: true,
    });

    if (!crop) {
        throw new Error("Selected crop does not exist or is inactive");
    }

    // 4. Validate required text fields
    const title = String(payload.title ?? "").trim();
    const description = String(payload.description ?? "").trim();
    const image = String(payload.image ?? "").trim();
    const district = String(payload.district ?? "").trim();

    if (!title || !description || !image || !district) {
        throw new Error("All required batch fields must be provided");
    }

    // 5. Validate harvest date (must be in the future)
    const harvestDate = new Date(String(payload.harvestDate));

    if (Number.isNaN(harvestDate.getTime())) {
        throw new Error("Invalid harvest date");
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    harvestDate.setUTCHours(0, 0, 0, 0);

    if (harvestDate <= today) {
        throw new Error("Harvest date must be a future date");
    }

    // 6. Validate numeric fields
    const totalKg = Number(payload.totalKg);
    const pricePerKg = Number(payload.pricePerKg);
    const minOrderKg = Number(payload.minOrderKg);
    const deliveryCharge = Number(payload.deliveryCharge);

    const numericValues = [
        totalKg,
        pricePerKg,
        minOrderKg,
        deliveryCharge,
    ];

    if (numericValues.some(value => !Number.isFinite(value) || value <= 0)) {
        throw new Error("All quantity and price fields must be positive numbers");
    }

    if (minOrderKg > totalKg) {
        throw new Error("Minimum order cannot exceed total quantity");
    }

    // 7. Prevent duplicate batch for the same operator
    const existingBatch = await Batch.findOne({
        title,
        district,
        operatorId: operator.id,
        harvestDate,
    }).exec();

    if (existingBatch) {
        return null;
    }

    // 8. Prepare batch data
    const batchData = {
        cropId: crop._id,
        cropName: crop.name,
        category: crop.category,

        title,
        description,
        image,
        district,
        harvestDate,

        totalKg,
        availableKg: totalKg,
        pricePerKg,
        minOrderKg,
        deliveryCharge,

        operatorId: operator.id,
        operatorName: operator.name,
        operatorEmail: operator.email,
        farmName: operator.farmName,

        status: "open" as BatchStatus,
    };

    // 9. Save batch
    return await Batch.create(batchData);
};

export const BatchService = {
    getallBatches,
    getBatchById,
    createBatch,
    getOperatorBatches
};

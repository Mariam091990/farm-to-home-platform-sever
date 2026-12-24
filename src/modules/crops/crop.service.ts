import { Crop } from "./crop.model.js";
import { Batch } from "../batch/batch.model.js";
import type { ICrop } from "./crop.interface.js";

// Get all crops
const getAllCrops = async () => {
    const crops = await Crop.find().sort({ createdAt: -1 });

    const usedCropIds = await Batch.distinct("cropId");

    const usedCropIdSet = new Set(
        usedCropIds.map((id) => id.toString())
    );

    return crops.map((crop) => ({
        ...crop.toObject(),
        isUsedInBatch: usedCropIdSet.has(crop._id.toString()),
    }));
};

// Get a single crop
const getCropById = async (id: string) => {
    const crop = await Crop.findById(id);

    if (!crop) {
        throw new Error("Crop not found");
    }

    return crop;
};

// Get active crops for verified operators
const getActiveCrops = async () => {
    return await Crop.find({ isActive: true }).sort({ name: 1 });
};

// Create crop
const createCrop = async (payload: Partial<ICrop>) => {
    const name = payload.name?.trim();

    if (!name) {
        throw new Error("Crop name is required");
    }

    const existingCrop = await Crop.findOne({ name });

    if (existingCrop) {
        throw new Error("A crop with this name already exists");
    }

    const crop = await Crop.create(payload);

    return crop;
};

// Update crop
const updateCrop = async (
    id: string,
    payload: Partial<ICrop>
) => {
    const existingCrop = await Crop.findById(id);

    if (!existingCrop) {
        throw new Error("Crop not found");
    }

    if (payload.name) {
        const duplicateCrop = await Crop.findOne({
            name: payload.name.trim(),
            _id: { $ne: id },
        });

        if (duplicateCrop) {
            throw new Error("A crop with this name already exists");
        }
    }

    const updatedCrop = await Crop.findByIdAndUpdate(
        id,
        payload,
        {
            new: true,
            runValidators: true,
        }
    );

    return updatedCrop;
};

// Activate / Deactivate crop
const toggleCropStatus = async (id: string) => {
    const crop = await Crop.findById(id);

    if (!crop) {
        throw new Error("Crop not found");
    }

    crop.isActive = !crop.isActive;
    await crop.save();

    return crop;
};

// Delete crop only when no batch uses it
const deleteCrop = async (id: string) => {
    const crop = await Crop.findById(id);

    if (!crop) {
        throw new Error("Crop not found");
    }

    const existingBatch = await Batch.exists({
        cropId: crop._id,
    });

    if (existingBatch) {
        throw new Error(
            "This crop cannot be deleted because it is already used in a batch"
        );
    }

    await Crop.findByIdAndDelete(id);

    return crop;
};

export const CropService = {
    getAllCrops,
    getCropById,
    getActiveCrops,
    createCrop,
    updateCrop,
    toggleCropStatus,
    deleteCrop,
};
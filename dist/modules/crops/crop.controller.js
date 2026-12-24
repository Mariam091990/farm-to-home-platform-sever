import { CropService } from "./crop.service.js";
const getAllCrops = async (req, res, next) => {
    try {
        const crops = await CropService.getAllCrops();
        res.status(200).json({
            success: true,
            message: "Crops retrieved successfully",
            data: crops,
        });
    }
    catch (error) {
        next(error);
    }
};
const getCropById = async (req, res, next) => {
    try {
        const crop = await CropService.getCropById(req.params.id);
        res.status(200).json({
            success: true,
            message: "Crop retrieved successfully",
            data: crop,
        });
    }
    catch (error) {
        next(error);
    }
};
const getActiveCrops = async (req, res, next) => {
    try {
        const crops = await CropService.getActiveCrops();
        res.status(200).json({
            success: true,
            message: "Active crops retrieved successfully",
            data: crops,
        });
    }
    catch (error) {
        next(error);
    }
};
const createCrop = async (req, res, next) => {
    try {
        const crop = await CropService.createCrop(req.body);
        res.status(201).json({
            success: true,
            message: "Crop created successfully",
            data: crop,
        });
    }
    catch (error) {
        next(error);
    }
};
const updateCrop = async (req, res, next) => {
    try {
        const crop = await CropService.updateCrop(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: "Crop updated successfully",
            data: crop,
        });
    }
    catch (error) {
        next(error);
    }
};
const toggleCropStatus = async (req, res, next) => {
    try {
        const crop = await CropService.toggleCropStatus(req.params.id);
        res.status(200).json({
            success: true,
            message: `Crop ${crop.isActive ? "activated" : "deactivated"} successfully`,
            data: crop,
        });
    }
    catch (error) {
        next(error);
    }
};
const deleteCrop = async (req, res, next) => {
    try {
        const crop = await CropService.deleteCrop(req.params.id);
        res.status(200).json({
            success: true,
            message: "Crop deleted successfully",
            data: crop,
        });
    }
    catch (error) {
        next(error);
    }
};
export const CropController = {
    getAllCrops,
    getCropById,
    getActiveCrops,
    createCrop,
    updateCrop,
    toggleCropStatus,
    deleteCrop,
};
//# sourceMappingURL=crop.controller.js.map
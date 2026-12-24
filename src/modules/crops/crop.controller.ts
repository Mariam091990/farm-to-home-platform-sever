import type { Request, Response, NextFunction } from "express";
import { CropService } from "./crop.service.js";

const getAllCrops = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crops = await CropService.getAllCrops();

        res.status(200).json({
            success: true,
            message: "Crops retrieved successfully",
            data: crops,
        });
    } catch (error) {
        next(error);
    }
};

const getCropById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crop = await CropService.getCropById(req.params.id as string);

        res.status(200).json({
            success: true,
            message: "Crop retrieved successfully",
            data: crop,
        });
    } catch (error) {
        next(error);
    }
};

const getActiveCrops = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crops = await CropService.getActiveCrops();

        res.status(200).json({
            success: true,
            message: "Active crops retrieved successfully",
            data: crops,
        });
    } catch (error) {
        next(error);
    }
};

const createCrop = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crop = await CropService.createCrop(req.body);

        res.status(201).json({
            success: true,
            message: "Crop created successfully",
            data: crop,
        });
    } catch (error) {
        next(error);
    }
};

const updateCrop = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crop = await CropService.updateCrop(
            req.params.id as string,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Crop updated successfully",
            data: crop,
        });
    } catch (error) {
        next(error);
    }
};

const toggleCropStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crop = await CropService.toggleCropStatus(
            req.params.id as string
        );

        res.status(200).json({
            success: true,
            message: `Crop ${crop.isActive ? "activated" : "deactivated"} successfully`,
            data: crop,
        });
    } catch (error) {
        next(error);
    }
};

const deleteCrop = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const crop = await CropService.deleteCrop(
            req.params.id as string
        );

        res.status(200).json({
            success: true,
            message: "Crop deleted successfully",
            data: crop,
        });
    } catch (error) {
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
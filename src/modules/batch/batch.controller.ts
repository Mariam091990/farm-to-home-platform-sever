import type { Request, Response, NextFunction } from "express";
import { BatchService } from "./batch.service.js";

const getAllBatches = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const batches = await BatchService.getallBatches();

        res.status(200).json({
            success: true,
            data: batches
        });
    } catch (error) {
        next(error);
    }
};

const getOperatorBatches = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.operator?.id) {
            res.status(401).json({
                success: false,
                message: "Operator authentication required",
            });
            return;
        }

        const result = await BatchService.getOperatorBatches(
            req.operator.id
        );

        res.status(200).json({
            success: true,
            message: "Operator batches retrieved successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getBatchById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const singleBatch = await BatchService.getBatchById(id);
        res.status(200).json({
            success: true,
            data: singleBatch
        });

    } catch (error) {
        next(error);
    }
}


const createBatch = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.operator) {
            res.status(401).json({
                success: false,
                message: "Operator authentication required",
            });
            return;
        }

        const batch = await BatchService.createBatch(
            req.body,
            req.operator
        );

        if (!batch) {
            res.status(409).json({
                success: false,
                message: "A batch with this title, district and harvest date already exists.",
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Batch created successfully",
            data: batch,
        });
    } catch (error) {
        next(error);
    }
};





export const BatchController = {
    getAllBatches,
     getBatchById,
    createBatch,
    getOperatorBatches
    // updateBatch,
    // deleteBatch

}

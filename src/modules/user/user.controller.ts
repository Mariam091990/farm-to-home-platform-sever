
import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { UserService } from "./user.service.js";
import type { UserRole } from "./user.interface.js";

const getAllUsers = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const users = await UserService.getAllUsers();

        res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users,
        });
    } catch (error) {
        next(error);
    }
};

const getUserById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
            return;
        }

        const user = await UserService.getUserById(id);

        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const updateUserRole = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { role } = req.body as { role: UserRole };

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
            return;
        }

        if (!["user", "operator"].includes(role)) {
            res.status(400).json({
                success: false,
                message: "Invalid role",
            });
            return;
        }

        const user = await UserService.updateUserRole(id, role);

        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const updateUserVerification = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { isVerified } = req.body as { isVerified: boolean };

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
            return;
        }

        if (typeof isVerified !== "boolean") {
            res.status(400).json({
                success: false,
                message: "isVerified must be a boolean",
            });
            return;
        }

        const user = await UserService.updateUserVerification(
            id,
            isVerified
        );

        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Verification status updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const UserController = {
    getAllUsers,
    getUserById,
    updateUserRole,
    updateUserVerification,
};

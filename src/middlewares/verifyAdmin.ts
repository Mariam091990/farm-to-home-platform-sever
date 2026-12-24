
import type { Request, Response, NextFunction } from "express";
import env from "../config/env.js";

const verifyAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const secret = req.headers["x-internal-api-secret"];

    if (!env.INTERNAL_API_SECRET) {
        res.status(500).json({
            success: false,
            message: "Internal API secret is not configured",
        });
        return;
    }

    if (
        typeof secret !== "string" ||
        secret !== env.INTERNAL_API_SECRET
    ) {
        res.status(403).json({
            success: false,
            message: "Forbidden: Admin access required",
        });
        return;
    }

    next();
};

export default verifyAdmin;

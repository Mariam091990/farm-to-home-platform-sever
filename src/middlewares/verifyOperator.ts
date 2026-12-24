
import type { Request, Response, NextFunction } from "express";
import env from "../config/env.js";

export interface AuthenticatedOperator {
    id: string;
    name: string;
    email: string;
    farmName: string;
}

declare global {
    namespace Express {
        interface Request {
            operator?: AuthenticatedOperator;
        }
    }
}

const verifyOperator = (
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
            message: "Forbidden: Invalid internal request",
        });
        return;
    }

    const id = req.headers["x-operator-id"];
    const name = req.headers["x-operator-name"];
    const email = req.headers["x-operator-email"];
    const farmName = req.headers["x-operator-farm-name"];

    if (
        typeof id !== "string" ||
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof farmName !== "string" ||
        !id.trim() ||
        !name.trim() ||
        !email.trim() ||
        !farmName.trim()
    ) {
        res.status(401).json({
            success: false,
            message: "Operator information is missing",
        });
        return;
    }

    req.operator = {
        id,
        name,
        email,
        farmName,
    };

    next();
};

export default verifyOperator;

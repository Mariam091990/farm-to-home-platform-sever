
import type { Request, Response, NextFunction } from "express";
import env from "../config/env.js";

export interface AuthenticatedBuyer {
    id: string;
    name: string;
    email: string;
}

declare global {
    namespace Express {
        interface Request {
            buyer?: AuthenticatedBuyer;
        }
    }
}

const verifyBuyer = (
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

    const id = req.headers["x-buyer-id"];
    const name = req.headers["x-buyer-name"];
    const email = req.headers["x-buyer-email"];

    if (
        typeof id !== "string" ||
        typeof name !== "string" ||
        typeof email !== "string" ||
        !id.trim() ||
        !name.trim() ||
        !email.trim()
    ) {
        res.status(401).json({
            success: false,
            message: "Buyer information is missing",
        });
        return;
    }

    req.buyer = {
        id,
        name,
        email: email.toLowerCase(),
    };

    next();
};

export default verifyBuyer;

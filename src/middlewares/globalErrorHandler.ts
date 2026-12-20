import type { NextFunction, Request, Response } from "express";

const globalErrorHandler = (err: Error, req: Request, res: Response, next: Function) => {
    const statusCode = (err as Error & { statusCode?: number }).statusCode ?? 500;
    res.status(statusCode).json({
        success: false,
        message: "Internal Server Error"
    });
}

export default globalErrorHandler;
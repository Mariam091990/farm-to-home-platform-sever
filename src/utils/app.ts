import express, { Application } from "express";
// @ts-expect-error The package's type declarations are not installed.
import cors from "cors";
import type { Request, Response } from "express";

import router from "../routes/index.js";

import globalErrorHandler from "../middlewares/globalErrorHandler.js";


const app:Application = express();

app.use (cors());

// Stripe webhook: preserve the raw request body
app.use(
    "/api/v1/payments/webhook",
    express.raw({ type: "application/json" })
);

// General middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router); 





// Test route
app.get("/", (req:Request, res:Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to KrishiHaat API!",
  });
});

// Error handling middleware
app.use(globalErrorHandler);

export default app;
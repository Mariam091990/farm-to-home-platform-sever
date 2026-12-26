
import type { Request, Response } from "express";
import { OrderService } from "./order.service.js";

const createOrder = async (req: Request, res: Response) => {
    try {
        const { batchId, 
            buyerPhone,
             deliveryAddress, 
             deliveryDistrict, 
             quantityKg 
            } =
            req.body;

        if (
            !batchId ||
            !buyerPhone ||
            !deliveryAddress ||
            !deliveryDistrict ||
            quantityKg === undefined
        ) {
            res.status(400).json({
                success: false,
                message: "All required order fields must be provided",
            });
            return;
        }

        // Buyer information must come from the trusted authentication layer
        const buyer = {
            id: req.buyer?.id ?? "",
            name: req.buyer?.name ?? "",
            email: req.buyer?.email ?? "",
        };

        if (!buyer.id ||!buyer.name || !buyer.email) {
            res.status(401).json({
                success: false,
                message: "Authenticated buyer information is missing",
            });
            return;
        }

        const order = await OrderService.createOrder(
            {
                batchId,
                buyerPhone,
                deliveryAddress,
                deliveryDistrict,
                quantityKg: Number(quantityKg),
            },
            buyer
        );

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            data: order,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to create order",
        });
    }
};

const getMyOrders = async (req: Request, res: Response) => {
    try {
        const buyerId = req.buyer?.id;

        if (!buyerId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }

        const { status } = req.query;

        const orders = await OrderService.getMyOrders(
            buyerId,
            typeof status === "string" ? status : undefined
        );

        res.status(200).json({
            success: true,
            message: "Orders retrieved successfully",
            data: orders,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to retrieve orders",
        });
    }
};


export const OrderController = {
    createOrder,
    getMyOrders
};

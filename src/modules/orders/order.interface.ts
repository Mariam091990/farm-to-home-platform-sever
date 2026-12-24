
import type { Types } from "mongoose";

export type OrderStatus =
    | "pending"
    | "confirmed"
    | "dispatched"
    | "delivered"
    | "failed"
    | "cancelled";

export type PaymentStatus =
    | "unpaid"
    | "paid"
    | "refund_pending";

export interface IOrder {
    batchId: Types.ObjectId;

    // Batch information copied at order time
    batchTitle: string;
    cropName: string;
    image: string;
    harvestDate: Date;
    operatorEmail: string;
    farmName: string;

    // Buyer information
    buyerId: string,
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    deliveryAddress: string;
    deliveryDistrict: string;

    // Order and pricing information
    quantityKg: number;
    pricePerKg: number;
    deliveryCharge: number;
    totalAmount: number;

    // Order and payment tracking
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    tranId: string;

    createdAt?: Date;
    updatedAt?: Date;
}

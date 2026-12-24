
import type { Types } from "mongoose";

export type PaymentStatus =
    | "PENDING"
    | "VALID"
    | "FAILED"
    | "CANCELLED";

export interface IPayment {
    orderId: Types.ObjectId;
    batchId: Types.ObjectId;

    tranId: string;

    // Stripe transaction references
    stripeSessionId?: string;
    paymentIntentId?: string;
    stripeRefundId?: string;
    refundStatus?: "PENDING" | "SUCCEEDED" | "FAILED";

    //  validation reference
    valId?: string;

    amount: number;
    currency: string;
    status: PaymentStatus;

    cardType?: string;

    buyerEmail: string;
    operatorEmail: string;
    cropName: string;

    createdAt?: Date;
    updatedAt?: Date;
}

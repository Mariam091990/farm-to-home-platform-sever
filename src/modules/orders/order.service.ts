
import { randomBytes } from "node:crypto";
import { Batch } from "../batch/batch.model.js";
import { Order } from "./order.model.js";

interface CreateOrderPayload {
    batchId: string;
    buyerPhone: string;
    deliveryAddress: string;
    deliveryDistrict: string;
    quantityKg: number;
}

interface AuthenticatedBuyer {
    id: string;
    name: string;
    email: string;
}

const createOrder = async (
    payload: CreateOrderPayload,
    buyer: AuthenticatedBuyer
) => {
    const {
        batchId,
        buyerPhone,
        deliveryAddress,
        deliveryDistrict,
        quantityKg,
    } = payload;

    // Validate required buyer information
    if (
        !buyer.id?.trim() ||
        !buyer.name?.trim() ||
        !buyer.email?.trim() ||
        !buyerPhone?.trim() ||
        !deliveryAddress?.trim() ||
        !deliveryDistrict?.trim()
    ) {
        throw new Error("All required order information must be provided");
    }

    // Validate quantity
    if (!Number.isInteger(quantityKg) || quantityKg <= 0) {
        throw new Error("Quantity must be a positive whole number");
    }

    // Find batch
    const batch = await Batch.findById(batchId);

    if (!batch) {
        throw new Error("Harvest batch not found");
    }

    // Validate batch availability
    if (batch.status !== "open") {
        throw new Error("This batch is not open for pre-orders");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const harvestDate = new Date(batch.harvestDate);
    harvestDate.setHours(0, 0, 0, 0);

    if (harvestDate <= today) {
        throw new Error("The harvest date has already passed");
    }

    if (quantityKg < batch.minOrderKg) {
        throw new Error(
            `Minimum order quantity is ${batch.minOrderKg} kg`
        );
    }

    if (quantityKg > batch.availableKg) {
        throw new Error(
            `Only ${batch.availableKg} kg is currently available`
        );
    }

    // Calculate total on the server
    const totalAmount =
        quantityKg * batch.pricePerKg + batch.deliveryCharge;

    // Generate a unique transaction ID
    const tranId = `KRISHI-${Date.now()}-${randomBytes(4)
        .toString("hex")
        .toUpperCase()}`;

    // Create pending order
    const order = await Order.create({
        batchId: batch._id,

        // Batch snapshot
        batchTitle: batch.title,
        cropName: batch.cropName,
        image: batch.image,
        harvestDate: batch.harvestDate,
        operatorEmail: batch.operatorEmail,
        farmName: batch.farmName,

        // Authenticated buyer information
        buyerId: buyer.id,
        buyerName: buyer.name,
        buyerEmail: buyer.email.toLowerCase(),
       
        // Delivery information
        buyerPhone,
        deliveryAddress,
        deliveryDistrict,

        // Pricing snapshot
        quantityKg,
        pricePerKg: batch.pricePerKg,
        deliveryCharge: batch.deliveryCharge,
        totalAmount,

        // Initial order/payment status
        status: "pending",
        paymentStatus: "unpaid",
        tranId,
    });

    return order;
};

const getMyOrders = async (buyerId: string, status?: string) => {
    const filter: Record<string, unknown> = { buyerId };

    if (status && status !== "all") {
        filter.status = status;
    }

    return Order.find(filter).sort({ createdAt: -1 });
};


export const OrderService = {
    createOrder,
    getMyOrders
};

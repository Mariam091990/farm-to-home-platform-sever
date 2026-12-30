
import { Types } from "mongoose";
import { IBatch, BatchStatus } from "./batch.interface.js";
import { Batch } from "./batch.model.js";
import { Crop } from "../crops/crop.model.js";
import { Order } from "../orders/order.model.js";
const getallBatches = async (): Promise<IBatch[]> => {
    return await Batch.find().sort({ createdAt: -1 });
};
// const getOperatorBatches = async (operatorId: string) => {
//     if (!Types.ObjectId.isValid(operatorId)) {
//         throw new Error("Invalid operator ID");
//     }

//     return await Batch.find({
//         operatorId: new Types.ObjectId(operatorId),
//     }).sort({ createdAt: -1 });
// };

// const getOperatorBatches = async (operatorId: string) => {
//     if (!Types.ObjectId.isValid(operatorId)) {
//         throw new Error("Invalid operator ID");
//     }

//     const batches = await Batch.find({ operatorId }).sort({
//         createdAt: -1,
//     });

//     const batchIds = batches.map((batch) => batch._id);

//     const confirmedBatchIds = await Order.distinct("batchId", {
//         batchId: { $in: batchIds },
//         status: "confirmed",
//     });

//     const confirmedBatchIdSet = new Set(
//         confirmedBatchIds.map((id) => id.toString())
//     );

//     return batches.map((batch) => ({
//         ...batch.toObject(),
//         hasConfirmedOrders: confirmedBatchIdSet.has(
//             batch._id.toString()
//         ),
//     }));
// };

const getOperatorBatches = async (operatorId: string) => {
    if (!Types.ObjectId.isValid(operatorId)) {
        throw new Error("Invalid operator ID");
    }

    const batches = await Batch.find({
        operatorId: new Types.ObjectId(operatorId),
    }).sort({ createdAt: -1 });

    const confirmedBatchIds = await Order.distinct("batchId", {
        batchId: { $in: batches.map((batch) => batch._id) },
        status: "confirmed",
    });

    const confirmedIds = new Set(
        confirmedBatchIds.map((id) => id.toString())
    );

    return batches.map((batch) => ({
        ...batch.toObject(),
        hasConfirmedOrders: confirmedIds.has(batch._id.toString()),
    }));
};

const getBatchById = async (id: string) => {
    const batch = await Batch.findById(id);

    if (!batch) {
        throw new Error(`Batch with id ${id} not found`);
    }

    return batch;
};

const createBatch = async (
    payload: Record<string, unknown>,
    operator: {
        id: string;
        name: string;
        email: string;
        farmName: string;
    }
) => {
    // 1. Validate operator information
    if (
        !operator.id ||
        !operator.name?.trim() ||
        !operator.email?.trim() ||
        !operator.farmName?.trim()
    ) {
        throw new Error("Complete operator information is required");
    }

    // 2. Validate crop ID
    const cropId = String(payload.cropId ?? "");

    if (!Types.ObjectId.isValid(cropId)) {
        throw new Error("Please select a valid crop");
    }

    // 3. Find active crop created by Admin
    const crop = await Crop.findOne({
        _id: cropId,
        isActive: true,
    });

    if (!crop) {
        throw new Error("Selected crop does not exist or is inactive");
    }

    // 4. Validate required text fields
    const title = String(payload.title ?? "").trim();
    const description = String(payload.description ?? "").trim();
    const image = String(payload.image ?? "").trim();
    const district = String(payload.district ?? "").trim();

    if (!title || !description || !image || !district) {
        throw new Error("All required batch fields must be provided");
    }

    // 5. Validate harvest date (must be in the future)
    const harvestDate = new Date(String(payload.harvestDate));

    if (Number.isNaN(harvestDate.getTime())) {
        throw new Error("Invalid harvest date");
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    harvestDate.setUTCHours(0, 0, 0, 0);

    if (harvestDate <= today) {
        throw new Error("Harvest date must be a future date");
    }

    // 6. Validate numeric fields
    const totalKg = Number(payload.totalKg);
    const pricePerKg = Number(payload.pricePerKg);
    const minOrderKg = Number(payload.minOrderKg);
    const deliveryCharge = Number(payload.deliveryCharge);

    const numericValues = [
        totalKg,
        pricePerKg,
        minOrderKg,
        deliveryCharge,
    ];

    if (numericValues.some(value => !Number.isFinite(value) || value <= 0)) {
        throw new Error("All quantity and price fields must be positive numbers");
    }

    if (minOrderKg > totalKg) {
        throw new Error("Minimum order cannot exceed total quantity");
    }

    // 7. Prevent duplicate batch for the same operator
    const existingBatch = await Batch.findOne({
        title,
        district,
        operatorId: operator.id,
        harvestDate,
    }).exec();

    if (existingBatch) {
        return null;
    }

    // 8. Prepare batch data
    const batchData = {
        cropId: crop._id,
        cropName: crop.name,
        category: crop.category,

        title,
        description,
        image,
        district,
        harvestDate,

        totalKg,
        availableKg: totalKg,
        pricePerKg,
        minOrderKg,
        deliveryCharge,

        operatorId: operator.id,
        operatorName: operator.name,
        operatorEmail: operator.email,
        farmName: operator.farmName,

        status: "open" as BatchStatus,
    };

    // 9. Save batch
    return await Batch.create(batchData);
};

const updateBatch = async (
    id: string,
    operatorId: string,
    payload: Record<string, unknown>
) => {
    if (!Types.ObjectId.isValid(id)) {
        throw new Error("Invalid batch ID");
    }

    const batch = await Batch.findOne({
        _id: id,
        operatorId,
    });

    if (!batch) {
        throw new Error("Batch not found or access denied");
    }

    if (batch.status !== "open") {
        throw new Error("Only open batches can be edited");
    }

    const soldKg = batch.totalKg - batch.availableKg;

    const totalKg =
        payload.totalKg !== undefined
            ? Number(payload.totalKg)
            : batch.totalKg;

    if (!Number.isFinite(totalKg) || totalKg <= 0) {
        throw new Error("Total quantity must be a positive number");
    }

    if (totalKg < soldKg) {
        throw new Error(
            `Total quantity cannot be less than ${soldKg} kg already sold`
        );
    }

    const editableFields = [
        "title",
        "description",
        "image",
        "district",
        "harvestDate",
        "pricePerKg",
        "minOrderKg",
        "deliveryCharge",
    ] as const;

    for (const field of editableFields) {
        if (payload[field] !== undefined) {
            if (field === "harvestDate") {
                const date = new Date(String(payload[field]));

                if (Number.isNaN(date.getTime())) {
                    throw new Error("Invalid harvest date");
                }

                batch.harvestDate = date;
            } else if (
                field === "pricePerKg" ||
                field === "minOrderKg" ||
                field === "deliveryCharge"
            ) {
                const value = Number(payload[field]);

                if (!Number.isFinite(value) || value <= 0) {
                    throw new Error(`${field} must be a positive number`);
                }

                if (field === "pricePerKg") batch.pricePerKg = value;
                if (field === "minOrderKg") batch.minOrderKg = value;
                if (field === "deliveryCharge") batch.deliveryCharge = value;
            } else {
                const value = String(payload[field]).trim();

                if (!value) {
                    throw new Error(`${field} cannot be empty`);
                }

                if (field === "title") batch.title = value;
                if (field === "description") batch.description = value;
                if (field === "image") batch.image = value;
                if (field === "district") batch.district = value;
            }
        }
    }

    if (batch.minOrderKg > totalKg) {
        throw new Error("Minimum order cannot exceed total quantity");
    }

    batch.totalKg = totalKg;
    batch.availableKg = totalKg - soldKg;

    await batch.save();

    return batch;
};

const deleteBatch = async (id: string, operatorId: string) => {
    if (!Types.ObjectId.isValid(id)) {
        throw new Error("Invalid batch ID");
    }

    const batch = await Batch.findOne({
        _id: id,
        operatorId,
    });

    if (!batch) {
        throw new Error("Batch not found or access denied");
    }

    const confirmedOrder = await Order.exists({
        batchId: batch._id,
        status: "confirmed",
    });

    if (confirmedOrder) {
        throw new Error(
            "Cannot delete a batch with confirmed orders"
        );
    }

    await Batch.findByIdAndDelete(id);

    return batch;
};

const updateBatchStatus = async (
    id: string,
    operatorId: string,
    status: BatchStatus
) => {
    if (!Types.ObjectId.isValid(id)) {
        throw new Error("Invalid batch ID");
    }

    const batch = await Batch.findOne({
        _id: id,
        operatorId,
    });

    if (!batch) {
        throw new Error("Batch not found or access denied");
    }

    // if (
    //     batch.status === "open" &&
    //     status === "dispatched"
    // ) {
    //     await Order.updateMany(
    //         {
    //             batchId: batch._id,
    //             status: "confirmed",
    //         },
    //         {
    //             $set: { status: "dispatched" },
    //         }
    //     );
    // }

    if (
        batch.status === "open" &&
        status === "dispatched"
    ) {
        const confirmedOrders = await Order.countDocuments({
            batchId: batch._id,
            status: "confirmed",
        });

        if (confirmedOrders === 0) {
            throw new Error(
                "This batch cannot be dispatched because it has no confirmed orders."
            );
        }

        await Order.updateMany(
            {
                batchId: batch._id,
                status: "confirmed",
            },
            {
                $set: { status: "dispatched" },
            }
        );

    } else if (
        batch.status === "dispatched" &&
        status === "delivered"
    ) {
        await Order.updateMany(
            {
                batchId: batch._id,
                status: "dispatched",
            },
            {
                $set: { status: "delivered" },
            }
        );
    } else if (
        batch.status === "open" &&
        status === "cancelled"
    ) {

        // Paid confirmed orders: cancel and mark refund pending
        await Order.updateMany(
            {
                batchId: batch._id,
                status: "confirmed",
                paymentStatus: "paid",
            },
            {
                $set: {
                    status: "cancelled",
                    paymentStatus: "refund_pending",
                },
            }
        );
        // Unpaid confirmed orders: cancel but keep payment unpaid
        await Order.updateMany(
            {
                batchId: batch._id,
                status: "confirmed",
                paymentStatus: "unpaid",
            },
            {
                $set: {
                    status: "cancelled",
                },
            }
        );


    } else {
        throw new Error(
            `Invalid status transition: ${batch.status} to ${status}`
        );
    }

    batch.status = status;
    await batch.save();

    return batch;
};
const getBatchOrders = async (
    batchId: string,
    operatorId: string
) => {
    if (!Types.ObjectId.isValid(batchId)) {
        throw new Error("Invalid batch ID");
    }

    const batch = await Batch.findOne({
        _id: batchId,
        operatorId,
    });

    if (!batch) {
        throw new Error("Batch not found or access denied");
    }

    const orders = await Order.find({
        batchId: batch._id,
    }).sort({ createdAt: -1 });

    const revenue = orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + order.totalAmount, 0);

    return {
        batch,
        orders,
        summary: {
            totalOrders: orders.length,
            totalKgSold: batch.totalKg - batch.availableKg,
            kgLeft: batch.availableKg,
            revenue,
        },
    };
};
export const BatchService = {
    getallBatches,
    getBatchById,
    createBatch,
    getOperatorBatches,
    updateBatch,
    deleteBatch,
    updateBatchStatus,
    getBatchOrders,
};

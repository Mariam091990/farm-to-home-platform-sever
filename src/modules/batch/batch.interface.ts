
import type { Types } from "mongoose";
export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export interface IBatch {
    
    cropId: Types.ObjectId;
    operatorId: Types.ObjectId;
    
    operatorName: string;
    operatorEmail: string;
    farmName: string;   
    
    cropName: string;
    category: string;
    title: string;
    image: string;
    district: string;
    
    harvestDate: Date;
    
    totalKg: number;
    availableKg: number;
    minOrderKg: number;
    
    deliveryCharge: number;
    pricePerKg: number;
    
    description: string;
    status: BatchStatus;

}
import type { Request, Response } from "express";
import { BatchService } from "./batch.service.js";

const getAllBatches=(req:Request,res:Response)=>{
    const batches=BatchService.getallBatches();
    
    res.status(200).json({
        success: true,
        data: batches
    });
}

const getBatchById=(req:Request,res:Response)=>{
    const id=req.params.id;
    const batch=BatchService.getBatchById(typeof id === "string" ? Number.parseInt(id, 10) : NaN);
    res.status(200).json({
        success: true,
        data: batch
    });
}

const createBatch=(req:Request,res:Response)=>{
    const {name,description}=req.body;
    const batch=BatchService.createBatch(name,description);
    res.status(201).json({
        success: true,
        data: batch
    });
}
     

const updateBatch=(req:Request,res:Response)=>{
    const id=req.params.id;
    const {name,description}=req.body; 
    const batch=BatchService.updateBatch(typeof id === "string" ? Number.parseInt(id, 10) : NaN,name,description); 
    res.status(200).json({
        success: true,
        data: batch
    });
}

 

const deleteBatch=(req:Request,res:Response)=>{
    const id=req.params.id;
    const batch=BatchService.deleteBatch(typeof id === "string" ? Number.parseInt(id, 10) : NaN);
    if (!batch) {
        return res.status(404).json({
            success: false,
            message: `Batch with id ${id} not found`
        });
    }
    return res.status(200).json({
        success: true,
        message: `${batch.name} with id ${id} deleted successfully`
    });
}


export const BatchController={
    getAllBatches,
    getBatchById,
    createBatch,
    updateBatch,
    deleteBatch

}

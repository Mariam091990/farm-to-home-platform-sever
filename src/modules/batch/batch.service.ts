const getallBatches= ()=>{
const batches=[
        {id:1,name:"Batch 1",description:"This is batch 1"},
        {id:2,name:"Batch 2",description:"This is batch 2"},
    ]
return  batches;
};

const getBatchById=(id:number)=>{
    const batch=getallBatches().find((batch)=>batch.id===id);
  

    if (!batch) {
        throw new Error(`Batch with id ${id} not found`);
    }   
}  

const createBatch=(name:string,description:string)=>{
    const batches=getallBatches();
    const newBatch={id:batches.length+1,name,description};
    batches.push(newBatch);
    return newBatch;
}   

const updateBatch=(id:number,name:string,description:string)=>{
    const batches=getallBatches();
    const batchIndex=batches.findIndex((batch)=>batch.id===id);

    if (batchIndex<0) {
        throw new Error(`Batch with id ${id} not found`);
    }
    batches[batchIndex] = { id, name, description };
   
}

const deleteBatch=(id:number)=>{
    const batches=getallBatches();
    const batchIndex=batches.findIndex((batch)=>batch.id===id); 
    if (batchIndex < 0) {
        throw new Error(`Batch with id ${id} not found`);
    }
    const [deletedBatch] = batches.splice(batchIndex, 1);
    return deletedBatch;
}

export const BatchService ={
    getallBatches,
    getBatchById,
    createBatch,
    updateBatch,
    deleteBatch
}



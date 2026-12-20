import {Router} from "express";
import {BatchRoutes} from "../modules/batch.route.js";

const router = Router();

const modulesRoutes = [
    {   
        path: "/batches",
        route: BatchRoutes,
    },
];  

modulesRoutes.forEach((route) => {
    router.use(route.path, route.route);
}  ), 




router.use("/batches", BatchRoutes);









export default router;
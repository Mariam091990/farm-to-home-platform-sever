import express from "express";
import { UserController } from "./user.controller.js";
import verifyAdmin from "../../middlewares/verifyAdmin.js";
const router = express.Router();
// All user-management endpoints require trusted admin access.
router.use(verifyAdmin);
router.get("/", UserController.getAllUsers);
router.get("/:id", UserController.getUserById);
router.patch("/:id/role", UserController.updateUserRole);
router.patch("/:id/verification", UserController.updateUserVerification);
export const UserRoutes = router;
//# sourceMappingURL=user.route.js.map
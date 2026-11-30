import { Router } from "express";

import { getAllUsers, updateUserRole } from "../controllers/userController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

// Get all users - Admin only
router.get("/", protect, authorize("admin"), getAllUsers);

// Update user role - Admin only
router.patch("/:id/role", protect, authorize("admin"), updateUserRole);

export default router;

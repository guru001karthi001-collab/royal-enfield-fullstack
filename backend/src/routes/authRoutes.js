import { Router } from "express";

import {
  signup,
  login,
  me,
  updateProfile,
  uploadProfileImage,
  removeProfileImage,
  changePassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = Router();

// SIGNUP
router.post("/signup", signup);

// LOGIN
router.post("/login", login);

// GET LOGGED-IN USER
router.get("/me", protect, me);

// UPDATE PROFILE
router.put("/profile", protect, updateProfile);

// UPLOAD / CHANGE PROFILE IMAGE
router.put(
  "/profile-image",
  protect,
  upload.single("image"),
  uploadProfileImage,
);

// REMOVE PROFILE IMAGE
router.delete("/profile-image", protect, removeProfileImage);

// CHANGE PASSWORD
router.put("/change-password", protect, changePassword);

export default router;

import { Router } from "express";

import {
  signup,
  login,
  me,
  updateProfile,
  uploadProfileImage,
  changePassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = Router();

router.post("/signup", signup);

router.post("/login", login);

router.get("/me", protect, me);

router.put("/profile", protect, updateProfile);

router.put(
  "/profile-image",
  protect,
  upload.single("image"),
  uploadProfileImage
);

router.put("/change-password", protect, changePassword);

export default router;

import { Router } from "express";

import {
  getBikes,
  getBike,
  createBike,
  updateBike,
  deleteBike,
} from "../controllers/bikeController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getBikes);

router.get("/:id", getBike);

router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("image"),
  createBike
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("image"),
  updateBike
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteBike
);

export default router;
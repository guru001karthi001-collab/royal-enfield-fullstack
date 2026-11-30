import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getReviews, addReview } from "../controllers/reviewController.js";
const router = Router();
router.get("/:bikeId", getReviews);
router.post("/:bikeId", protect, addReview);
export default router;

import { Router } from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  createBooking,
  myBookings,
  allBookings,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/bookingController.js";

const router = Router();

router.use(protect);

// Create booking
router.post("/", createBooking);

// Get logged-in user's bookings
router.get("/mine", myBookings);

// Admin: Get all bookings
router.get("/", authorize("admin"), allBookings);

// User: Delete own booking
router.delete("/:id", deleteBooking);

// Admin: Update booking status
// router.patch(
//   "/:id/status",
//   authorize("admin"),
//   updateBookingStatus,
// );

router.patch(
  "/:id/status",
  (req, res, next) => {
    next();
  },
  authorize("admin"),
  updateBookingStatus
);
export default router;
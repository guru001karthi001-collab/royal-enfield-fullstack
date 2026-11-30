import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Bike from "../models/Bike.js";
import { sendBookingStatusEmail } from "../config/mailer.js";

// Create a new test ride booking
export async function createBooking(req, res, next) {
  try {
    const { bikeId, fullName, phone, city, preferredDate, message } = req.body;

    if (!bikeId || !fullName || !phone || !city || !preferredDate) {
      return res.status(400).json({
        message: "Please complete all required fields",
      });
    }

    const bike = await Bike.findById(bikeId);

    if (!bike) {
      return res.status(404).json({
        message: "Motorcycle not found",
      });
    }

    // CHECK DUPLICATE BOOKING
    const existingBooking = await Booking.findOne({
      user: req.user._id,
      bike: bikeId,
    });

    if (existingBooking) {
      return res.status(409).json({
        message: `You have already booked a test ride for ${bike.name}!`,
      });
    }

    const date = new Date(preferredDate);

    if (
      Number.isNaN(date.getTime()) ||
      date < new Date(new Date().setHours(0, 0, 0, 0))
    ) {
      return res.status(400).json({
        message: "Choose a valid future date",
      });
    }

    const booking = await Booking.create({
      user: req.user._id,
      bike: bikeId,
      fullName,
      phone,
      city,
      preferredDate: date,
      message,
    });

    const populatedBooking = await booking.populate("bike", "name image price");

    res.status(201).json(populatedBooking);
  } catch (error) {
    next(error);
  }
}

// Get logged-in user's bookings
export async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
    })
      .populate("bike", "name image price")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

// Delete logged-in user's own booking
export async function deleteBooking(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or you do not have permission to remove it",
      });
    }

    res.json({
      message: "Booking removed successfully",
      bookingId: id,
    });
  } catch (error) {
    next(error);
  }
}

// Admin: Get all bookings
export async function allBookings(_req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("bike", "name image")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

// Admin: Update booking status and send customer email
export async function updateBookingStatus(req, res, next) {
  try {
    const allowed = ["Pending", "Confirmed", "Completed", "Cancelled"];

    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid booking status",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    // Find existing booking
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const previousStatus = booking.status;
    const newStatus = req.body.status;

    // Update booking status
    booking.status = newStatus;
    await booking.save();

    // Populate customer and motorcycle details
    await booking.populate("user", "name email");
    await booking.populate("bike", "name image");

    let emailSent = false;
    let emailMessage = "";

    // Send email only when the status actually changes
    // Pending status does not trigger an email
    const shouldSendEmail =
      previousStatus !== newStatus &&
      ["Confirmed", "Completed", "Cancelled"].includes(newStatus);

    if (shouldSendEmail) {
      try {
        const emailInfo = await sendBookingStatusEmail(booking);

        emailSent = Boolean(emailInfo);
        emailMessage = emailSent
          ? "Customer notification email sent successfully."
          : "Booking updated, but no email was sent.";

        if (emailInfo) {
        }
      } catch (emailError) {
        emailMessage = "Booking status updated, but email could not be sent.";
      }
    } else {
      emailMessage =
        previousStatus === newStatus
          ? "Status unchanged. No email sent."
          : "No email notification required for this status.";
    }

    return res.status(200).json({
      controllerVersion: "latest-booking-controller",
      message: "Booking status updated successfully",
      booking,
      emailSent,
      emailMessage,
    });
  } catch (error) {
    next(error);
  }
}

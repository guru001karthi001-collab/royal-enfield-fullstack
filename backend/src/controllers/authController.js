import bcrypt from "bcryptjs";
import { validationResult } from "express-validator";
import { Readable } from "stream";

import User from "../models/User.js";
import createToken from "../utils/createToken.js";
import cloudinary from "../config/cloudinary.js";

// Helper: Upload image buffer to Cloudinary
const uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "royal-enfield-profiles",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    Readable.from(buffer).pipe(stream);
  });
};

// Helper: Return user information
const getUserData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage || "",
});

// SIGNUP
export async function signup(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
      });
    }

    const { name, email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Account created",
      token: createToken(user._id),
      user: getUserData(user),
    });
  } catch (error) {
    next(error);
  }
}

// LOGIN
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",
      token: createToken(user._id),
      user: getUserData(user),
    });
  } catch (error) {
    next(error);
  }
}

// GET LOGGED-IN USER
export function me(req, res) {
  res.json({
    user: getUserData(req.user),
  });
}

// UPDATE PROFILE
export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters",
      });
    }

    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          name: name.trim(),
          email: normalizedEmail,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: getUserData(updatedUser),
    });
  } catch (error) {
    next(error);
  }
}

// UPLOAD / UPDATE PROFILE IMAGE
export async function uploadProfileImage(req, res, next) {
  let uploadedPublicId = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a profile image",
      });
    }

    // Upload new image first
    const result = await uploadBufferToCloudinary(req.file.buffer);

    uploadedPublicId = result.public_id;

    // Update user document
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          profileImage: result.secure_url,
          profileImagePublicId: result.public_id,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedUser) {
      await cloudinary.uploader.destroy(result.public_id);

      return res.status(404).json({
        message: "User not found",
      });
    }

    // Delete previous image after successful update
    if (
      req.user.profileImagePublicId &&
      req.user.profileImagePublicId !== result.public_id
    ) {
      try {
        await cloudinary.uploader.destroy(req.user.profileImagePublicId);
      } catch (deleteError) {
        console.error("Old profile image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      user: getUserData(updatedUser),
    });
  } catch (error) {
    // Clean up newly uploaded image if database update fails
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId);
      } catch (deleteError) {
        console.error("New profile image cleanup failed:", deleteError);
      }
    }

    next(error);
  }
}

// REMOVE PROFILE IMAGE
export async function removeProfileImage(req, res, next) {
  try {
    // Find the logged-in user
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check whether a profile image exists
    if (!user.profileImage && !user.profileImagePublicId) {
      return res.status(400).json({
        message: "No profile photo available to remove",
      });
    }

    // Store old Cloudinary public ID
    const oldPublicId = user.profileImagePublicId;

    // First remove image details from MongoDB
    user.profileImage = "";
    user.profileImagePublicId = "";

    await user.save();

    // Delete old image from Cloudinary after successful database update
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Cloudinary profile image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo removed successfully!",
      user: getUserData(user),
    });
  } catch (error) {
    next(error);
  }
}

// CHANGE PASSWORD
export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please enter current and new passwords",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must contain at least 6 characters",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    user.password = hashedPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
}

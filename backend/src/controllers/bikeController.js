import Bike from "../models/Bike.js";
import Review from "../models/Review.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

// Maximum online image size: 10 MB
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

// Upload a buffer to Cloudinary// Upload a buffer to Cloudinary
const uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    // console.log("STEP 1: Starting Cloudinary upload");
    // console.log("Buffer size:", buffer.length);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "royal-enfield-bikes",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    Readable.from(buffer).pipe(stream);
  });
};

// Option 1: Upload local image
const uploadToCloudinary = async (file) => {
  return uploadBufferToCloudinary(file.buffer);
};

// Validate online image URL
const isValidImageUrl = (url) => {
  try {
    const parsedUrl = new URL(url);

    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
};

// Option 2: Download online image and upload to Cloudinary
const uploadUrlToCloudinary = async (imageUrl) => {
  if (!isValidImageUrl(imageUrl)) {
    throw new Error("Please provide a valid HTTP or HTTPS image URL");
  }

  // Download image from external website
  const response = await fetch(imageUrl, {
    method: "GET",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36",
      Accept:
        "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    },
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    throw new Error(
      `Image website refused the request. HTTP status: ${response.status}. Try another image URL or upload the image from your computer.`,
    );
  }

  // Check image content type
  const contentType = response.headers
    .get("content-type")
    ?.split(";")[0]
    .toLowerCase();

  if (!contentType || !contentType.startsWith("image/")) {
    throw new Error(
      "The provided URL does not return an image. Please use a direct image URL.",
    );
  }

  // Check file size from response headers
  const contentLength = Number(response.headers.get("content-length") || 0);

  if (contentLength > MAX_IMAGE_SIZE) {
    throw new Error("Image size must be less than 10 MB");
  }

  // Convert downloaded image into a buffer
  const arrayBuffer = await response.arrayBuffer();
  const imageBuffer = Buffer.from(arrayBuffer);

  if (!imageBuffer.length) {
    throw new Error("Downloaded image is empty");
  }

  if (imageBuffer.length > MAX_IMAGE_SIZE) {
    throw new Error("Image size must be less than 10 MB");
  }

  // Upload downloaded image buffer to Cloudinary
  return uploadBufferToCloudinary(imageBuffer);
};

// Parse JSON fields sent through FormData
const parseBikeFields = (body) => {
  const parsed = { ...body };

  const jsonFields = [
    "specifications",
    "features",
    "colors",
    "gallery",
    "includedItems",
  ];

  for (const field of jsonFields) {
    if (parsed[field] !== undefined) {
      try {
        parsed[field] =
          typeof parsed[field] === "string"
            ? JSON.parse(parsed[field])
            : parsed[field];
      } catch {
        throw new Error(`Invalid ${field} format`);
      }
    }
  }

  return parsed;
};

// CREATE BIKE
// export async function createBike(req, res, next) {
//   try {
//     let image = "";
//     let imagePublicId = "";

//     // Option 1: Local image upload
//     if (req.file) {
//       const result = await uploadToCloudinary(req.file);

//       image = result.secure_url;
//       imagePublicId = result.public_id;
//     }

//     // Option 2: Online image URL
//     else if (req.body.image?.trim()) {
//       const result = await uploadUrlToCloudinary(req.body.image.trim());

//       image = result.secure_url;
//       imagePublicId = result.public_id;
//     }

//     if (!image) {
//       return res.status(400).json({
//         message: "Please upload an image or provide an image URL",
//       });
//     }

//     const bike = await Bike.create({
//       ...req.body,
//       image,
//       imagePublicId,
//       price: Number(req.body.price),
//       featured: req.body.featured === true || req.body.featured === "true",
//     });

//     return res.status(201).json({
//       message: "Bike added successfully",
//       bike,
//     });
//   } catch (error) {
//     console.error("Create bike error:", error.message);
//     next(error);
//   }
// }

export async function createBike(req, res, next) {
  try {
    let image = "";
    let imagePublicId = "";

    if (req.file) {
      const result = await uploadToCloudinary(req.file);

      image = result.secure_url;
      imagePublicId = result.public_id;
    } else if (req.body.image?.trim()) {
      const result = await uploadUrlToCloudinary(req.body.image.trim());

      image = result.secure_url;
      imagePublicId = result.public_id;
    }

    if (!image) {
      return res.status(400).json({
        message: "Please upload an image or provide an image URL",
      });
    }

    const parsedFields = parseBikeFields(req.body);

    const bike = await Bike.create({
      ...parsedFields,
      image,
      imagePublicId,
      price: Number(req.body.price),
      stock: Number(req.body.stock || 0),
      featured: req.body.featured === true || req.body.featured === "true",
    });

    return res.status(201).json({
      message: "Bike added successfully",
      bike,
    });
  } catch (error) {
    console.error("Create bike error:", error.message);
    next(error);
  }
}

// UPDATE BIKE
// export async function updateBike(req, res, next) {
//   try {
//     const bike = await Bike.findById(req.params.id);

//     if (!bike) {
//       return res.status(404).json({
//         message: "Bike not found",
//       });
//     }

//     const updateData = {
//       ...req.body,
//     };

//     if (req.body.price !== undefined) {
//       updateData.price = Number(req.body.price);
//     }

//     if (req.body.featured !== undefined) {
//       updateData.featured =
//         req.body.featured === true || req.body.featured === "true";
//     }

//     let oldImagePublicId = "";

//     // Option 1: New local image
//     if (req.file) {
//       const result = await uploadToCloudinary(req.file);

//       updateData.image = result.secure_url;
//       updateData.imagePublicId = result.public_id;

//       oldImagePublicId = bike.imagePublicId;
//     }

//     // Option 2: New online image URL
//     else if (req.body.image?.trim() && req.body.image.trim() !== bike.image) {
//       const result = await uploadUrlToCloudinary(req.body.image.trim());

//       updateData.image = result.secure_url;
//       updateData.imagePublicId = result.public_id;

//       oldImagePublicId = bike.imagePublicId;
//     }

//     const updatedBike = await Bike.findByIdAndUpdate(
//       req.params.id,
//       updateData,
//       {
//         new: true,
//         runValidators: true,
//       },
//     );

//     // Delete previous Cloudinary image after successful replacement
//     if (oldImagePublicId) {
//       try {
//         await cloudinary.uploader.destroy(oldImagePublicId);
//       } catch (error) {
//         console.error("Old image deletion failed:", error.message);
//       }
//     }

//     return res.json({
//       message: "Bike updated successfully",
//       bike: updatedBike,
//     });
//   } catch (error) {
//     console.error("Update bike error:", error.message);
//     next(error);
//   }
// }

export async function updateBike(req, res, next) {
  try {
    const bike = await Bike.findById(req.params.id);

    if (!bike) {
      return res.status(404).json({
        message: "Bike not found",
      });
    }

    const updateData = parseBikeFields(req.body);

    if (req.body.price !== undefined) {
      updateData.price = Number(req.body.price);
    }

    if (req.body.stock !== undefined) {
      updateData.stock = Number(req.body.stock);
    }

    if (req.body.featured !== undefined) {
      updateData.featured =
        req.body.featured === true || req.body.featured === "true";
    }

    let oldImagePublicId = "";

    if (req.file) {
      const result = await uploadToCloudinary(req.file);

      updateData.image = result.secure_url;
      updateData.imagePublicId = result.public_id;

      oldImagePublicId = bike.imagePublicId;
    } else if (req.body.image?.trim() && req.body.image.trim() !== bike.image) {
      const result = await uploadUrlToCloudinary(req.body.image.trim());

      updateData.image = result.secure_url;
      updateData.imagePublicId = result.public_id;

      oldImagePublicId = bike.imagePublicId;
    }

    const updatedBike = await Bike.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (oldImagePublicId) {
      try {
        await cloudinary.uploader.destroy(oldImagePublicId);
      } catch (error) {
        console.error("Old image deletion failed:", error.message);
      }
    }

    return res.json({
      message: "Bike updated successfully",
      bike: updatedBike,
    });
  } catch (error) {
    console.error("Update bike error:", error.message);
    next(error);
  }
}

// GET ALL BIKES
export async function getBikes(req, res, next) {
  try {
    const filter = {};

    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      filter.name = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {
        ...(req.query.minPrice ? { $gte: Number(req.query.minPrice) } : {}),

        ...(req.query.maxPrice ? { $lte: Number(req.query.maxPrice) } : {}),
      };
    }

    const sort =
      req.query.sort === "price-low"
        ? { price: 1 }
        : req.query.sort === "price-high"
          ? { price: -1 }
          : { featured: -1, createdAt: -1 };

    const bikes = await Bike.find(filter).sort(sort);

    res.json(bikes);
  } catch (error) {
    next(error);
  }
}

// GET SINGLE BIKE
export async function getBike(req, res, next) {
  try {
    const bike = await Bike.findById(req.params.id);

    if (!bike) {
      return res.status(404).json({
        message: "Bike not found",
      });
    }

    const reviews = await Review.find({
      bike: bike._id,
    });

    const rating = reviews.length
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : 0;

    res.json({
      ...bike.toObject(),
      averageRating: Number(rating.toFixed(1)),
      reviewCount: reviews.length,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE BIKE
export async function deleteBike(req, res, next) {
  try {
    const bike = await Bike.findByIdAndDelete(req.params.id);

    if (!bike) {
      return res.status(404).json({
        message: "Bike not found",
      });
    }

    // Delete Cloudinary image if available
    if (bike.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(bike.imagePublicId);
      } catch (error) {
        console.error("Cloudinary deletion failed:", error.message);
      }
    }

    res.json({
      message: "Bike deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}


import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

// Load backend/.env
const envPath = fileURLToPath(
  new URL("../../.env", import.meta.url)
);

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error("Error loading .env:", result.error.message);
}

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;


if (!cloudName || !apiKey || !apiSecret) {
  throw new Error("Cloudinary credentials missing. Check backend/.env");
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

export default cloudinary;
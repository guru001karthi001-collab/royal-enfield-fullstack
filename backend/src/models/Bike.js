// import mongoose from "mongoose";

// const bikeSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     image: {
//       type: String,
//       required: true,
//     },

//     imagePublicId: {
//       type: String,
//       default: "",
//     },

//     category: {
//       type: String,
//       default: "Motorcycle",
//     },

//     engine: {
//       type: String,
//       required: true,
//     },

//     price: {
//       type: Number,
//       required: true,
//       min: 0,
//     },

//     stock: {
//       type: Number,
//       required: true,
//       default: 0,
//       min: 0,
//     },

//     description: {
//       type: String,
//       default: "",
//     },

//     featured: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// export default mongoose.model("Bike", bikeSchema);







import mongoose from "mongoose";

const bikeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },

    imagePublicId: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Motorcycle",
    },

    engine: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    description: {
      type: String,
      default: "",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    // Technical Specifications
    specifications: {
      maxPower: { type: String, default: "" },
      maxTorque: { type: String, default: "" },
      transmission: { type: String, default: "" },
      fuelTank: { type: String, default: "" },
      brakes: { type: String, default: "" },
      abs: { type: String, default: "" },
      mileage: { type: String, default: "" },
      weight: { type: String, default: "" },
    },

    // Key Features
    features: {
      type: [String],
      default: [],
    },

    // Available Colours
    colors: {
      type: [String],
      default: [],
    },

    // Additional Bike Images (URLs)
    gallery: {
      type: [String],
      default: [],
    },

    // What's Included
    includedItems: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Bike", bikeSchema);
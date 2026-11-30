// import dotenv from "dotenv";
// import mongoose from "mongoose";
// import Bike from "../src/models/Bike.js";
// dotenv.config();
// const bikes = [
//   {
//     name: "Classic 350",
//     category: "Cruiser",
//     engine: "349cc",
//     price: 193080,
//     featured: true,
//     image:
//       "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "A timeless roadster-inspired motorcycle for relaxed rides and everyday journeys.",
//   },
//   {
//     name: "Hunter 350",
//     category: "Roadster",
//     engine: "349cc",
//     price: 149900,
//     featured: true,
//     image:
//       "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "A compact urban roadster with an energetic character and agile city manners.",
//   },
//   {
//     name: "Meteor 350",
//     category: "Cruiser",
//     engine: "349cc",
//     price: 205900,
//     featured: false,
//     image:
//       "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "A comfortable cruiser concept for long weekends and open highways.",
//   },
//   {
//     name: "Himalayan 450",
//     category: "Adventure",
//     engine: "452cc",
//     price: 285000,
//     featured: true,
//     image:
//       "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "An adventure motorcycle concept built for exploring beyond familiar roads.",
//   },
//   {
//     name: "Continental GT 650",
//     category: "Cafe Racer",
//     engine: "648cc",
//     price: 361000,
//     featured: false,
//     image:
//       "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "A café-racer-inspired motorcycle with a classic silhouette and sporty riding feel.",
//   },
//   {
//     name: "Interceptor 650",
//     category: "Roadster",
//     engine: "648cc",
//     price: 331000,
//     featured: false,
//     image:
//       "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85",
//     description:
//       "A versatile roadster concept for relaxed city rides and highway cruising.",
//   },
// ];
// try {
//   await mongoose.connect(process.env.MONGO_URI);
//   for (const bike of bikes) {
//     await Bike.updateOne(
//       { name: bike.name },
//       { $setOnInsert: bike },
//       { upsert: true },
//     );
//   }
//   console.log("Demo motorcycles seeded");
// } catch (e) {
//   console.error(e.message);
//   process.exitCode = 1;
// } finally {
//   await mongoose.disconnect();
// }

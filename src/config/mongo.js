import mongoose from "mongoose";

export async function connectMongo(uri) {
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== "production",
    serverSelectionTimeoutMS: 10_000,
  });

  console.log("MongoDB connected");
}


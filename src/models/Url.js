import mongoose from "mongoose";

const ClickSchema = new mongoose.Schema(
  {
    ip: { type: String },
    userAgent: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const UrlSchema = new mongoose.Schema(
  {
    shortId: { type: String, required: true, index: true, unique: true },
    originalUrl: { type: String, required: true, unique: true },
    clickCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    clicks: { type: [ClickSchema], default: [] },
  },
  { versionKey: false },
);

export const UrlModel = mongoose.model("Url", UrlSchema);


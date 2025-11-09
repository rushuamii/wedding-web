import mongoose from "mongoose";

const PublicAlbumSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    isPublic: { type: Boolean, default: true },
    photos: { type: [String], default: [] }, // ← Array of photo URLs
    photosCount: { type: Number, default: 0 }, // ← Count
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.PublicAlbum ||
  mongoose.model("PublicAlbum", PublicAlbumSchema);

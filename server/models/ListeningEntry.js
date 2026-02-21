import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  song_title: {
    type: String,
    required: true,
  },
  artist: {
    type: String,
    required: true,
  },
  genre: {
    type: String,
    default: 0,
  },
  date_listened: {
    type: Date,
    default: Date.now,
  },
  mood: {
    type: String,
    default: 0,
  },
  rating: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
    default: 0,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
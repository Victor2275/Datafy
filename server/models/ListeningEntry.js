// Jokebed - ListeningEntry.js
import mongoose from "mongoose";

const entrySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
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
  },
  date_listened: {
    type: Date,
    default: Date.now,
  },
  mood: {
    type: String,
  },
  rating: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("ListeningEntry", entrySchema);
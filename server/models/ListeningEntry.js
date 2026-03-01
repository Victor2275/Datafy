// Jokebed - ListeningEntry.js
// This file defines the data structure for a listening entry in MongoDB

import mongoose from "mongoose";

// Blueprint for what a listening entry looks like in the database
const entrySchema = new mongoose.Schema({
  // Links this entry to a specific user
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // The song title - must be provided
  song_title: {
    type: String,
    required: true,
  },
  // The artist name - must be provided
  artist: {
    type: String,
    required: true,
  },
  // The genre - optional, user doesn't have to fill this in
  genre: {
    type: String,
  },
  // The date the song was listened to - auto fills with current date
  date_listened: {
    type: Date,
    default: Date.now,
  },
  // The mood of the user - optional
  mood: {
    type: String,
  },
  // Rating from 0 to 5 - defaults to 0
  rating: {
    type: Number,
    default: 0,
  },
  // Any extra notes - optional
  notes: {
    type: String,
  },
  // Timestamp of when this entry was created - auto fills
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the model so other files can use it
export default mongoose.model("ListeningEntry", entrySchema);
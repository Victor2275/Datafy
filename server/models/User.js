import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  spotifyId: {
    type: String,
    required: true,
    unique: true,
    sparse: true,
  },
  displayName: {
    type: String,
  },
  email: {
    type: String,
  },
  friends: [{
    type: String, 
  }],
  friendRequests: [{
    type: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
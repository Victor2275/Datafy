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
  image: {
    type: String,
    default: null,
  }
});

export default mongoose.model("User", userSchema);
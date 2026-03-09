import express from "express";
import User from "../models/User.js";
import ListeningEntry from "../models/ListeningEntry.js";

const router = express.Router();

router.post("/request", async (req, res) => {
  try {
    const { requesterId, recipientEmail } = req.body;

    const recipient = await User.findOne({ email: recipientEmail });
    if (!recipient) {
      return res.status(404).json({ error: "User with that email not found." });
    }

    if (recipient.spotifyId === requesterId) {
      return res.status(400).json({ error: "You cannot add yourself." });
    }

    if (recipient.friends.includes(requesterId)) {
      return res.status(400).json({ error: "You are already friends." });
    }

    if (recipient.friendRequests.includes(requesterId)) {
      return res.status(400).json({ error: "Friend request already sent." });
    }

    recipient.friendRequests.push(requesterId);
    await recipient.save();

    res.status(200).json({ message: "Friend request sent successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/accept", async (req, res) => {
  try {
    const { userId, requesterId } = req.body;

    const user = await User.findOne({ spotifyId: userId });
    const requester = await User.findOne({ spotifyId: requesterId });

    if (!user || !requester) {
      return res.status(404).json({ error: "User not found." });
    }

    user.friendRequests = user.friendRequests.filter(id => id !== requesterId);
    
    if (!user.friends.includes(requesterId)) user.friends.push(requesterId);
    if (!requester.friends.includes(userId)) requester.friends.push(userId);

    await user.save();
    await requester.save();

    res.status(200).json({ message: "Friend request accepted!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:spotifyId/ratings", async (req, res) => {
  try {
    const { spotifyId } = req.params;
    const user = await User.findOne(
      { spotifyId },
      { spotifyId: 1, displayName: 1, image: 1, _id: 0}
    );
    
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    const ratings = await ListeningEntry.find({userId: spotifyId })
      .sort({ date_listened: -1 })
      .limit(25); 

    res.status(200).json({
      user,
      ratings,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:spotifyId", async (req, res) => {
  try {
    const user = await User.findOne({ spotifyId: req.params.spotifyId });
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const [friendsData, friendRequestsData] = await Promise.all([
      User.find(
        { spotifyId: { $in: user.friends } },
        { spotifyId: 1, displayName: 1, image: 1, _id: 0 }
      ),
      User.find(
        { spotifyId: { $in: user.friendRequests } },
        { spotifyId: 1, displayName: 1, image: 1, _id: 0 }
      )
    ]);

    res.status(200).json({ 
      friends: friendsData,
      friendRequests: friendRequestsData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
import express from "express";
import { register } from "../controllers/authController.js";
import { calculateStreak } from '../controllers/streakUtils.js';

const router = express.Router();

router.post("/register", register);

export default router;


app.use("/api/auth", authRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});


app.get("/auth/streak", async (req, res) => {
  if (!spotifyTokens?.access_token) {
    return res.status(401).json({ error: "Not logged in" });
  }

  if (Date.now() > spotifyTokens.expires_in) {
    spotifyTokens.access_token = await refreshAccessToken();
  }

  try {
    // Fetch user's listening history
    const spotifyRes = await axios.get(
      "https://api.spotify.com/v1/me/player/recently-played",
      {
        headers: {
          Authorization: `Bearer ${spotifyTokens.access_token}`,
        },
        params: { limit: 50 },
      }
    );

    const entries = spotifyRes.data.items.map(item => ({
      dateListened: new Date(item.played_at).toISOString().split('T')[0],
    }));

    const streakData = calculateStreak(entries);

    res.json(streakData);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Failed to calculate streak" });
  }
});

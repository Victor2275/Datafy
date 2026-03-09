import express from "express";
import dotenv from "dotenv";
import https from "https";
import fs from "fs";
import axios from "axios";
import mongoose from "mongoose";
import listeningEntryRoute from "./routes/listeningEntryRoute.js";
import userRoute from "./routes/userRoute.js"; 
import { calculateStreak } from './controllers/streakUtils.js';
import ListeningEntry from './models/ListeningEntry.js';
import User from './models/User.js';

dotenv.config();

mongoose.connect(process.env.MONGODB_URI, {
  dbName: "entries",
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const app = express();

app.use(express.json());
app.use("/api/listening-entries", listeningEntryRoute);
app.use("/api/users", userRoute); 

app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});

const {
  SPOTIFY_CLIENT_ID,
  SPOTIFY_CLIENT_SECRET,
  SPOTIFY_REDIRECT_URI,
  PORT = 5050,
} = process.env;

app.get("/auth/login", (_req, res) => {
  const scope = "user-read-private user-read-email user-read-recently-played user-read-currently-playing";

  const params = new URLSearchParams({
    response_type: "code",
    client_id: SPOTIFY_CLIENT_ID,
    scope,
    redirect_uri: SPOTIFY_REDIRECT_URI,
    show_dialog: "true",
  });

  res.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
});

let spotifyTokens = null;

app.get("/auth/callback", async (req, res) => {
  const code = req.query.code;

  try {
    const response = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: String(code),
        redirect_uri: SPOTIFY_REDIRECT_URI,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization:
            "Basic " +
            Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64"),
        },
      }
    );

    spotifyTokens = {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
      expires_in: Date.now() + response.data.expires_in * 1000
    }

    console.log("Access token:", spotifyTokens.access_token);
    console.log("Expires in:", spotifyTokens.expires_in, " seconds");

    res.redirect("http://localhost:5173/?loggedIn=true");

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("auth failed");
  }
});

async function refreshAccessToken(){
  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: spotifyTokens.refresh_token
    }),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
        "Basic " + 
        Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64"),
      },
    }
  );

  spotifyTokens.access_token = response.data.access_token;
  spotifyTokens.expires_in = Date.now() + response.data.expires_in * 1000;
  console.log("Access token refreshed:", spotifyTokens.access_token);
  return spotifyTokens.access_token;
}

async function fetchGenre(accessToken, artistIds) {
  const ids = [...new Set(artistIds)].filter(Boolean).slice(0, 50);
  if (ids.length === 0) return {};

  try {
    const artistRes = await axios.get(
      `https://api.spotify.com/v1/artists?ids=${ids.join(",")}`,
      { headers: { Authorization: `Bearer ${accessToken}`}}
    );

    const map = {}; 
    for (const artist of artistRes.data.artists) {
      if (!artist) continue;
      map[artist.id] = artist.genres || []; 
    }

    return map; 
  } catch (err) {
    console.error(
      "Genre fetch failed:",
      err.response?.data || err.message
    );
    return {};
  }
}

function rankTrackGenres(trackArtistIds, genreMap) {
  const counts = new Map();

  for (const artistId of trackArtistIds) {
    const genres = genreMap[artistId] || [];
    for (const genre of genres) {
      counts.set(genre, (counts.get(genre) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([genre]) => genre);
}

app.get("/auth/recent", async (req, res) => {
  if (!spotifyTokens?.access_token) {
    return res.status(401).json({ error: "Log in" });
  }

  if (Date.now() > spotifyTokens.expires_in) {
    spotifyTokens.access_token = await refreshAccessToken();
  }

  try {
    const spotifyRes = await axios.get(
      "https://api.spotify.com/v1/me/player/recently-played",
      {
        headers: {
          Authorization: `Bearer ${spotifyTokens.access_token}`,
        },
        params: {
          limit: 50,
        }
      }
    );

    const items = spotifyRes.data.items || [];
    const artistIds = items
      .flatMap((it) => (it?.track?.artists || []).map((artist) => artist?.id))
      .filter(Boolean);
    const genreMap = await fetchGenre(spotifyTokens.access_token, artistIds);

    const addGenre = items.map((it) => {
      const trackArtistIds = (it?.track?.artists || [])
        .map((artist) => artist?.id)
        .filter(Boolean);
      const genres = rankTrackGenres(trackArtistIds, genreMap);

      return {
        ...it,
        genre: genres[0] || "-",
        genres: genres.slice(0, 3),
      }
    });
    return res.json({...spotifyRes.data, items: addGenre});
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "fetching history failed" });
  }
});

app.get("/auth/me", async (req, res) => {
  if (!spotifyTokens?.access_token) {
    return res.status(401).json({error: "Log in"})
  }
  if (Date.now() > spotifyTokens.expires_in) {
      spotifyTokens.access_token = await refreshAccessToken();
  }
  try {
    const spotifyRes = await axios.get(
      "https://api.spotify.com/v1/me",
        {
          headers: {
            Authorization: `Bearer ${spotifyTokens.access_token}`
          }
        }
    );

    const userData = {
      spotifyId: spotifyRes.data.id,
      displayName: spotifyRes.data.display_name,
      email: spotifyRes.data.email,
      image: spotifyRes.data.images?.[0]?.url || null
    };

    await User.findOneAndUpdate(
      { spotifyId: userData.spotifyId },
      { $set: userData },
      { returnDocument: 'after', upsert: true }
    );

    res.json({
      display_name: spotifyRes.data.display_name,
      email: spotifyRes.data.email,
      spotify_id: spotifyRes.data.id, 
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "fetching user failed" });
  }
});

app.get("/auth/streak", async (req, res) => {
  if (!spotifyTokens?.access_token) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const dbEntries = await ListeningEntry.find(
      { userId },
      { date_listened: 1, _id: 0 }
    );
    const entries = dbEntries.map(e => ({ dateListened: e.date_listened }));
    const streakData = calculateStreak(entries);
    res.json(streakData);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to calculate streak" });
  }
});

https
  .createServer(
    {
      key: fs.readFileSync("./certs/key.pem"),
      cert: fs.readFileSync("./certs/cert.pem"),
    },
    app
  )
  .listen(PORT, "0.0.0.0", () => {
    console.log(`HTTPS server listening on ${PORT}`);
  });

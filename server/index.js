import express from "express";
import dotenv from "dotenv";
import https from "https";
import fs from "fs";
import axios from "axios";

dotenv.config();
const app = express();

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
      }
    );

    res.json(spotifyRes.data);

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

  res.json({
    display_name: spotifyRes.data.display_name,
    email: spotifyRes.data.email,
  });
} catch (err) {
  console.error(err.response?.data || err.message);
  res.status(500).json({ error: "fetching user failed" });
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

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
  const scope = "user-read-email user-top-read";

  const params = new URLSearchParams({
    response_type: "code",
    client_id: SPOTIFY_CLIENT_ID,
    scope,
    redirect_uri: SPOTIFY_REDIRECT_URI,
    show_dialog: "true",
  });

  res.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
});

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

    console.log("Access token:", response.data.access_token);
    res.redirect("http://localhost:5173/?loggedIn=true");
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("auth failed");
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

| Listening Log | Analytics | Friends |
|---------------|-----------|---------|
| ![](images/log.png) | ![](images/dash.png) | ![](images/friends.png) |

# Datafy

Datafy is a web application that allows users to log and analyze their Spotify listening history. Users can rate songs, attach moods and notes, browse listening history, view analytics such as listening streaks and genre distribution, and see recent activity from friends.

## Features
- Rate songs out of 10 with notes and moods
- View recently played Spotify tracks
- Dashboard analytics (listening streak, top artists, genre distribution)
- Mood trends and average song ratings
- Friends activity feed

## Prerequisites
- Node.js
- Spotify developer account
- Spotify application created in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

## Installation

1. Clone the repository

```bash
git clone git@github.com:ashleybelshe/datafy.git
cd datafy
```
2. Install dependencies
```bash 
npm install
```
3. Create a **.env** file in the root directory: 
```bash 
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
PORT=5050
SPOTIFY_REDIRECT_URI=https://127.0.0.1:5050/auth/callback
MONGODB_URI="mongodb+srv://datafyAdmin:DATAFY5@datafyserver.rdp3qxr.mongodb.net/?appName=DatafyServer"
```
4. Run the application
```bash 
cd client
npm run dev
```
```bash
cd server
npm run dev
```


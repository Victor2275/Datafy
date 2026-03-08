import { useState } from "react"
import "./Stats.css"
import ListeningStreak from "./ListeningStreak"
import type { HistoryEntry } from "./ListeningHistory"

interface StatsProps {
  loggedIn: boolean
  userId: string | null
  entries: HistoryEntry[]
}

export default function Stats({ loggedIn, userId, entries }: StatsProps) {
  const [timeRange, setTimeRange] = useState("7")
  
  // if user not logged in
  if (!loggedIn) {
  return (
    <div className="select-song">
      <div className="no-entries">
        <p>Connect Spotify to start analyzing your listening habits.</p>
      </div>
    </div>
  )}

  // if user has no entries yet
  if (entries.length === 0) {
  return (
    <div className="select-song">
      <div className="no-entries">
        <p>No listening data yet. Start logging songs to see your analytics.</p>
      </div>
    </div>
  )}
  
  // filter out the user entries
  const savedEntries = entries.filter(
    e => e.rating !== 0 || e.mood !== "" || e.notes !== ""
  )

  const artistCounts: Record<string, number> = {}
  
  savedEntries.forEach(entry => {
    const artist = entry.artist
    artistCounts[artist] = (artistCounts[artist] || 0) + 1
  })

  const topArtists = Object.entries(artistCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)

  return (
    <>
      <div className="stats-toolbar">
        <select
          className="time-range-select"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        >
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 3 Months</option>
          <option value="365">Last Year</option>
          <option value="all">All Time</option>
        </select>
      </div>   

  <div className="stats-grid">
    <ListeningStreak loggedIn={loggedIn} userId={userId} />

  <div className="stat-card">
    <h3>Top Artists</h3>

    <ul className="top-artists-list">
      {topArtists.map(([artist, count], index) => (
        <li key={artist} className="artist-row">
          <span className="artist-name">
            {index + 1}. {artist}
          </span>

          <span className="artist-count">
            {count} entries
          </span>
        </li>
      ))}
    </ul>

  </div>

  <div className="stat-card">
    <h3>Genre Distribution</h3>
  </div>

  <div className="stat-card">
    <h3>Mood Distribution</h3>
  </div>

  <div className="stat-card">
    <h3>Ratings Distribution</h3>
  </div>

  <div className="stat-card">
    <h3>Listening Over Time</h3>
  </div>
  </div>
  </>
  )
}
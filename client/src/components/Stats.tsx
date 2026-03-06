import { useState } from "react"
import "./Stats.css"
import ListeningStreak from "./ListeningStreak"

interface StatsProps {
  loggedIn: boolean
  userId: string | null
}

export default function Stats({ loggedIn, userId }: StatsProps) {
  const [timeRange, setTimeRange] = useState("7")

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
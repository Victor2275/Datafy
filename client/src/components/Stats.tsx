import "./Stats.css"
import ListeningStreak from "./ListeningStreak"

interface StatsProps {
  loggedIn: boolean
  userId: string | null
}

export default function Stats({ loggedIn, userId }: StatsProps) {
  return (
   <div className="stats-grid">
  <ListeningStreak loggedIn={loggedIn} userId={userId} />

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

  <div className="stat-card">
    <h3>Top Artists</h3>
  </div>
  </div>
  )
}
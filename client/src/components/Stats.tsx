import { useState, useMemo } from "react"
import "./Stats.css"
import ListeningStreak from "./ListeningStreak"
import type { HistoryEntry } from "./ListeningHistory"
import MoodChart from "./MoodChart"

const moodScale: Record<string, number> = {
  happy: 6,
  energetic: 5,
  focused: 4,
  calm: 3,
  nostalgic: 2,
  sad: 1
}

interface StatsProps {
  loggedIn: boolean
  userId: string | null
  entries?: HistoryEntry[]
}

export default function Stats({ loggedIn, entries = [] }: StatsProps) {
  const [timeRange, setTimeRange] = useState("7")

  // Filter entries based on selected time range
  const filteredEntries = useMemo(() => {
    if (timeRange === "all") return entries

    const days = parseInt(timeRange)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return entries.filter(entry => {
      const entryDate = new Date(entry.dateListened)
      return entryDate >= cutoffDate
    })
  }, [entries, timeRange])

  const artistCounts: Record<string, number> = {}

    const savedEntries = filteredEntries.filter(
    e => e.rating !== 0 || e.mood !== "" || e.notes !== ""
   )

  savedEntries.forEach(entry => {
    entry.artist.split(",").forEach(a => {
      const artist = a.trim()
      if (!artist || artist === "-") return

      artistCounts[artist] = (artistCounts[artist] || 0) + 1
    })
  })

  const topArtists = Object.entries(artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const getTopItems = (field: keyof HistoryEntry, limit = 5) => {
    const counts: Record<string, number> = {}
    let maxCount = 0

    filteredEntries.forEach(entry => {
      const val = entry[field]

      if (typeof val === "string" && val.trim() && val !== "-") {
        counts[val] = (counts[val] || 0) + 1
        if (counts[val] > maxCount) maxCount = counts[val]
      }
    })

    const sortedItems = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)

    return { items: sortedItems, maxCount }
  }

  const { items: topGenres, maxCount: maxGenreCount } =
    getTopItems("genre", 5)


  const avgRating = useMemo(() => {
    const rated = filteredEntries.filter(e => e.rating > 0)

    if (rated.length === 0) return 0

    const sum = rated.reduce((acc, curr) => acc + curr.rating, 0)

    return sum / rated.length
  }, [filteredEntries])


  const moodOverTime = useMemo(() => {
    const moodByDay: Record<string, number[]> = {}

    filteredEntries
      .filter(e => e.mood)
      .forEach(e => {
        const day = e.dateListened

        if (!moodByDay[day]) {
          moodByDay[day] = []
        }

        moodByDay[day].push(moodScale[e.mood])
      })

    return Object.entries(moodByDay)
      .map(([date, moods]) => {
        const sum = moods.reduce((a, b) => a + b, 0)

        return {
          date,
          moodValue: Number((sum / moods.length).toFixed(2))
        }
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  }, [filteredEntries])


  const renderStatList = (data: [string, number][], max: number) => {
    if (data.length === 0) {
      return <p className="no-data">Not enough data to display.</p>
    }

    return (
      <div className="stat-list">
        {data.map(([name, count]) => (
          <div key={name} className="stat-item">

            <div className="stat-label-row">
              <span className="stat-name">{name}</span>

              <span className="stat-count">
                {count} {count === 1 ? "entry" : "entries"}
              </span>
            </div>

            <div className="stat-bar-bg">
              <div
                className="stat-bar-fill"
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>

          </div>
        ))}
      </div>
    )
  }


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
<ListeningStreak loggedIn={loggedIn} entries={entries} />

      <div className="stat-card">
        <h3>Top Artists</h3>

        {!loggedIn ? (
          <p className="no-data">Log in to see top artists.</p>
        ) : topArtists.length === 0 ? (
          <p className="no-data">No artist data yet.</p>
        ) : (
          <ul className="top-artists-list">
            {topArtists.map(([artist, count], index) => (
              <li key={artist} className="artist-row">
                <span className="artist-name">
                  {index + 1}. {artist}
                </span>

                <span className="artist-count">
                  {count} {count === 1 ? "entry" : "entries"}
                </span>
              </li>
            ))}
          </ul>
        )}

      </div>

        <div className="stat-card">
          <h3>Genre Distribution</h3>
          {renderStatList(topGenres, maxGenreCount)}
        </div>

        <div className="stat-card">
          <h3>Mood Over Time</h3>

          {!loggedIn ? (
            <p className="no-data">Log in to see mood analytics.</p>
          ) : moodOverTime.length === 0 ? (
            <p className="no-data">No mood data yet.</p>
          ) : (
            <MoodChart data={moodOverTime} />
          )}

        </div>

        <div className="stat-card">
          <h3>Average Rating</h3>

          <div className="avg-rating-display">
            {avgRating > 0 ? (
              <>
                <span className="avg-rating-number">
                  {avgRating.toFixed(1)}
                </span>

                <span className="avg-rating-label">
                  out of 10
                </span>
              </>
            ) : (
              <p className="no-data">
                No ratings recorded yet.
              </p>
            )}
          </div>

        </div>

      </div>
    </>
  )
}
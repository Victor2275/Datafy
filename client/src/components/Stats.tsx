import { useState, useMemo } from "react"
import "./Stats.css"
import ListeningStreak from "./ListeningStreak"
import type { HistoryEntry } from "./ListeningHistory"

interface StatsProps {
  loggedIn: boolean
  userId: string | null
  entries?: HistoryEntry[]
}

export default function Stats({ loggedIn, userId, entries = [] }: StatsProps) {
  const [timeRange, setTimeRange] = useState("7")

  // 1. Filter entries based on the selected time range
  const filteredEntries = useMemo(() => {
    if (timeRange === "all") return entries;
    const days = parseInt(timeRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return entries.filter(entry => {
      const entryDate = new Date(entry.dateListened);
      return entryDate >= cutoffDate;
    });
  }, [entries, timeRange]);

  // 2. Helper function to calculate frequency maps
  const getTopItems = (field: keyof HistoryEntry, limit = 5) => {
    const counts: Record<string, number> = {};
    let maxCount = 0;

    filteredEntries.forEach(entry => {
      const val = entry[field];
      if (typeof val === 'string' && val.trim() && val !== '-') {
        // If it's an artist string with multiple artists, split them
        if (field === 'artist') {
          val.split(',').forEach(a => {
            const cleanArtist = a.trim();
            counts[cleanArtist] = (counts[cleanArtist] || 0) + 1;
            if (counts[cleanArtist] > maxCount) maxCount = counts[cleanArtist];
          });
        } else {
          counts[val] = (counts[val] || 0) + 1;
          if (counts[val] > maxCount) maxCount = counts[val];
        }
      }
    });

    const sortedItems = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    return { items: sortedItems, maxCount };
  };

  // 3. Compute stats
  const { items: topArtists, maxCount: maxArtistCount } = useMemo(() => getTopItems('artist', 5), [filteredEntries]);
  const { items: topGenres, maxCount: maxGenreCount } = useMemo(() => getTopItems('genre', 5), [filteredEntries]);
  const { items: topMoods, maxCount: maxMoodCount } = useMemo(() => getTopItems('mood', 5), [filteredEntries]);
  
  const avgRating = useMemo(() => {
    const rated = filteredEntries.filter(e => e.rating > 0);
    if (rated.length === 0) return 0;
    const sum = rated.reduce((acc, curr) => acc + curr.rating, 0);
    return sum / rated.length;
  }, [filteredEntries]);

  // 4. Render helper for progress bars
  const renderStatList = (data: [string, number][], max: number) => {
    if (data.length === 0) return <p className="no-data">Not enough data to display.</p>;
    
    return (
      <div className="stat-list">
        {data.map(([name, count]) => (
          <div key={name} className="stat-item">
            <div className="stat-label-row">
              <span className="stat-name">
                {name}
              </span>
              <span className="stat-count">{count} {count === 1 ? 'play' : 'plays'}</span>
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
    );
  };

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
          {renderStatList(topArtists, maxArtistCount)}
        </div>

        <div className="stat-card">
          <h3>Genre Distribution</h3>
          {renderStatList(topGenres, maxGenreCount)}
        </div>

        <div className="stat-card">
          <h3>Mood Distribution</h3>
          {renderStatList(topMoods, maxMoodCount)}
        </div>

        <div className="stat-card">
          <h3>Average Rating</h3>
          <div className="avg-rating-display">
            {avgRating > 0 ? (
              <>
                <span className="avg-rating-number">{avgRating.toFixed(1)}</span>
                <span className="avg-rating-label">out of 10</span>
              </>
            ) : (
              <p className="no-data">No ratings recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

import { useState, useCallback, useEffect } from "react"
import "./Search.css"
import type { HistoryEntry } from "./ListeningHistory"
import { Search as SearchIcon } from "lucide-react"

interface SearchProps {
  loggedIn: boolean
  userId: string | null
}

interface SearchFilters {
  search: string
  mood: string
  genre: string
  minRating: string
  maxRating: string
  startDate: string
  endDate: string
}

const emptyFilters: SearchFilters = {
  search: "",
  mood: "",
  genre: "",
  minRating: "",
  maxRating: "",
  startDate: "",
  endDate: "",
}

const moods = ["happy", "energetic", "focused", "calm", "nostalgic", "sad"]

export default function Search({ loggedIn, userId }: SearchProps) {
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters)
  const [results, setResults] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [genres, setGenres] = useState<string[]>([])

  useEffect(() => {
    if (!userId) return
    fetch(`/api/listening-entries?userId=${userId}`)
      .then(res => res.ok ? res.json() : [])
      .then((data: any[]) => {
        const unique = [...new Set(
          data.map(e => e.genre).filter((g): g is string => !!g && g !== "-")
        )].sort((a, b) => a.localeCompare(b))
        setGenres(unique)
      })
      .catch(() => {})
  }, [userId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSearch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setSearched(true)

    const params = new URLSearchParams({ userId })
    if (filters.search) params.set("search", filters.search)
    if (filters.mood) params.set("mood", filters.mood)
    if (filters.genre) params.set("genre", filters.genre)
    if (filters.minRating) params.set("minRating", filters.minRating)
    if (filters.maxRating) params.set("maxRating", filters.maxRating)
    if (filters.startDate) params.set("startDate", filters.startDate)
    if (filters.endDate) params.set("endDate", filters.endDate)

    try {
      const res = await fetch(`/api/listening-entries?${params}`)
      if (!res.ok) throw new Error("Search failed")
      const data = await res.json()
      const mapped: HistoryEntry[] = data.map((e: any) => ({
        id: e._id,
        songTitle: e.song_title,
        artist: e.artist,
        genre: e.genre || "-",
        dateListened: e.date_listened?.split("T")[0] ?? "",
        timestamp: new Date(e.date_listened).getTime(),
        mood: e.mood || "",
        rating: e.rating ?? 0,
        notes: e.notes || "",
      }))
      setResults(mapped)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [userId, filters])

  const handleClear = () => {
    setFilters(emptyFilters)
    setResults([])
    setSearched(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  if (!loggedIn) {
    return (
      <div className="search-container">
        <p className="search-login-msg">Log in to search your listening history.</p>
      </div>
    )
  }

  return (
    <div className="search-container">
      <div className="search-bar-row" onKeyDown={handleKeyDown}>
        <div className="search-input-wrap">
          <SearchIcon size={16} className="search-input-icon" />
          <input
            type="text"
            name="search"
            placeholder="Search songs, artists, notes..."
            value={filters.search}
            onChange={handleChange}
            className="search-input"
          />
        </div>
        <button className="search-btn" onClick={handleSearch} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div className="search-filters">
        <select name="mood" value={filters.mood} onChange={handleChange}>
          <option value="">Any mood</option>
          {moods.map(m => (
            <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
          ))}
        </select>

        <select name="genre" value={filters.genre} onChange={handleChange}>
          <option value="">Any genre</option>
          {genres.map(g => (
            <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>
          ))}
        </select>

        <input
          type="number"
          name="minRating"
          placeholder="Min ★"
          min={1}
          max={10}
          value={filters.minRating}
          onChange={handleChange}
        />
        <input
          type="number"
          name="maxRating"
          placeholder="Max ★"
          min={1}
          max={10}
          value={filters.maxRating}
          onChange={handleChange}
        />

        <input type="date" name="startDate" value={filters.startDate} onChange={handleChange} />
        <input type="date" name="endDate" value={filters.endDate} onChange={handleChange} />

        <button className="clear-btn" onClick={handleClear}>Clear</button>
      </div>

      <div className="search-results">
        {loading && <p className="search-status">Searching...</p>}

        {!loading && searched && results.length === 0 && (
          <p className="search-status">No results found.</p>
        )}

        {!loading && !searched && (
          <p className="search-status">Search your saved listening history above.</p>
        )}

        {results.map(entry => (
          <div key={entry.id} className="search-result-card">
            <div className="result-header">
              <span className="result-title">{entry.songTitle}</span>
              <span className="result-date">{entry.dateListened}</span>
            </div>
            <div className="result-details">
              <span className="result-artist">{entry.artist}</span>
              <span className="result-genre">{entry.genre}</span>
            </div>
            {(entry.rating > 0 || entry.mood) && (
              <div className="result-badges">
                {entry.rating > 0 && <span className="badge rating">★ {entry.rating}/10</span>}
                {entry.mood && <span className="badge mood">{entry.mood}</span>}
              </div>
            )}
            {entry.notes?.trim() && (
              <p className="result-notes">{entry.notes}</p>
            )}
          </div>
        ))}

        {!loading && searched && results.length > 0 && (
          <p className="search-count">{results.length} result{results.length !== 1 ? "s" : ""} found</p>
        )}
      </div>
    </div>
  )
}


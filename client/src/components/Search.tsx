import React, { useState } from 'react';
import type { HistoryEntry } from './ListeningHistory';
import './ListeningHistory.css';

interface SearchProps {
  loggedIn: boolean;
  userId: string | null;
}

export default function Search({ loggedIn, userId }: SearchProps) {
  // PART 1: STATE - stores the filter values and results
  const [mood, setMood] = useState('');
  const [genre, setGenre] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxRating, setMaxRating] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [results, setResults] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  // PART 2: FUNCTION - sends filters to backend and gets results
  async function handleSearch() {
    if (!userId) return;

    setLoading(true);
    setError(null);
    setSearched(true);

    // Build the URL with filters
    // This creates something like:
    // /api/listening-entries?userId=123&mood=happy&genre=pop
    const params = new URLSearchParams({ userId });
    if (mood) params.append('mood', mood);
    if (genre) params.append('genre', genre);
    if (minRating) params.append('minRating', minRating);
    if (maxRating) params.append('maxRating', maxRating);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    try {
      // Call YOUR backend getEntries function
      const res = await fetch(`/api/listening-entries?${params.toString()}`);
      if (!res.ok) throw new Error('Search failed');

      const data = await res.json();

      // Map the MongoDB data to our frontend format
      const entries: HistoryEntry[] = data.map((e: any) => ({
        id: e._id,
        songTitle: e.song_title,
        artist: e.artist,
        genre: e.genre || '',
        dateListened: e.date_listened?.split('T')[0] ?? '',
        timestamp: new Date(e.date_listened).getTime(),
        mood: e.mood || '',
        rating: e.rating ?? 0,
        notes: e.notes || '',
      }));

      setResults(entries);
    } catch (err: any) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Clear all filters and results
  function handleClear() {
    setMood('');
    setGenre('');
    setMinRating('');
    setMaxRating('');
    setStartDate('');
    setEndDate('');
    setResults([]);
    setSearched(false);
    setError(null);
  }

  // PART 3: DISPLAY - shows filter inputs and results
  if (!loggedIn) {
    return (
      <div className="listening-history">
        <p>Please log in to search your listening history.</p>
      </div>
    );
  }

  return (
    <div className="listening-history">

      {/* FILTER INPUTS */}
      <div className="search-filters">

        <div className="form-row">
          <div className="form-group">
            <label>Mood</label>
            <select value={mood} onChange={e => setMood(e.target.value)}>
              <option value="">Any mood</option>
              <option value="happy">Happy</option>
              <option value="sad">Sad</option>
              <option value="energetic">Energetic</option>
              <option value="calm">Calm</option>
              <option value="focused">Focused</option>
              <option value="nostalgic">Nostalgic</option>
            </select>
          </div>

          <div className="form-group">
            <label>Genre</label>
            <input
              type="text"
              placeholder="e.g. pop, rock"
              value={genre}
              onChange={e => setGenre(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Min Rating</label>
            <input
              type="number"
              min="0"
              max="10"
              placeholder="0"
              value={minRating}
              onChange={e => setMinRating(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Max Rating</label>
            <input
              type="number"
              min="0"
              max="10"
              placeholder="10"
              value={maxRating}
              onChange={e => setMaxRating(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <button className="submit-btn" onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button className="refresh-btn" onClick={handleClear}>
            Clear
          </button>
        </div>

      </div>

      {/* RESULTS */}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {searched && !loading && (
        <div>
          <h3>{results.length} result{results.length !== 1 ? 's' : ''} found</h3>

          {results.length === 0 ? (
            <p>No entries match your search.</p>
          ) : (
            <div className="history-list">
              {results.map(entry => (
                <div key={entry.id} className="history-item">
                  <div className="history-item-header">
                    <span className="song-title">{entry.songTitle}</span>
                    <span className="date-listened">{entry.dateListened}</span>
                  </div>
                  <div className="history-item-details">
                    <span className="artist">{entry.artist}</span>
                    <span className="genre">{entry.genre}</span>
                  </div>
                  {entry.rating > 0 && (
                    <div className="saved-badges">
                      <span className="badge rating">★ {entry.rating}/10</span>
                      {entry.mood && <span className="badge mood">{entry.mood}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
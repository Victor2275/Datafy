import { useState, useEffect } from 'react';
import './ListeningHistory.css';

export interface HistoryEntry {
  id: string;
  songTitle: string;
  artist: string;
  genre: string;
  dateListened: string;
  mood: string;
  rating: number;
  notes: string;
}

interface Props {
  loggedIn: boolean;
  entries: HistoryEntry[];
  setEntries: React.Dispatch<React.SetStateAction<HistoryEntry[]>>;
  onSelectEntry?: (entry: HistoryEntry) => void;
  selectedEntry?: HistoryEntry | null;
}

export default function ListeningHistory({   loggedIn, entries, setEntries, onSelectEntry, selectedEntry }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMood, setFilterMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loggedIn) return;

    async function getEntries() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/auth/recent");
        if (res.status === 401) {
          setError("Not logged in.");
          return;
        }
        if (!res.ok) {
          setError("Failed to load listening history.");
          return;
        }
        const data = await res.json();
        const mapped = data.items.map((item: any) => ({
          id: item.track.id + item.played_at,
          songTitle: item.track.name,
          artist: item.track.artists.map((a: any) => a.name).join(", "),
          genre: item.genre ?? "-",
          dateListened: new Date(item.played_at).toLocaleDateString("en-CA"),
          mood: "",
          rating: 0,
          notes: ""
        }));
        setEntries(mapped);
      } catch (err) {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
    }

    getEntries();
  }, [loggedIn, setEntries]);

  const filteredEntries = entries.filter(entry => {
    const matchesSearch =
      entry.songTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.artist.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMood = filterMood === '' || entry.mood === filterMood;
    return matchesSearch && matchesMood;
  });

  return (
    <div className="listening-history">
      <h2>Listening History</h2>

      {!loggedIn ? (
        <div className="no-entries">
          <p>Connect your Spotify account to see your listening history.</p>
        </div>
      ) : (
        <>
          <div className="filters">
            <input
              type="text"
              placeholder="Search songs or artists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />

            <select
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              className="mood-filter"
            >
              <option value="">All moods</option>
              <option value="happy">Happy</option>
              <option value="sad">Sad</option>
              <option value="energetic">Energetic</option>
              <option value="calm">Calm</option>
              <option value="focused">Focused</option>
              <option value="nostalgic">Nostalgic</option>
            </select>
          </div>

          <div className="entries-list">
            {loading ? (
              <div className="no-entries"><p>Loading...</p></div>
            ) : error ? (
              <div className="no-entries"><p>{error}</p></div>
            ) : filteredEntries.length === 0 ? (
              <div className="no-entries">
                <p>No entries found. Start adding your listening history!</p>
              </div>
            ) : (
              filteredEntries.map(entry => (
                <div
                  key={entry.id}
                  className={`entry-card ${
                    selectedEntry?.id === entry.id ? "selected" : ""
                  }`}
                  onClick={() => onSelectEntry?.(entry)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="entry-header">
                    <div className="song-info">
                      <h3>{entry.songTitle}</h3>
                      <p className="artist">{entry.artist}</p>
                    </div>
                    {entry.rating > 0 && (
                      <div className="rating">
                        <span className="rating-value">{entry.rating}</span>
                        <span className="rating-max">/10</span>
                      </div>
                    )}
                  </div>

                  <div className="entry-details">
                    <span className="detail-badge">{entry.genre}</span>
                    {entry.mood && <span className="detail-badge mood-badge">{entry.mood}</span>}
                    <span className="date">{new Date(entry.dateListened).toLocaleDateString()}</span>
                  </div>

                  {entry.notes && (
                    <p className="notes">{entry.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
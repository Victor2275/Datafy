import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import './ListeningHistory.css';

export interface HistoryEntry {
  id: string;
  songTitle: string;
  artist: string;
  genre: string;
  dateListened: string;
  timestamp: number;
  mood: string;
  rating: number;
  notes: string;
}

interface Props {
  loggedIn: boolean;
  entries: HistoryEntry[];
  onSelectEntry?: (entry: HistoryEntry) => void;
  selectedEntry?: HistoryEntry | null;
  loading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
}

export default function ListeningHistory({ loggedIn, entries, onSelectEntry, selectedEntry, loading, error, onRefresh }: Props) {
  // NEW: State to track the active filter
  const [filter, setFilter] = useState<'all' | 'rated'>('all');
  
  if (!loggedIn) {
    return (
      <div className="listening-history">
        <h2>Listening History</h2>
        <div className="no-entries" style={{ flexDirection: 'column', gap: '0.5rem' }}>
          <p>Please log in to view your listening history.</p>
          {error && (
            <p className="error-text" style={{ textAlign: 'center', marginTop: '0.5rem', maxWidth: '80%' }}>
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  // NEW: Filter the entries based on the selected pill
  const filteredEntries = filter === 'rated' 
    ? entries.filter(e => e.rating > 0) 
    : entries;

  return (
    <div className="listening-history">
      <div className="history-header-row">
        <h2>Listening History</h2>
        
        {loggedIn && (
          <div className="history-actions">
            {/* NEW: Filter Pills */}
            <div className="filter-group">
              <button 
                className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-pill ${filter === 'rated' ? 'active' : ''}`}
                onClick={() => setFilter('rated')}
              >
                Rated
              </button>
            </div>

            {onRefresh && (
              <button 
                className="refresh-btn" 
                onClick={onRefresh} 
                disabled={loading}
                title="Fetch latest Spotify tracks"
              >
                <RefreshCw size={16} className={loading ? "spinning" : ""} />
                {/* Removed the word "Refresh" to save space next to the pills */}
              </button>
            )}
          </div>
        )}
      </div>

      {loading && entries.length === 0 ? (
        <div className="no-entries">
          <p>Loading history...</p>
        </div>
      ) : error ? (
        <div className="no-entries">
          <p className="error-text">{error}</p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="no-entries">
          {filter === 'rated' ? (
            <p>You haven't rated any songs yet.</p>
          ) : (
            <p>No listening history found.</p>
          )}
        </div>
      ) : (
        <div className="history-list">
          {/* MAP OVER filteredEntries INSTEAD OF entries */}
          {filteredEntries.map((entry) => (
            <div 
              key={entry.id} 
              className={`history-item ${selectedEntry?.id === entry.id ? 'selected' : ''}`}
              onClick={() => onSelectEntry && onSelectEntry(entry)}
            >
              <div className="history-item-header">
                <span className="song-title">{entry.songTitle}</span>
                <span className="date-listened">{entry.dateListened}</span>
              </div>
              <div className="history-item-details">
                <span className="artist">{entry.artist}</span>
                <span className="genre">{entry.genre}</span>
              </div>
              {(entry.rating > 0 || entry.mood) && (
                <div className="saved-badges">
                  {entry.rating > 0 && <span className="badge rating">★ {entry.rating}/10</span>}
                  {entry.mood && <span className="badge mood">{entry.mood}</span>}
                </div>
              )}

              {entry.notes?.trim() && (
                <p className="entry-notes">{entry.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

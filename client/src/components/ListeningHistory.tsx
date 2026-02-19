import { useState, useEffect } from 'react';
import './ListeningHistory.css';

interface HistoryEntry {
  id: string;
  songTitle: string;
  artist: string;
  genre: string;
  dateListened: string;
  mood: string;
  rating: number;
  notes: string;
}

export default function ListeningHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMood, setFilterMood] = useState('');

  useEffect(() => {
    async function getEntries() {
      const res = await fetch("/auth/recent");
      if (res.status === 401) return;
      const data = await res.json();
      const mapped = data.items.map((item: any) => ({
        id: item.track.id + item.played_at,
        songTitle: item.track.name,
        artist: item.track.artists.map((a:any) => a.name).join(", "),
        genre: "—",
        dateListened: item.played_at,
        mood: "",
        rating: 0,
        notes: ""
      }));
      setEntries(mapped);
    }
    getEntries();
  }, []);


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
        {filteredEntries.length === 0 ? (
          <div className="no-entries">
            <p>No entries found. Start adding your listening history!</p>
          </div>
        ) : (
          filteredEntries.map(entry => (
            <div key={entry.id} className="entry-card">
              <div className="entry-header">
                <div className="song-info">
                  <h3>{entry.songTitle}</h3>
                  <p className="artist">{entry.artist}</p>
                </div>
                <div className="rating">
                  <span className="rating-value">{entry.rating}</span>
                  <span className="rating-max">/10</span>
                </div>
              </div>
              
              <div className="entry-details">
                <span className="detail-badge">{entry.genre}</span>
                <span className="detail-badge mood-badge">{entry.mood}</span>
                <span className="date">{new Date(entry.dateListened).toLocaleDateString()}</span>
              </div>
              
              {entry.notes && (
                <p className="notes">{entry.notes}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
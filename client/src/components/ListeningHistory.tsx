import { useState } from 'react';
import './ListeningHistory.css';

interface HistoryEntry {
  id: number;
  songTitle: string;
  artist: string;
  genre: string;
  dateListened: string;
  mood: string;
  rating: number;
  notes: string;
}

export default function ListeningHistory() {
  // TODO: Get actual data from backend. Mock data for now 
  const [entries] = useState<HistoryEntry[]>([
    {
      id: 1,
      songTitle: 'Mighthy Bruins',
      artist: 'UCLA',
      genre: 'Game song',
      dateListened: '2026-02-06',
      mood: 'energetic',
      rating: 10,
      notes: 'Perfect for morning runs'
    },
    {
      id: 2,
      songTitle: 'Someone Like You',
      artist: 'Adele',
      genre: 'Pop',
      dateListened: '2026-02-05',
      mood: 'nostalgic',
      rating: 8,
      notes: 'Cries in React'
    },
    {
      id: 3,
      songTitle: 'Levitating',
      artist: 'Dua Lipa',
      genre: 'Disco-Pop',
      dateListened: '2026-02-04',
      mood: 'happy',
      rating: 8,
      notes: 'Wow'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterMood, setFilterMood] = useState('');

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
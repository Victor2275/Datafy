import { useState } from 'react';
import './AddEntry.css';
import type { HistoryEntry } from './ListeningHistory';

interface AddEntryProps {
  selectedEntry: HistoryEntry | null;
  onUpdateEntry: (entry: HistoryEntry) => void;
}

const emptyEntry: HistoryEntry = {
  id: '',
  songTitle: '',
  artist: '',
  genre: '',
  dateListened: new Date().toISOString().split('T')[0],
  mood: '',
  rating: 0,
  notes: ''
};

export default function AddEntry({ selectedEntry, onUpdateEntry }: AddEntryProps) {
  const [entry, setEntry] = useState(
  selectedEntry ?? emptyEntry
);

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  if (selectedEntry) {
    onUpdateEntry(entry);
  }

  console.log('Entry submitted:', entry);
};

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEntry(prev => ({
      ...prev,
      [name]: name === 'rating' ? Number(value) : value
    }));
  };

  return (
    <div className="add-entry">
      <h2>{selectedEntry ? "Edit Listening Entry" : "Add Listening Entry"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="songTitle">Song Title *</label>
            <input
              type="text"
              id="songTitle"
              name="songTitle"
              value={entry.songTitle}
              readOnly
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="artist">Artist *</label>
            <input
              type="text"
              id="artist"
              name="artist"
              value={entry.artist}
              readOnly
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="genre">Genre</label>
            <input
              type="text"
              id="genre"
              name="genre"
              value={entry.genre}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="dateListened">Date Listened</label>
            <input
              type="date"
              id="dateListened"
              name="dateListened"
              value={entry.dateListened}
              readOnly
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mood">Mood</label>
            <select
              id="mood"
              name="mood"
              value={entry.mood}
              onChange={handleChange}
            >
              <option value="">Select mood</option>
              <option value="happy">Happy</option>
              <option value="sad">Sad</option>
              <option value="energetic">Energetic</option>
              <option value="calm">Calm</option>
              <option value="focused">Focused</option>
              <option value="nostalgic">Nostalgic</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="rating">Rating (1-10)</label>
            <input
              type="number"
              id="rating"
              name="rating"
              min="0"
              max="10"
              value={entry.rating || ''}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={entry.notes}
            onChange={handleChange}
            rows={3}
            placeholder="Add any thoughts about this song..."
          />
        </div>

        <button type="submit" className="submit-btn">
          {selectedEntry ? "Update Entry" : "Add Entry"}
        </button>
      </form>
    </div>
  );
}
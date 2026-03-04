import { useState } from 'react';
import './AddEntry.css';
import type { HistoryEntry } from './ListeningHistory';

interface AddEntryProps {
  selectedEntry: HistoryEntry | null;
  onUpdateEntry: (entry: HistoryEntry) => void;
  userId: string | null;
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

// MongoDB _id is a 24-character hex string
function isMongoId(id: string) {
  return /^[a-f0-9]{24}$/i.test(id);
}

export default function AddEntry({ selectedEntry, onUpdateEntry, userId }: AddEntryProps) {
  const [entry, setEntry] = useState(selectedEntry ?? emptyEntry);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setSaveError('You must be logged in to save entries.');
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    const body = {
      userId,
      song_title: entry.songTitle,
      artist: entry.artist,
      genre: entry.genre,
      date_listened: entry.dateListened,
      mood: entry.mood,
      rating: entry.rating,
      notes: entry.notes,
    };

    try {
      let res;
      if (isMongoId(entry.id)) {
        // Already saved in MongoDB — update it
        res = await fetch(`/api/listening-entries/${entry.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      } else {
        // New entry from Spotify — create it
        res = await fetch('/api/listening-entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save entry');
      }

      const data = await res.json();

      // Use the returned MongoDB _id so future edits also go to PUT
      const savedEntry: HistoryEntry = {
        ...entry,
        id: data.entry._id ?? entry.id,
      };

      setSaveSuccess(true);
      onUpdateEntry(savedEntry);
    } catch (err: any) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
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
            <input type="text" id="songTitle" name="songTitle" value={entry.songTitle} readOnly />
          </div>
          <div className="form-group">
            <label htmlFor="artist">Artist *</label>
            <input type="text" id="artist" name="artist" value={entry.artist} readOnly />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="genre">Genre</label>
            <input type="text" id="genre" name="genre" value={entry.genre} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="dateListened">Date Listened</label>
            <input type="date" id="dateListened" name="dateListened" value={entry.dateListened} readOnly />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mood">Mood</label>
            <select id="mood" name="mood" value={entry.mood} onChange={handleChange}>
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

        {saveError && <p style={{ color: 'red', marginBottom: '0.5rem' }}>{saveError}</p>}
        {saveSuccess && <p style={{ color: 'lightgreen', marginBottom: '0.5rem' }}>Entry saved!</p>}

        <button type="submit" className="submit-btn" disabled={saving}>
          {saving ? 'Saving...' : isMongoId(entry.id) ? 'Update Entry' : 'Save Entry'}
        </button>
      </form>
    </div>
  );
}
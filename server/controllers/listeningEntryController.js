// Jokebed - listeningEntryController.js
import ListeningEntry from "../models/ListeningEntry.js";

// POST - saves a new listening entry
export async function createEntry(req, res) {
  try {
    const { song_title, artist, genre, date_listened, mood, rating, notes, userId } = req.body;
    const entry = new ListeningEntry({ userId, song_title, artist, genre, date_listened, mood, rating, notes });
    await entry.save();
    res.status(201).json({ message: "Entry saved successfully", entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT - updates an existing entry by _id
export async function updateEntry(req, res) {
  try {
    const { id } = req.params;
    const { genre, mood, rating, notes } = req.body;

    const updated = await ListeningEntry.findByIdAndUpdate(
      id,
      { genre, mood, rating, notes },
      { new: true }  // return the updated document
    );

    if (!updated) {
      return res.status(404).json({ error: "Entry not found" });
    }

    res.status(200).json({ message: "Entry updated successfully", entry: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET - retrieves entries with optional filters
export async function getEntries(req, res) {
  try {
    const { userId, mood, genre, minRating, maxRating, startDate, endDate, search } = req.query;
    const filter = { userId };
    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { song_title: regex },
        { artist: regex },
        { notes: regex },
        { genre: regex },
      ];
    }
    if (mood) filter.mood = mood;
    if (genre) filter.genre = genre;
    if (minRating || maxRating) {
      filter.rating = {};
      if (minRating) filter.rating.$gte = Number(minRating);
      if (maxRating) filter.rating.$lte = Number(maxRating);
    }
    if (startDate || endDate) {
      filter.date_listened = {};
      if (startDate) filter.date_listened.$gte = new Date(startDate);
      if (endDate) filter.date_listened.$lte = new Date(endDate);
    }
    const entries = await ListeningEntry.find(filter);
    res.status(200).json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET - analytics for a user
export async function getAnalytics(req, res) {
  try {
    const { userId } = req.query;
    const entries = await ListeningEntry.find({ userId });

    const artistCount = {};
    const genreCount = {};
    entries.forEach(entry => {
      if (entry.artist) artistCount[entry.artist] = (artistCount[entry.artist] || 0) + 1;
      if (entry.genre) genreCount[entry.genre] = (genreCount[entry.genre] || 0) + 1;
    });

    const topArtists = Object.entries(artistCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([artist, count]) => ({ artist, count }));
    const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([genre, count]) => ({ genre, count }));
    const avgRating = entries.length > 0 ? entries.reduce((sum, e) => sum + (e.rating || 0), 0) / entries.length : 0;

    res.status(200).json({ totalEntries: entries.length, topArtists, topGenres, avgRating: avgRating.toFixed(2) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
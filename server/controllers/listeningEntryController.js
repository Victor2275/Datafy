// Jokebed - listeningEntryController.js
// This file handles saving and retrieving listening entries from MongoDB

import ListeningEntry from "../models/ListeningEntry.js";

// POST - saves a new listening entry to the database
export async function createEntry(req, res) {
  try {
    // Pull all the fields out of what the user sent
    const { song_title, artist, genre, date_listened, mood, rating, notes, userId } = req.body;

    // Create a new entry using our ListeningEntry model
    const entry = new ListeningEntry({
      userId,
      song_title,
      artist,
      genre,
      date_listened,
      mood,
      rating,
      notes,
    });

    // Save the entry to MongoDB
    await entry.save();

    // Send back a success message with the saved entry
    res.status(201).json({ message: "Entry saved successfully", entry });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET - retrieves listening entries with optional search filters
export async function getEntries(req, res) {
  try {
    // Get userId and any search filters from the request
    const { userId, mood, genre, minRating, maxRating, startDate, endDate } = req.query;

    // Start with filtering by user
    const filter = { userId };

    // If mood is provided, filter by mood
    if (mood) {
      filter.mood = mood;
    }

    // If genre is provided, filter by genre
    if (genre) {
      filter.genre = genre;
    }

    // If rating range is provided, filter by rating
    if (minRating || maxRating) {
      filter.rating = {};
      if (minRating) filter.rating.$gte = Number(minRating);
      if (maxRating) filter.rating.$lte = Number(maxRating);
    }

    // If date range is provided, filter by date
    if (startDate || endDate) {
      filter.date_listened = {};
      if (startDate) filter.date_listened.$gte = new Date(startDate);
      if (endDate) filter.date_listened.$lte = new Date(endDate);
    }

    // Find entries matching all the filters
    const entries = await ListeningEntry.find(filter);

    // Send them back
    res.status(200).json(entries);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
// GET - retrieves analytics for a specific user
export async function getAnalytics(req, res) {
  try {
    const { userId } = req.query;

    // Get all entries for this user
    const entries = await ListeningEntry.find({ userId });

    // Count how many times each artist appears
    const artistCount = {};
    entries.forEach(entry => {
      if (entry.artist) {
        artistCount[entry.artist] = (artistCount[entry.artist] || 0) + 1;
      }
    });

    // Count how many times each genre appears
    const genreCount = {};
    entries.forEach(entry => {
      if (entry.genre) {
        genreCount[entry.genre] = (genreCount[entry.genre] || 0) + 1;
      }
    });

    // Sort artists by most listened
    const topArtists = Object.entries(artistCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([artist, count]) => ({ artist, count }));

    // Sort genres by most listened
    const topGenres = Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    // Calculate average rating
    const avgRating = entries.length > 0
      ? entries.reduce((sum, e) => sum + (e.rating || 0), 0) / entries.length
      : 0;

    // Send back the analytics
    res.status(200).json({
      totalEntries: entries.length,
      topArtists,
      topGenres,
      avgRating: avgRating.toFixed(2),
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
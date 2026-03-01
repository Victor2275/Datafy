// Jokebed - listeningEntryController.js
// This file handles saving and retrieving listening entries from MongoDB

import ListeningEntry from "../models/ListeningEntry.js";

// POST - saves a new listening entry to the database
export async function createEntry(req, res) {
  try {
    // Pull all the fields out of what the user sent
    const { song_title, artist, genre, date_listened, mood, rating, notes } = req.body;

    // Create a new entry using our ListeningEntry model
    const entry = new ListeningEntry({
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

// GET - retrieves all listening entries from the database
export async function getEntries(req, res) {
  try {
    // Find all entries in the database
    const entries = await ListeningEntry.find();

    // Send them back
    res.status(200).json(entries);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
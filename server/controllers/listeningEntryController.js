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

// GET - retrieves all listening entries for a specific user
export async function getEntries(req, res) {
  try {
    // Get the userId from the request query
    const { userId } = req.query;

    // Find only entries that belong to this user
    const entries = await ListeningEntry.find({ userId });

    // Send them back
    res.status(200).json(entries);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
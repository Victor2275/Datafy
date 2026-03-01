// Jokebed - listeningEntryRoute.js
// This file defines the API endpoints for listening entries

import express from "express";
import { createEntry, getEntries } from "../controllers/listeningEntryController.js";

const router = express.Router();

// POST /api/listening-entries - saves a new entry
router.post("/", createEntry);

// GET /api/listening-entries - retrieves all entries
router.get("/", getEntries);

export default router;
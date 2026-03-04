// Jokebed - listeningEntryRoute.js
// This file defines the API endpoints for listening entries

import express from "express";
import { createEntry, getEntries, getAnalytics } from "../controllers/listeningEntryController.js";

const router = express.Router();

// POST /api/listening-entries - saves a new entry
router.post("/", createEntry);

// GET /api/listening-entries - retrieves all entries with optional search filters
router.get("/", getEntries);

// GET /api/listening-entries/analytics - retrieves analytics for a user
router.get("/analytics", getAnalytics);

export default router;
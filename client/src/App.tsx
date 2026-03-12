import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar.tsx'
import AddEntry from './components/AddEntry.tsx'
import ListeningHistory from './components/ListeningHistory.tsx'
import type { HistoryEntry } from './components/ListeningHistory'
import './index.css'
import Stats from "./components/Stats"
import Friends from "./components/Friends.tsx"
import Search from "./components/Search.tsx"

type Page = 'listening log' | 'history' | 'stats' | 'search' | 'friends'

const pageToPath: Record<Page, string> = {
  'listening log': '/',
  'history': '/history',
  'stats': '/stats',
  'search': '/search',
  'friends': '/friends',
}

const pathToPage: Record<string, Page> = {
  '/': 'listening log',
  '/history': 'history',
  '/stats': 'stats',
  '/search': 'search',
  '/friends': 'friends',
}

function normalizeGenre(rawGenre: unknown): string {
  if (typeof rawGenre !== "string") return "-"
  const value = rawGenre.trim()
  if (!value || value === "-" || value.toLowerCase() === "unknown") return "-"
  return value
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const activePage: Page = pathToPage[location.pathname] ?? 'listening log'
  const setActivePage = (page: Page) => navigate(pageToPath[page])
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null)
  const [userName, setUserName] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const [loggedIn, setLoggedIn] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get("sessionId");
    
    if (sessionId) {
      localStorage.setItem("sessionId", sessionId);
      // Clean up the URL so the token isn't visible
      window.history.replaceState({}, document.title, window.location.pathname);
      return true;
    }
    return !!localStorage.getItem("sessionId");
  });

  // 2. Helper to attach token to requests
    const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem("sessionId");
    const headers: Record<string, string> = {};
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    return headers;
  };

  useEffect(() => {
    if (!loggedIn) return

    async function fetchUser() {
      try {
        const res = await fetch("/auth/me", { headers: getAuthHeaders() })
        
        if (!res.ok) {
          throw new Error("Spotify authentication failed.")
        }
        
        const data = await res.json()
        setUserName(data.display_name)
        setUserId(data.spotify_id)
        setError(null)
        
      } catch (err) {
        console.error("fetching user failed", err)
        setLoggedIn(false)
        setUserId(null)
        setUserName(null)
        localStorage.removeItem("sessionId")
        
        setError("Spotify connection failed. Please log in again.")
      }
    }
    fetchUser()
  }, [loggedIn])

  useEffect(() => {
    if (!loggedIn || !userId) return

    async function fetchAllEntries() {
      setLoading(true)
      setError(null)
      try {
        const [recentRes, savedRes] = await Promise.all([
          fetch("/auth/recent", { headers: getAuthHeaders() }),
          fetch(`/api/listening-entries?userId=${userId}`, { headers: getAuthHeaders() })
        ])

        let spotifyEntries: HistoryEntry[] = []
        if (recentRes.ok) {
          const recentData = await recentRes.json()
          spotifyEntries = recentData.items.map((item: any) => ({
            id: item.track.id + item.played_at,
            songTitle: item.track.name,
            artist: item.track.artists.map((a: any) => a.name).join(", "),
            genre: normalizeGenre(item.genre),
            dateListened: new Date(item.played_at).toLocaleDateString("en-CA"),
            timestamp: new Date(item.played_at).getTime(),
            mood: "",
            rating: 0,
            notes: ""
          }))
        }

        let savedEntries: HistoryEntry[] = []
        if (savedRes.ok) {
          const savedData = await savedRes.json()
          savedEntries = savedData.map((e: any) => ({
            id: e._id,
            songTitle: e.song_title,
            artist: e.artist,
            genre: normalizeGenre(e.genre),
            dateListened: e.date_listened?.split('T')[0] ?? '',
            timestamp: new Date(e.date_listened).getTime(), 
            mood: e.mood || '',
            rating: e.rating ?? 0,
            notes: e.notes || '',
          }))
        }

        const savedTitles = new Set(savedEntries.map(e => e.songTitle + e.dateListened))
        const newSpotifyEntries = spotifyEntries.filter(
          e => !savedTitles.has(e.songTitle + e.dateListened)
        )
        
        const combinedEntries = [...savedEntries, ...newSpotifyEntries];
        combinedEntries.sort((a, b) => b.timestamp - a.timestamp);
        
        setHistoryEntries(combinedEntries);
      } catch (err) {
        setError("Could not load listening history.")
      } finally {
        setLoading(false)
      }
    }

    fetchAllEntries()
  }, [loggedIn, userId, refreshTrigger])

  function handleUpdateEntry(updated: HistoryEntry) {
    setHistoryEntries(prev => {
      const exactMatch = prev.some(e => e.id === updated.id);
      if (exactMatch) {
        return prev.map(e => e.id === updated.id ? updated : e);
      }
      return prev.map(e =>
        e.songTitle === updated.songTitle && e.dateListened === updated.dateListened
          ? updated
          : e
      );
    });
    setSelectedEntry(null);
  }

  return (
    <div className="app">
      <Navbar activePage={activePage} onNavigate={setActivePage} loggedIn={loggedIn} setLoggedIn={setLoggedIn} userName={userName} />
      
      <main className="main-content">
        {activePage === 'listening log' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Log Entry</h2>
              <p>Add songs from your listening history and record your mood, rating, and notes.</p>
            </div>
            <div className="dashboard-grid">
              {selectedEntry ? (
                <AddEntry
                  key={selectedEntry.id}
                  selectedEntry={selectedEntry}
                  onUpdateEntry={handleUpdateEntry}
                  userId={userId}
                />
              ) : (
                <div className="select-song">
                  <h2>Select a song to get started.</h2>
                  <div className="no-entries">
                    <p>Click on a song from the listening history.</p>
                  </div>
                </div>
              )}
              <ListeningHistory
                loggedIn={loggedIn}
                entries={historyEntries}
                onSelectEntry={setSelectedEntry}
                selectedEntry={selectedEntry}
                loading={loading}
                error={error}
                onRefresh={handleRefresh}
              />
            </div>
          </div>
        )}

        {activePage === 'history' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>History</h2>
              <p>Browse your past listening sessions</p>
            </div>
            <ListeningHistory
              loggedIn={loggedIn}
              entries={historyEntries}
              loading={loading}
              error={error}
              onRefresh={handleRefresh}
            />
          </div>
        )}

        {activePage === 'stats' && (
          <div className="page-section">
             <div className="page-heading">
             <h2>Analytics Dashboards</h2>
             <p>Gain insights and discover trends from your listening habits.</p>
           </div>
          <Stats 
            loggedIn={loggedIn} 
            userId={userId}
            entries={historyEntries}
          />
          </div>
        )}

        {activePage === 'search' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Search</h2>
              <p>Filter and explore your listening data</p>
            </div>
            <Search loggedIn={loggedIn} userId={userId} />

          </div>
        )}

        {activePage === 'friends' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Friends</h2>
              <p>Manage your friend requests and connections.</p>
            </div>
            <Friends userId={userId} />
          </div>
        )}
      </main>
    </div>
  )
}

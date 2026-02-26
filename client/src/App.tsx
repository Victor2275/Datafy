import { useState, useEffect } from 'react'
import Navbar from './components/Navbar.tsx'
import AddEntry from './components/AddEntry.tsx'
import ListeningHistory from './components/ListeningHistory.tsx'
import type { HistoryEntry } from './components/ListeningHistory'
import './index.css'

type Page = 'dashboard' | 'history' | 'search'

export default function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard')
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([]);
  const [loggedIn, setLoggedIn] = useState(() => {
  const params = new URLSearchParams(window.location.search);
  return params.get("loggedIn") === "true";
});

  useEffect(() => {
  if (!loggedIn) return;

  async function fetchUser() {
    try {
      const res = await fetch("/auth/me");
      const data = await res.json();
      setUserName(data.display_name);
      console.log("User name:", data.display_name);
      } catch (err) {
      console.error("fetching user failed", err);
    }
  }

  fetchUser();
}, [loggedIn]);

  function handleUpdateEntry(updated: HistoryEntry) {
  setHistoryEntries(prev =>
    prev.map(entry =>
      entry.id === updated.id ? updated : entry
    )
  );

  setSelectedEntry(updated);
}

  return (
    <div className="app">
      <Navbar activePage={activePage} onNavigate={setActivePage} loggedIn={loggedIn} setLoggedIn={setLoggedIn} userName={userName} />
      
      <main className="main-content">
        {activePage === 'dashboard' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Dashboard</h2>
              <p>Your listening stats at a glance</p>
            </div>
            <div className="dashboard-grid">
              {selectedEntry ? (
              <AddEntry
                key={selectedEntry.id}
                selectedEntry={selectedEntry}
                onUpdateEntry={handleUpdateEntry}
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
                setEntries={setHistoryEntries}
                onSelectEntry={setSelectedEntry}
                selectedEntry={selectedEntry}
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
              setEntries={setHistoryEntries}
            />
            </div>
        )}

        {activePage === 'search' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Search</h2>
              <p>Filter and explore your listening data</p>
            </div>
            <div className="placeholder-panel">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="22" y2="22" />
              </svg>
              <p>Advanced search coming soon</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
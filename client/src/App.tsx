import { useState } from 'react'
import Navbar from './components/Navbar.tsx'
import AddEntry from './components/AddEntry.tsx'
import ListeningHistory from './components/ListeningHistory.tsx'
import './index.css'

type Page = 'dashboard' | 'log' | 'history' | 'search'

export default function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard')
  const [loggedIn, setLoggedIn] = useState(false)

  return (
    <div className="app">
      <Navbar activePage={activePage} onNavigate={setActivePage} loggedIn={loggedIn} setLoggedIn={setLoggedIn} />
      
      <main className="main-content">
        {activePage === 'dashboard' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Dashboard</h2>
              <p>Your listening stats at a glance</p>
            </div>
            <div className="dashboard-grid">
              <AddEntry />
              <ListeningHistory loggedIn={loggedIn} />
            </div>
          </div>
        )}

        {activePage === 'log' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>Log Entry</h2>
              <p>Record what you've been listening to</p>
            </div>
            <AddEntry />
          </div>
        )}

        {activePage === 'history' && (
          <div className="page-section">
            <div className="page-heading">
              <h2>History</h2>
              <p>Browse your past listening sessions</p>
            </div>
            <ListeningHistory loggedIn={loggedIn} />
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
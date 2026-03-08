import { useState, type JSX } from 'react'
import { LayoutDashboard, History, Search, LogOut, BarChart3, Users } from 'lucide-react'
import { SiSpotify } from 'react-icons/si'
import Login from './Login'
import './Navbar.css'

type Page = 'listening log' | 'history' | 'stats' | 'search' | 'friends'

interface NavbarProps {
  activePage: Page
  onNavigate: (page: Page) => void
  loggedIn: boolean
  setLoggedIn: (v: boolean) => void
  userName: string | null;
}

const navItems: { id: Page; label: string; icon: JSX.Element }[] = [
  { id: 'listening log', label: 'Listening Log', icon: <LayoutDashboard size={16} strokeWidth={1.75} /> },
  { id: 'history',       label: 'History',       icon: <History         size={16} strokeWidth={1.75} /> },
  { id: 'stats',         label: 'Stats',         icon: <BarChart3       size={16} strokeWidth={1.75} /> },
  { id: 'search',        label: 'Search',        icon: <Search          size={16} strokeWidth={1.75} /> },
  { id: 'friends',       label: 'Friends',       icon: <Users           size={16} strokeWidth={1.75} /> },
]

export default function Navbar({ activePage, onNavigate, loggedIn, setLoggedIn, userName }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    localStorage.removeItem("loggedIn");
    setLoggedIn(false);
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <div className="navbar-logo">
          <span className="logo-text">datafy</span>
          <span className="logo-dot" />
        </div>

        {/* Desktop Nav Links */}
        <ul className="navbar-links">
          {navItems.map(item => (
            <li key={item.id}>
              <button
                className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {activePage === item.id && <span className="nav-indicator" />}
              </button>
            </li>
          ))}
        </ul>

        <div className="navbar-right">
          {loggedIn && userName && (
            <span className="welcome-text">
              Welcome, {userName}
            </span>
          )}

          <Login loggedIn={loggedIn} setLoggedIn={setLoggedIn} />

          {loggedIn && (
            <button className="spotify-badge">
              <SiSpotify size={14} />
              <span>Connected</span>
            </button>
          )}

          {loggedIn && (
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile dropdown */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`mobile-nav-link ${activePage === item.id ? 'active' : ''}`}
            onClick={() => { onNavigate(item.id); setMenuOpen(false) }}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="mobile-menu-footer">
          {loggedIn ? (
            <>
              {userName && (
                <span className="mobile-welcome">Welcome, {userName}</span>
              )}
              <button className="mobile-nav-link" onClick={() => { handleLogout(); setMenuOpen(false) }}>
                <LogOut size={16} strokeWidth={1.75} />
                Logout
              </button>
            </>
          ) : (
            <div className="mobile-login">
              <Login loggedIn={loggedIn} setLoggedIn={setLoggedIn} />
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
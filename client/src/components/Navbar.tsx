import { useState, type JSX } from 'react'
import { LayoutDashboard, PlusCircle, History, Search } from 'lucide-react'
import { SiSpotify } from 'react-icons/si'
import './Navbar.css'

type Page = 'dashboard' | 'log' | 'history' | 'search'

interface NavbarProps {
  activePage: Page
  onNavigate: (page: Page) => void
}

const navItems: { id: Page; label: string; icon: JSX.Element }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} strokeWidth={1.75} /> },
  { id: 'log',       label: 'Log Entry',  icon: <PlusCircle      size={16} strokeWidth={1.75} /> },
  { id: 'history',   label: 'History',    icon: <History         size={16} strokeWidth={1.75} /> },
  { id: 'search',    label: 'Search',     icon: <Search          size={16} strokeWidth={1.75} /> },
]

export default function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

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

        {/* Right side — profile area */}
        <div className="navbar-right">
          <button className="spotify-badge">
            <SiSpotify size={14} />
            <span>Connected</span>
          </button>

          <button className="avatar-btn" aria-label="User profile">
            <span>hi</span>
          </button>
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
      </div>
    </nav>
  )
}
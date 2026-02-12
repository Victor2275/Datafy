import AddEntry from './components/AddEntry.tsx'
import ListeningHistory from './components/ListeningHistory.tsx'
import Login from "./components/Login.tsx"
import './index.css'

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>datafy</h1>
        <Login />
      </header>
      <main className="main-content">
        <div className="dashboard-grid">
          <AddEntry />
          <ListeningHistory />
        </div>
      </main>
    </div>
  )
}
import { useState, useEffect } from 'react';
import './ListeningStreak.css';

interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastEntryDate: string | null;
}

interface Props {
  loggedIn: boolean;
  userId: string | null;
  lastEntryTimestamp?: number;
}

export default function ListeningStreak({ loggedIn, userId, lastEntryTimestamp }: Props) {
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    bestStreak: 0,
    lastEntryDate: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function formatDate(dateStr: string) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString();
  }

  useEffect(() => {
    if (!loggedIn || !userId) return;

    async function fetchStreak() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/auth/streak?userId=${encodeURIComponent(userId!)}`);
        if (res.status === 401) {
          setError('Not logged in');
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to fetch streak');
        }
        const data = await res.json();
        setStreak(data);
      } catch (err) {
        console.error(err);
        setError('Could not load streak data');
      } finally {
        setLoading(false);
      }
    }

    fetchStreak();
    // Also refresh every hour in case the user leaves the tab open
    const interval = setInterval(fetchStreak, 3600000);
    return () => clearInterval(interval);
  }, [loggedIn, userId, lastEntryTimestamp]); // re-fetch whenever a new entry is saved

  if (loading) {
    return <div className="streak-card loading">Loading streak...</div>;
  }

  if (error) {
    return <div className="streak-card error">{error}</div>;
  }

  return (
    <div className="streak-card">
      <div className="streak-header">
        <h2>Listening Streak</h2>
      </div>

      <div className="streak-content">
        <div className="streak-main">
          <div className="streak-number current">
            <span className="streak-label">Current Streak</span>
            <span className="streak-count">{streak.currentStreak}</span>
            <span className="streak-unit">days</span>
          </div>

          <div className="streak-divider"></div>

          <div className="streak-number best">
            <span className="streak-label">Best Streak</span>
            <span className="streak-count">{streak.bestStreak}</span>
            <span className="streak-unit">days</span>
          </div>
        </div>

        {streak.lastEntryDate && (
          <div className="streak-footer">
            <p>Last entry: {formatDate(streak.lastEntryDate!)}</p>
          </div>
        )}

        {streak.currentStreak > 0 && (
          <div className="streak-message">
            <p>✨ Keep it up! You're on fire! 🔥</p>
          </div>
        )}
      </div>
    </div>
  );
}
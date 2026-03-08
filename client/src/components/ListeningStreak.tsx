import { useMemo } from 'react';
import './ListeningStreak.css';
import type { HistoryEntry } from './ListeningHistory';

interface Props {
  loggedIn: boolean;
  entries: HistoryEntry[];
}

export default function ListeningStreak({ loggedIn, entries }: Props) {
  
  const { currentStreak, longestStreak } = useMemo(() => {
    if (!entries || entries.length === 0) return { currentStreak: 0, longestStreak: 0 };

    const uniqueDates = [...new Set(entries.map(e => {
      const d = new Date(e.timestamp);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }))].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let current = 0;
    let longest = 0;

    const todayObj = new Date();
    const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
    
    const yesterdayObj = new Date(todayObj);
    yesterdayObj.setDate(yesterdayObj.getDate() - 1);
    const yesterdayStr = `${yesterdayObj.getFullYear()}-${String(yesterdayObj.getMonth() + 1).padStart(2, '0')}-${String(yesterdayObj.getDate()).padStart(2, '0')}`;

    const listenedToday = uniqueDates.includes(todayStr);
    const listenedYesterday = uniqueDates.includes(yesterdayStr);

    if (listenedToday || listenedYesterday) {
      let checkDate = listenedToday ? new Date(todayObj) : new Date(yesterdayObj);
      
      for (let i = 0; i < uniqueDates.length; i++) {
        const expectedStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
        
        if (uniqueDates.includes(expectedStr)) {
          current++;
          checkDate.setDate(checkDate.getDate() - 1); 
        } else {
          break; 
        }
      }
    }

    if (uniqueDates.length > 0) {
      let tempStreak = 1;
      longest = 1;
      
      for (let i = 0; i < uniqueDates.length - 1; i++) {
        const currD = new Date(uniqueDates[i]);
        const nextD = new Date(uniqueDates[i+1]);
        
        const diffTime = Math.abs(currD.getTime() - nextD.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays === 1) {
          tempStreak++;
          if (tempStreak > longest) longest = tempStreak;
        } else {
          tempStreak = 1; 
        }
      }
    }

    return { currentStreak: current, longestStreak: longest };
  }, [entries]);

  if (!loggedIn) return null;

  return (
    <div className="stat-card streak-card">
      <h3>Listening Streak</h3>
      <div className="streak-display">
        <div className="streak-main">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="48" 
            height="48" 
            viewBox="0 0 24 24" 
            fill={currentStreak > 0 ? "#1db954" : "none"} 
            stroke={currentStreak > 0 ? "#1db954" : "#404040"} 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={`streak-icon ${currentStreak > 0 ? 'active' : ''}`}
          >
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
          </svg>
          <div className="streak-text-group">
            <span className="streak-number">{currentStreak}</span>
            <span className="streak-label">Days</span>
          </div>
        </div>
        <div className="streak-longest">
          Longest Streak: <span>{longestStreak} days</span>
        </div>
      </div>
    </div>
  );
}
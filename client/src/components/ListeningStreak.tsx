import { useMemo } from 'react';
import './ListeningStreak.css';
import type { HistoryEntry } from './ListeningHistory';

interface Props {
  loggedIn: boolean;
  entries: HistoryEntry[];
}

export default function ListeningStreak({ loggedIn, entries }: Props) {
  
  const savedEntries = useMemo(() => {
    if (!entries) return [];
    return entries.filter(e => 
      e.rating > 0 || 
      e.mood !== "" || 
      e.notes !== "" || 
      /^[a-f0-9]{24}$/i.test(e.id)
    );
  }, [entries]);

  const { currentStreak, longestStreak } = useMemo(() => {

    if (!savedEntries || savedEntries.length === 0) return { currentStreak: 0, longestStreak: 0 };

    const uniqueDates = [...new Set(savedEntries.map(e => e.dateListened))]
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a)); 

    let current = 0;
    let longest = 0;


    const parseDateLocal = (dateStr: string) => {
      const [y, m, d] = dateStr.split('-');
      return new Date(Number(y), Number(m) - 1, Number(d));
    };

    const todayObj = new Date();
    const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
    const yesterdayObj = new Date();
    yesterdayObj.setDate(yesterdayObj.getDate() - 1);
    const yesterdayStr = `${yesterdayObj.getFullYear()}-${String(yesterdayObj.getMonth() + 1).padStart(2, '0')}-${String(yesterdayObj.getDate()).padStart(2, '0')}`;

    const listenedToday = uniqueDates.includes(todayStr);
    const listenedYesterday = uniqueDates.includes(yesterdayStr);

    if (listenedToday || listenedYesterday) {
      let expectedDate = listenedToday ? parseDateLocal(todayStr) : parseDateLocal(yesterdayStr);

      for (let i = 0; i < uniqueDates.length; i++) {
        const expectedStr = `${expectedDate.getFullYear()}-${String(expectedDate.getMonth() + 1).padStart(2, '0')}-${String(expectedDate.getDate()).padStart(2, '0')}`;
        
        if (uniqueDates.includes(expectedStr)) {
          current++;
          expectedDate.setDate(expectedDate.getDate() - 1); 
        } else {
          break; 
        }
      }
    }

    if (uniqueDates.length > 0) {
      let tempStreak = 1;
      longest = 1;
      
      for (let i = 0; i < uniqueDates.length - 1; i++) {
        const currD = parseDateLocal(uniqueDates[i]);
        const nextD = parseDateLocal(uniqueDates[i+1]);
        
        const diffTime = currD.getTime() - nextD.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          tempStreak++;
          if (tempStreak > longest) longest = tempStreak;
        } else {
          tempStreak = 1; 
        }
      }
    }

    return { currentStreak: current, longestStreak: longest };
  }, [savedEntries]); 

  const insight = useMemo(() => {

    if (!savedEntries || savedEntries.length === 0) return null;

    const artistCounts: Record<string, number> = {};
    savedEntries.forEach(e => {
      e.artist.split(",").forEach(a => {
        const name = a.trim();
        if (name && name !== "-") artistCounts[name] = (artistCounts[name] || 0) + 1;
      });
    });
    const topArtist = Object.entries(artistCounts).sort((a, b) => b[1] - a[1])[0];

    const moodCounts: Record<string, number> = {};
    savedEntries.forEach(e => {
      if (e.mood) moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });
    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];

    const genreCounts: Record<string, number> = {};
    savedEntries.forEach(e => {
      if (e.genre && e.genre !== "-") genreCounts[e.genre] = (genreCounts[e.genre] || 0) + 1;
    });
    const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0];

    const total = savedEntries.length; 
    const messages: string[] = [];

    if (currentStreak >= 7) {
      messages.push(`${currentStreak} days strong 🔥 You're unstoppable — keep the music flowing.`);
    } else if (currentStreak >= 3) {
      messages.push(`${currentStreak}-day streak and climbing. The rhythm's building — don't break the chain! 🎵`);
    }

    if (topArtist && topArtist[1] >= 3) {
      messages.push(`You've logged ${topArtist[0]} ${topArtist[1]} times — looks like they're your soundtrack right now. 🎧`);
    }

    if (topMood) {
      const moodMessages: Record<string, string> = {
        happy: "Your vibe has been pure joy lately — keep chasing that feeling. ☀️",
        energetic: "High energy is your default mode. Channel that power! ⚡",
        focused: "Locked in and dialed up — your focus playlist is working. 🎯",
        calm: "You've been finding your peace through music. Breathe it in. 🌿",
        nostalgic: "Taking trips down memory lane — every song tells a story. 💭",
        sad: "Music heals. You're processing and that takes strength. 💙",
      };
      const msg = moodMessages[topMood[0].toLowerCase()];
      if (msg) messages.push(msg);
    }

    if (topGenre && topGenre[1] >= 3) {
      messages.push(`${topGenre[0]} is clearly your world right now — ${topGenre[1]} entries deep. 🎶`);
    }

    if (total >= 50) {
      messages.push(`${total} songs logged. You're building an incredible music journal — keep it going! 📚`);
    } else if (total >= 20) {
      messages.push(`${total} entries in and your taste is taking shape. The story's getting good. ✨`);
    }

    if (messages.length === 0) {
      messages.push("Every song you log tells a story. Keep building yours. 🎵");
    }

    const dayIndex = new Date().getDate() % messages.length;
    return messages[dayIndex];
  }, [savedEntries, currentStreak]); 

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

      {insight && (
        <div className="streak-insight">
          <p>{insight}</p>
        </div>
      )}
    </div>
  );
}
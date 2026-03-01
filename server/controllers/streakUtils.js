/**
 * Calculate daily listening streak
 * @param {Array} entries - Array of listening entries with dateListened property
 * @returns {Object} Streak data including current streak, best streak, and days with entries
 */
export function calculateStreak(entries) {
  if (!entries || entries.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      lastEntryDate: null,
      daysWithEntries: new Set(),
    };
  }

  // Get unique dates with entries (yyyy-mm-dd format)
  const daysWithEntries = new Set(
    entries.map(entry => {
      const date = new Date(entry.dateListened);
      return date.toISOString().split('T')[0];
    })
  );

  const sortedDates = Array.from(daysWithEntries)
    .sort()
    .reverse(); // Most recent first

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 1;

  // Check if today or yesterday has an entry (for current streak)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = today.toISOString().split('T')[0];
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const hasEntryToday = daysWithEntries.has(todayStr);
  const hasEntryYesterday = daysWithEntries.has(yesterdayStr);

  if (!hasEntryToday && !hasEntryYesterday) {
    currentStreak = 0;
  } else {
    // Calculate current streak
    currentStreak = 1;
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const currentDate = new Date(sortedDates[i]);
      const nextDate = new Date(sortedDates[i + 1]);
      const diffTime = currentDate - nextDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate best streak
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) continue;

    const currentDate = new Date(sortedDates[i]);
    const prevDate = new Date(sortedDates[i - 1]);
    const diffTime = prevDate - currentDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  bestStreak = Math.max(bestStreak, currentStreak);

  return {
    currentStreak,
    bestStreak,
    lastEntryDate: sortedDates[0] || null,
    daysWithEntries,
  };
}
// All streak logic lives here — easy to migrate to backend later

export interface DayRecord {
  date: string;       // "2024-01-15"
  score: number;
  archetype: string;
}

const KEY_STREAK = "mcc_streak";
const KEY_HISTORY = "mcc_history";

function today() {
  return new Date().toISOString().split("T")[0];
}

export function getHistory(): DayRecord[] {
  try {
    return JSON.parse(localStorage.getItem(KEY_HISTORY) ?? "[]");
  } catch { return []; }
}

export function saveToday(score: number, archetype: string) {
  const history = getHistory();
  const todayStr = today();
  // Don't duplicate same day
  const filtered = history.filter((r) => r.date !== todayStr);
  filtered.push({ date: todayStr, score, archetype });
  // Keep last 30 days
  const trimmed = filtered.slice(-30);
  localStorage.setItem(KEY_HISTORY, JSON.stringify(trimmed));
  updateStreak();
}

export function updateStreak() {
  const history = getHistory();
  const dates = history.map((r) => r.date).sort().reverse();

  let streak = 0;
  const todayStr = today();

  for (let i = 0; i < dates.length; i++) {
    const expected = new Date();
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().split("T")[0];
    if (dates[i] === expectedStr || (i === 0 && dates[0] === todayStr)) {
      streak++;
    } else break;
  }

  localStorage.setItem(KEY_STREAK, String(streak));
  return streak;
}

export function getStreak(): number {
  try { return parseInt(localStorage.getItem(KEY_STREAK) ?? "0"); }
  catch { return 0; }
}

export function getYesterdayScore(): number | null {
  const history = getHistory();
  const yesterdayStr = new Date(Date.now() - 86_400_000).toISOString().split("T")[0];
  return history.find((r) => r.date === yesterdayStr)?.score ?? null;
}
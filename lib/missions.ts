export type MissionStatus = "locked" | "accepted" | "completed";

export interface Mission {
  id: string;
  title: string;
  status: MissionStatus;
  proofUrl?: string;      // base64 or object URL (local MVP)
  date: string;
  source: "ai" | "sidequest";
}

const SIDE_QUESTS = [
  "Go outside for 10 minutes — no phone",
  "Do 10 pushups right now",
  "Drink a full glass of water",
  "Take a photo of something peaceful",
  "Write one sentence about what you're grateful for",
  "Stretch for 5 minutes",
  "Talk to someone you haven't spoken to today",
  "Clean one small area of your space",
  "Close all apps and sit quietly for 2 minutes",
  "Write down the one thing that would make tomorrow better",
];

const KEY = "mcc_missions";

function today() { return new Date().toISOString().split("T")[0]; }
function uid()   { return Math.random().toString(36).slice(2, 9); }

export function getTodayMissions(): Mission[] {
  try {
    const all: Mission[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return all.filter(m => m.date === today());
  } catch { return []; }
}

export function saveMissions(missions: Mission[]) {
  try {
    const all: Mission[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    const otherDays = all.filter(m => m.date !== today());
    localStorage.setItem(KEY, JSON.stringify([...otherDays, ...missions]));
  } catch {}
}

export function createMissionsFromAI(titles: string[]): Mission[] {
  return titles.map(title => ({
    id: uid(), title, status: "locked", date: today(), source: "ai",
  }));
}

export function getRandomSideQuests(count = 2): Mission[] {
  const shuffled = [...SIDE_QUESTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(title => ({
    id: uid(), title, status: "locked", date: today(), source: "sidequest",
  }));
}

// Leaderboard helpers
export interface LeaderboardEntry {
  name: string;
  missionsCompleted: number;
  streak: number;
  isYou?: boolean;
}

export function getLeaderboard(yourStreak: number, yourCompleted: number): LeaderboardEntry[] {
  // Mock data — replace with API call later
  const mock: LeaderboardEntry[] = [
    { name: "Alex K.", missionsCompleted: 47, streak: 12 },
    { name: "Priya M.", missionsCompleted: 38, streak: 9 },
    { name: "Jordan T.", missionsCompleted: 31, streak: 7 },
    { name: "Sam R.", missionsCompleted: 24, streak: 5 },
    { name: "Casey L.", missionsCompleted: 19, streak: 4 },
  ];
  const you: LeaderboardEntry = {
    name: "You", missionsCompleted: yourCompleted, streak: yourStreak, isYou: true,
  };
  return [...mock, you].sort((a, b) => b.missionsCompleted - a.missionsCompleted);
}

export function getTotalCompleted(): number {
  try {
    const all: Mission[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return all.filter(m => m.status === "completed").length;
  } catch { return 0; }
}
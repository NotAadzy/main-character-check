export type Plan = "free" | "premium";
export type TaskStatus = "pending" | "done" | "skipped";
export type Mode = "normal" | "brutal";

export interface Task {
  id: string;
  title: string;
  time?: string;          // "09:00" optional
  status: TaskStatus;
  date: string;           // "2024-01-15"
  source: "ai" | "manual";
}

export interface DayEntry {
  date: string;
  score: number;
  archetype: string;
  roast: string;
  verdict: string;
  scoreReason: string[];  // new field from AI
  tasks: string[];        // task ids for that day
}

export interface CheckResult {
  score: number;
  archetype: string;
  verdict: string;
  roast: string;
  upgrades: string[];
  scoreReason: string[];  // NEW
}
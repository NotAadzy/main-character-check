"use client";
import { useState, useEffect } from "react";

export interface MemoryEntry {
  date: string;
  score: number;
  archetype: string;
  behaviors: string[];
  energy: string;
  alignment: string;
  avoidance: string;
}

const KEY = "mcc_history";
const MAX = 7;

export function useMemory() {
  const [history, setHistory] = useState<MemoryEntry[]>([]);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(KEY) ?? "[]")); }
    catch { setHistory([]); }
  }, []);

  function saveEntry(entry: Omit<MemoryEntry, "date">) {
    const today = new Date().toISOString().split("T")[0];
    const updated = [
      ...history.filter(e => e.date !== today),
      { ...entry, date: today },
    ].slice(-MAX);
    setHistory(updated);
    localStorage.setItem(KEY, JSON.stringify(updated));
  }

  const yesterday = (() => {
    const y = new Date(Date.now() - 86_400_000).toISOString().split("T")[0];
    return history.find(e => e.date === y);
  })();

  const last7 = history.slice(-7);
  const avgScore = last7.length
    ? Math.round(last7.reduce((a, b) => a + b.score, 0) / last7.length)
    : 0;

  return { history, saveEntry, yesterday, last7, avgScore };
}
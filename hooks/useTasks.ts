"use client";
import { useState, useEffect, useCallback } from "react";
import type { Task } from "@/lib/types";

const KEY = "mcc_tasks";
const FREE_DAILY_LIMIT = 3;

function today() { return new Date().toISOString().split("T")[0]; }
function uid() { return Math.random().toString(36).slice(2, 9); }

export function useTasks(isPremium: boolean) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    try { setTasks(JSON.parse(localStorage.getItem(KEY) ?? "[]")); }
    catch { setTasks([]); }
  }, []);

  function persist(next: Task[]) {
    setTasks(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  const todayTasks = tasks.filter(t => t.date === today());
  const canAddTask = isPremium || todayTasks.length < FREE_DAILY_LIMIT;

  const addTask = useCallback((title: string, time?: string, source: "ai" | "manual" = "manual"): boolean => {
    if (!canAddTask) return false;
    const task: Task = { id: uid(), title, time, status: "pending", date: today(), source };
    persist([...tasks, task]);
    return true;
  }, [tasks, canAddTask]);

  const toggleTask = useCallback((id: string) => {
    persist(tasks.map(t => t.id === id ? { ...t, status: t.status === "done" ? "pending" : "done" } : t));
  }, [tasks]);

  const skipTask = useCallback((id: string) => {
    persist(tasks.map(t => t.id === id ? { ...t, status: "skipped" } : t));
  }, [tasks]);

  const completionRate = todayTasks.length === 0 ? 0
    : Math.round((todayTasks.filter(t => t.status === "done").length / todayTasks.length) * 100);

  return { tasks, todayTasks, addTask, toggleTask, skipTask, canAddTask, completionRate };
}
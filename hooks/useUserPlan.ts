"use client";
import { useState, useEffect } from "react";
import type { Plan } from "@/lib/types";

const KEY = "mcc_plan";

export function useUserPlan() {
  const [plan, setPlan] = useState<Plan>("free");

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored === "premium") setPlan("premium");
  }, []);

  function upgradeToPremium() {       // call this after Stripe confirms
    localStorage.setItem(KEY, "premium");
    setPlan("premium");
  }

  function downgradeToFree() {
    localStorage.setItem(KEY, "free");
    setPlan("free");
  }

  return {
    plan,
    isPremium: plan === "premium",
    isFree: plan === "free",
    upgradeToPremium,
    downgradeToFree,
    // Feature gates
    canUseBrutalMode: plan === "premium",
    canAccessFullHistory: plan === "premium",
    hasUnlimitedChecks: plan === "premium",
  };
}
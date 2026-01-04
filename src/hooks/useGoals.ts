import { useState, useEffect } from 'react';
import { Goal, GoalStatus, GoalDays, GoalValue } from '@/types/goal';

const STORAGE_KEY = 'goals-manager-data';

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setGoals(JSON.parse(stored));
    }
  }, []);

  const saveGoals = (newGoals: Goal[]) => {
    setGoals(newGoals);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newGoals));
  };

  const addGoal = (name: string, status: GoalStatus, days: GoalDays, value: GoalValue) => {
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      name,
      status,
      days,
      value,
      createdAt: new Date().toISOString(),
    };
    saveGoals([...goals, newGoal]);
  };

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter(g => g.id !== id));
  };

  const updateGoal = (id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt'>>) => {
    saveGoals(goals.map(g => {
      if (g.id !== id) return g;
      const updatedGoal = { ...g, ...updates };
      if (updates.status === 'done' && g.status !== 'done') {
        updatedGoal.completedAt = new Date().toISOString();
      } else if (updates.status !== 'done' && g.status === 'done') {
        updatedGoal.completedAt = undefined;
      }
      return updatedGoal;
    }));
  };

  const reorderGoals = (newGoals: Goal[]) => {
    saveGoals(newGoals);
  };

  const getGoalStats = () => {
    const total = goals.length;
    const done = goals.filter(g => g.status === 'done').length;
    const ongoing = goals.filter(g => g.status === 'on-going').length;
    const notYet = goals.filter(g => g.status === 'not-yet').length;
    
    return { total, done, ongoing, notYet };
  };

  const getGoalsByValue = () => {
    return {
      vvimp: goals.filter(g => g.value === 'VVIMP'),
      vimp: goals.filter(g => g.value === 'VIMP'),
      imp: goals.filter(g => g.value === 'IMP'),
      nimp: goals.filter(g => g.value === 'NIMP'),
    };
  };

  const getSuggestions = (): string[] => {
    const suggestions: string[] = [];
    const now = new Date();

    // High priority unstarted goals
    const urgentGoals = goals.filter(g => 
      g.status === 'not-yet' && 
      (g.value === 'VVIMP' || g.value === 'VIMP')
    );
    if (urgentGoals.length > 0) {
      suggestions.push(`🔥 You have ${urgentGoals.length} high-priority goal(s) not started yet. Consider beginning with "${urgentGoals[0].name}".`);
    }

    // Goals with short deadlines still on-going
    const shortDeadlineGoals = goals.filter(g => 
      g.status === 'on-going' && g.days <= 7
    );
    if (shortDeadlineGoals.length > 0) {
      suggestions.push(`⏰ ${shortDeadlineGoals.length} goal(s) with short deadlines (≤7 days) are still in progress. Focus on completing them!`);
    }

    // Long-term goals that need attention
    const longTermOngoing = goals.filter(g => 
      g.status === 'on-going' && g.days >= 180
    );
    if (longTermOngoing.length > 0) {
      suggestions.push(`📅 You have ${longTermOngoing.length} long-term goal(s) in progress. Break them into smaller milestones for better tracking.`);
    }

    // Celebrate completions
    const recentlyCompleted = goals.filter(g => {
      if (g.status !== 'done' || !g.completedAt) return false;
      const completedDate = new Date(g.completedAt);
      const daysDiff = Math.floor((now.getTime() - completedDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= 7;
    });
    if (recentlyCompleted.length > 0) {
      suggestions.push(`🎉 Great job! You completed ${recentlyCompleted.length} goal(s) in the last week. Keep the momentum going!`);
    }

    // Balance suggestions
    const byValue = getGoalsByValue();
    if (byValue.nimp.length > byValue.vvimp.length + byValue.vimp.length) {
      suggestions.push(`💡 Consider focusing more on important goals. You have more low-priority than high-priority goals.`);
    }

    if (suggestions.length === 0) {
      suggestions.push(`✨ You're doing great! Keep tracking your goals consistently.`);
    }

    return suggestions.slice(0, 4);
  };

  return {
    goals,
    addGoal,
    deleteGoal,
    updateGoal,
    reorderGoals,
    getGoalStats,
    getGoalsByValue,
    getSuggestions,
  };
}

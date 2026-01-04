import { useState, useEffect } from 'react';
import { Habit, HABIT_COLORS } from '@/types/habit';

const STORAGE_KEY = 'habit-tracker-data';

export function useHabits(selectedMonth: Date) {
  const [habits, setHabits] = useState<Habit[]>([]);

  const storageKey = `${STORAGE_KEY}-${selectedMonth.getFullYear()}-${selectedMonth.getMonth()}`;

  // Auto-migrate habits to new month if needed
  useEffect(() => {
    const now = new Date();
    const currentMonthKey = `${STORAGE_KEY}-${now.getFullYear()}-${now.getMonth()}`;
    const stored = localStorage.getItem(currentMonthKey);
    
    // If current month has no habits, try to carry over from last month
    if (!stored) {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthKey = `${STORAGE_KEY}-${lastMonth.getFullYear()}-${lastMonth.getMonth()}`;
      const lastMonthData = localStorage.getItem(lastMonthKey);
      
      if (lastMonthData) {
        const lastMonthHabits: Habit[] = JSON.parse(lastMonthData);
        // Carry habits forward with empty completedDays
        const newMonthHabits = lastMonthHabits.map(h => ({
          ...h,
          completedDays: [],
        }));
        localStorage.setItem(currentMonthKey, JSON.stringify(newMonthHabits));
      }
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Migrate old habits without color
      const migratedHabits = parsed.map((h: Habit, index: number) => ({
        ...h,
        color: h.color || HABIT_COLORS[index % HABIT_COLORS.length].value,
      }));
      setHabits(migratedHabits);
    } else {
      setHabits([]);
    }
  }, [storageKey]);

  const saveHabits = (newHabits: Habit[]) => {
    setHabits(newHabits);
    localStorage.setItem(storageKey, JSON.stringify(newHabits));
  };

  const addHabit = (name: string, color: string) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name,
      color,
      completedDays: [],
      createdAt: new Date().toISOString(),
    };
    saveHabits([...habits, newHabit]);
  };

  const deleteHabit = (id: string) => {
    saveHabits(habits.filter(h => h.id !== id));
  };

  const updateHabit = (id: string, name: string, color?: string) => {
    saveHabits(habits.map(h => {
      if (h.id !== id) return h;
      return { 
        ...h, 
        name,
        color: color ?? h.color,
      };
    }));
  };

  const reorderHabits = (newHabits: Habit[]) => {
    saveHabits(newHabits);
  };

  const toggleDay = (habitId: string, day: number) => {
    // Only allow toggling today or yesterday
    const now = new Date();
    const isCurrentMonth = 
      selectedMonth.getFullYear() === now.getFullYear() && 
      selectedMonth.getMonth() === now.getMonth();
    
    if (!isCurrentMonth) return; // Can't edit past months
    
    const today = now.getDate();
    if (day !== today && day !== today - 1) return; // Only today and yesterday
    
    saveHabits(habits.map(h => {
      if (h.id !== habitId) return h;
      const isCompleted = h.completedDays.includes(day);
      return {
        ...h,
        completedDays: isCompleted
          ? h.completedDays.filter(d => d !== day)
          : [...h.completedDays, day],
      };
    }));
  };

  const getDaysInMonth = () => {
    return new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0).getDate();
  };

  const getCompletionStats = () => {
    const daysInMonth = getDaysInMonth();
    const today = new Date();
    const isCurrentMonth = 
      selectedMonth.getFullYear() === today.getFullYear() && 
      selectedMonth.getMonth() === today.getMonth();
    const currentDay = isCurrentMonth ? today.getDate() : daysInMonth;

    let totalPossible = habits.length * currentDay;
    let totalCompleted = habits.reduce((sum, h) => 
      sum + h.completedDays.filter(d => d <= currentDay).length, 0
    );

    return {
      completed: totalCompleted,
      total: totalPossible,
      percentage: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
    };
  };

  const getHeatmapData = () => {
    const daysInMonth = getDaysInMonth();
    const heatmap: number[] = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const completedCount = habits.filter(h => h.completedDays.includes(day)).length;
      heatmap.push(completedCount);
    }

    return heatmap;
  };

  return {
    habits,
    addHabit,
    deleteHabit,
    updateHabit,
    reorderHabits,
    toggleDay,
    getDaysInMonth,
    getCompletionStats,
    getHeatmapData,
  };
}
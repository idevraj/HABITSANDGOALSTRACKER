import { useState, useEffect } from 'react';
import { ViewMode, Habit } from '@/types/habit';
import { AppSection } from '@/types/goal';
import { useHabits } from '@/hooks/useHabits';
import { LiveClock } from './LiveClock';
import { SectionToggle } from './SectionToggle';
import { ViewToggle } from './ViewToggle';
import { ProgressCard } from './ProgressCard';
import { Heatmap } from './Heatmap';
import { HabitTable } from './HabitTable';
import { AddHabitDialog } from './AddHabitDialog';
import { EditHabitDialog } from './EditHabitDialog';
import { DeleteHabitDialog } from './DeleteHabitDialog';
import { HabitHeatmap } from './HabitHeatmap';
import { MonthSelector } from './MonthSelector';
import { AnalyticsView } from './AnalyticsView';
import { WeeklyAnalytics } from './WeeklyAnalytics';
import { GoalsManager } from './GoalsManager';

export function HabitTracker() {
  const [appSection, setAppSection] = useState<AppSection>('habits');
  const [viewMode, setViewMode] = useState<ViewMode>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<Habit | null>(null);

  useEffect(() => {
    const checkMonth = () => {
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      if (selectedMonth.getTime() !== currentMonthStart.getTime()) {
        const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        if (selectedMonth.getTime() === prevMonth.getTime()) {
          setSelectedMonth(currentMonthStart);
        }
      }
    };

    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const timeout = setTimeout(() => {
      checkMonth();
      const interval = setInterval(checkMonth, 24 * 60 * 60 * 1000);
      return () => clearInterval(interval);
    }, msUntilMidnight);

    return () => clearTimeout(timeout);
  }, [selectedMonth]);

  const {
    habits,
    addHabit,
    deleteHabit,
    updateHabit,
    reorderHabits,
    toggleDay,
    getDaysInMonth,
    getCompletionStats,
    getHeatmapData,
  } = useHabits(selectedMonth);

  const stats = getCompletionStats();
  const heatmapData = getHeatmapData();
  const today = new Date();
  const isCurrentMonth = 
    selectedMonth.getFullYear() === today.getFullYear() && 
    selectedMonth.getMonth() === today.getMonth();
  const currentDay = isCurrentMonth ? today.getDate() : getDaysInMonth();

  const handleDeleteConfirm = () => {
    if (deletingHabit) {
      deleteHabit(deletingHabit.id);
      setDeletingHabit(null);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6">
      {/* Neon ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        <LiveClock />

        {/* Section Toggle */}
        <SectionToggle section={appSection} onSectionChange={setAppSection} />

        {/* Conditional rendering based on section */}
        {appSection === 'goals' ? (
          <GoalsManager />
        ) : (
          <>
            {/* Habit Tracker Header */}
            <div className="card-neon p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
              <h1 className="text-2xl font-bold neon-text-primary">Habit Tracker</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <MonthSelector 
                  selectedMonth={selectedMonth} 
                  onMonthChange={setSelectedMonth} 
                />
                <AddHabitDialog onAdd={addHabit} />
              </div>
            </div>

            {/* View Toggle */}
            <ViewToggle mode={viewMode} onModeChange={setViewMode} />

            {/* Conditional rendering based on view mode */}
            {viewMode === 'analytics' ? (
              <AnalyticsView 
                habits={habits} 
                selectedMonth={selectedMonth}
                daysInMonth={getDaysInMonth()}
              />
            ) : viewMode === 'weekly' ? (
              <>
                <ProgressCard {...stats} />
                <WeeklyAnalytics 
                  habits={habits} 
                  currentDay={currentDay}
                  selectedMonth={selectedMonth}
                />
                <HabitTable
                  habits={habits}
                  daysInMonth={getDaysInMonth()}
                  viewMode={viewMode}
                  currentDay={currentDay}
                  selectedMonth={selectedMonth}
                  onToggleDay={toggleDay}
                  onEdit={setEditingHabit}
                  onDelete={setDeletingHabit}
                  onReorder={reorderHabits}
                />
              </>
            ) : (
              <>
                <ProgressCard {...stats} />
                {habits.length === 0 && (
                  <div className="card-neon p-8 text-center animate-fade-in">
                    <div className="text-4xl mb-3">📝</div>
                    <p className="text-muted-foreground">No habits yet. Click "Add Habit" to get started!</p>
                  </div>
                )}
                {habits.length > 0 && (
                  <Heatmap 
                    data={heatmapData} 
                    maxValue={habits.length} 
                    selectedMonth={selectedMonth}
                  />
                )}
                <HabitTable
                  habits={habits}
                  daysInMonth={getDaysInMonth()}
                  viewMode={viewMode}
                  currentDay={currentDay}
                  selectedMonth={selectedMonth}
                  onToggleDay={toggleDay}
                  onEdit={setEditingHabit}
                  onDelete={setDeletingHabit}
                  onReorder={reorderHabits}
                />
                {habits.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-semibold text-foreground flex items-center gap-2 px-1 neon-text-primary">
                      <span>📊</span> Individual Habit Progress
                    </h2>
                    {habits.map(habit => (
                      <HabitHeatmap 
                        key={habit.id} 
                        habit={habit} 
                        daysInMonth={getDaysInMonth()}
                        selectedMonth={selectedMonth}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Edit Dialog */}
            <EditHabitDialog
              habit={editingHabit}
              open={!!editingHabit}
              onOpenChange={(open) => !open && setEditingHabit(null)}
              onSave={updateHabit}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteHabitDialog
              open={!!deletingHabit}
              habitName={deletingHabit?.name || ''}
              onConfirm={handleDeleteConfirm}
              onCancel={() => setDeletingHabit(null)}
            />
          </>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Goal, GoalAnalyticsPeriod } from '@/types/goal';
import { useGoals } from '@/hooks/useGoals';
import { GoalsTable } from './GoalsTable';
import { AddGoalDialog } from './AddGoalDialog';
import { EditGoalDialog } from './EditGoalDialog';
import { DeleteGoalDialog } from './DeleteGoalDialog';
import { GoalsAnalytics } from './GoalsAnalytics';
import { Target, BarChart3 } from 'lucide-react';

type GoalsViewMode = 'table' | 'analytics';

export function GoalsManager() {
  const [viewMode, setViewMode] = useState<GoalsViewMode>('table');
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);

  const {
    goals,
    addGoal,
    deleteGoal,
    updateGoal,
    reorderGoals,
    getSuggestions,
  } = useGoals();

  const handleDeleteConfirm = () => {
    if (deletingGoal) {
      deleteGoal(deletingGoal.id);
      setDeletingGoal(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-neon p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
        <h1 className="text-2xl font-bold neon-text-primary">Goals Manager</h1>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="card-neon p-1 flex rounded-xl overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm ${
                viewMode === 'table' ? 'toggle-active' : 'toggle-inactive'
              }`}
            >
              <Target className="w-4 h-4" />
              Goals
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className={`py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm ${
                viewMode === 'analytics' ? 'toggle-active' : 'toggle-inactive'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </button>
          </div>
          {viewMode === 'table' && <AddGoalDialog onAdd={addGoal} />}
        </div>
      </div>

      {/* Content */}
      {viewMode === 'analytics' ? (
        <GoalsAnalytics goals={goals} suggestions={getSuggestions()} />
      ) : (
        <>
          {/* Personal Goals Table */}
          <div className="card-neon p-5 animate-fade-in">
            <h2 className="text-lg font-semibold neon-text-primary mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Personal Goals
            </h2>
            <GoalsTable
              goals={goals}
              onEdit={setEditingGoal}
              onDelete={setDeletingGoal}
              onUpdate={updateGoal}
              onReorder={reorderGoals}
            />
          </div>
        </>
      )}

      {/* Edit Dialog */}
      <EditGoalDialog
        goal={editingGoal}
        open={!!editingGoal}
        onOpenChange={(open) => !open && setEditingGoal(null)}
        onSave={updateGoal}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteGoalDialog
        open={!!deletingGoal}
        goalName={deletingGoal?.name || ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingGoal(null)}
      />
    </div>
  );
}

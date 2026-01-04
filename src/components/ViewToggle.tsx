import { ViewMode } from '@/types/habit';
import { BarChart3, Calendar, CalendarDays } from 'lucide-react';

interface ViewToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onModeChange }: ViewToggleProps) {
  return (
    <div className="card-neon p-1.5 flex rounded-xl overflow-hidden animate-fade-in">
      <button
        onClick={() => onModeChange('monthly')}
        className={`flex-1 py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          mode === 'monthly' ? 'toggle-active' : 'toggle-inactive'
        }`}
      >
        <Calendar className="w-4 h-4" />
        Monthly
      </button>
      <button
        onClick={() => onModeChange('weekly')}
        className={`flex-1 py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          mode === 'weekly' ? 'toggle-active' : 'toggle-inactive'
        }`}
      >
        <CalendarDays className="w-4 h-4" />
        Weekly
      </button>
      <button
        onClick={() => onModeChange('analytics')}
        className={`flex-1 py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          mode === 'analytics' ? 'toggle-active' : 'toggle-inactive'
        }`}
      >
        <BarChart3 className="w-4 h-4" />
        Analytics
      </button>
    </div>
  );
}

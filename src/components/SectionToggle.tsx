import { AppSection } from '@/types/goal';
import { CheckSquare, Target } from 'lucide-react';

interface SectionToggleProps {
  section: AppSection;
  onSectionChange: (section: AppSection) => void;
}

export function SectionToggle({ section, onSectionChange }: SectionToggleProps) {
  return (
    <div className="card-neon p-1.5 flex rounded-xl overflow-hidden animate-fade-in">
      <button
        onClick={() => onSectionChange('habits')}
        className={`flex-1 py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          section === 'habits' ? 'toggle-active' : 'toggle-inactive'
        }`}
      >
        <CheckSquare className="w-4 h-4" />
        Habit Tracker
      </button>
      <button
        onClick={() => onSectionChange('goals')}
        className={`flex-1 py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          section === 'goals' ? 'toggle-active' : 'toggle-inactive'
        }`}
      >
        <Target className="w-4 h-4" />
        Goals Manager
      </button>
    </div>
  );
}

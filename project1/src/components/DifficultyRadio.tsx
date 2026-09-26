import React from 'react';
import { Difficulty } from '../types';
import { Sparkles, Brain, Compass } from 'lucide-react';

interface DifficultyRadioProps {
  value: Difficulty;
  onChange: (val: Difficulty) => void;
  disabled?: boolean;
}

const levels: {
  id: Difficulty;
  label: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'easy',
    label: 'Easy',
    badge: 'Foundations & Recall',
    description: 'Direct definitions, vocabulary, and core factual recall from the material',
    icon: Compass,
  },
  {
    id: 'medium',
    label: 'Medium',
    badge: 'Comprehension & Analysis',
    description: 'Cause-and-effect, connecting concepts, and practical analytical questions',
    icon: Brain,
  },
  {
    id: 'hard',
    label: 'Hard',
    badge: 'Synthesis & Evaluation',
    description: 'Deep deduction, cross-concept synthesis, and complex real-world trade-offs',
    icon: Sparkles,
  },
];

export const DifficultyRadio: React.FC<DifficultyRadioProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-800">
          Target Question Difficulty
        </label>
        <span className="text-xs text-slate-500">
          Adapts quiz questions & flashcard complexity
        </span>
      </div>

      <fieldset className="grid grid-cols-1 md:grid-cols-3 gap-2.5" disabled={disabled}>
        <legend className="sr-only">Select Question Difficulty</legend>
        {levels.map((lvl) => {
          const isSelected = value === lvl.id;
          const Icon = lvl.icon;

          return (
            <label
              key={lvl.id}
              className={`relative flex flex-col p-3.5 rounded-xl border cursor-pointer transition-all duration-150 select-none ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="difficulty"
                    value={lvl.id}
                    checked={isSelected}
                    onChange={() => onChange(lvl.id)}
                    disabled={disabled}
                    className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-slate-900">
                    {lvl.label}
                  </span>
                </div>
                <Icon
                  className={`w-4 h-4 ${
                    isSelected ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
              </div>

              <div className="text-xs font-medium text-slate-700 mb-1">
                {lvl.badge}
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {lvl.description}
              </p>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
};

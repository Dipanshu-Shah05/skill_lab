import React from 'react';
import { StudyKit } from '../types';
import { Clock, Trash2, ArrowRight, X, BookOpen, Layers, HelpCircle } from 'lucide-react';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedKits: StudyKit[];
  onSelectKit: (kit: StudyKit) => void;
  onDeleteKit: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  savedKits,
  onSelectKit,
  onDeleteKit,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">Study History</h3>
            <span className="text-xs text-slate-500 font-medium">
              ({savedKits.length})
            </span>
          </div>

          <div className="flex items-center gap-1">
            {savedKits.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs text-rose-600 hover:text-rose-700 px-2 py-1 rounded hover:bg-rose-50 transition-colors"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {savedKits.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <BookOpen className="w-10 h-10 mx-auto opacity-40 text-slate-400" />
              <p className="text-sm font-medium text-slate-600">No saved study kits yet</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Generate study kits from notes or photos, and they will be automatically saved here for quick review.
              </p>
            </div>
          ) : (
            savedKits.map((kit) => (
              <div
                key={kit.id}
                onClick={() => {
                  onSelectKit(kit);
                  onClose();
                }}
                className="group p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer space-y-2.5 relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-900 line-clamp-2">
                    {kit.title}
                  </h4>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteKit(kit.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all"
                    title="Delete saved kit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="uppercase font-semibold text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {kit.difficulty}
                  </span>
                  <span>·</span>
                  <span>{new Date(kit.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-slate-400" />
                    {kit.keyConcepts.length} Concepts
                  </span>
                  <span className="flex items-center gap-1">
                    <HelpCircle className="w-3 h-3 text-slate-400" />
                    3 Questions
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-slate-400" />
                    {kit.flashcards.length} Flashcards
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

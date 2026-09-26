import React, { useState } from 'react';
import { KeyConcept } from '../types';
import { BookOpen, Copy, Check, Sparkles } from 'lucide-react';

interface KeyConceptsSectionProps {
  concepts: KeyConcept[];
}

export const KeyConceptsSection: React.FC<KeyConceptsSectionProps> = ({ concepts }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  const handleCopySingle = (c: KeyConcept, idx: number) => {
    navigator.clipboard.writeText(`${c.concept}:\n${c.summary}`);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = () => {
    const text = concepts
      .map((c, i) => `${i + 1}. ${c.concept}\n${c.summary}`)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Section 01
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Key Concepts & Summaries
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {concepts.length} core concepts distilled into plain, high-clarity explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors self-start sm:self-auto"
        >
          {copiedAll ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Copied All Concepts</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              <span>Copy All Summaries</span>
            </>
          )}
        </button>
      </div>

      {/* Concept Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((item, idx) => {
          const isCopied = copiedIndex === idx;
          const displayNum = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={idx}
              className="group relative bg-slate-50/60 hover:bg-slate-50 border border-slate-200/80 hover:border-indigo-200 rounded-xl p-5 transition-all duration-150 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {displayNum}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-900 transition-colors">
                      {item.concept}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopySingle(item, idx)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 p-1 rounded-md hover:bg-white transition-all"
                    title="Copy concept"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  {item.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/50 flex items-center justify-between text-[11px] text-slate-400">
                <span>Core Academic Principle</span>
                <span>Plain Language Summary</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

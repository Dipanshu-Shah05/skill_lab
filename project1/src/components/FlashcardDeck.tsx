import React, { useState, useEffect } from 'react';
import { Flashcard } from '../types';
import {
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  CheckCircle,
  Copy,
  Check,
  Download,
  List,
  Maximize2,
  Sparkles,
} from 'lucide-react';

interface FlashcardDeckProps {
  initialFlashcards: Flashcard[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ initialFlashcards }) => {
  const [cards, setCards] = useState<Flashcard[]>(initialFlashcards);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'study' | 'grid'>('study');
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [copiedAnki, setCopiedAnki] = useState<boolean>(false);

  // Sync when initialFlashcards change
  useEffect(() => {
    setCards(initialFlashcards);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialFlashcards]);

  const currentCard = cards[currentIndex] || cards[0];

  // Keyboard navigation
  useEffect(() => {
    if (viewMode !== 'study') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, cards.length, viewMode]);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const toggleMastered = (idx: number) => {
    setCards((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, mastered: !c.mastered } : c))
    );
  };

  const masteredCount = cards.filter((c) => c.mastered).length;
  const progressPercent = Math.round((masteredCount / cards.length) * 100);

  // Copy standard JSON array format
  const handleCopyJson = () => {
    const cleanJson = JSON.stringify(
      cards.map(({ front, back }) => ({ front, back })),
      null,
      2
    );
    navigator.clipboard.writeText(cleanJson);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  // Copy Anki / Quizlet tab-separated format
  const handleCopyAnki = () => {
    const tsv = cards.map(({ front, back }) => `${front}\t${back}`).join('\n');
    navigator.clipboard.writeText(tsv);
    setCopiedAnki(true);
    setTimeout(() => setCopiedAnki(false), 2000);
  };

  const handleDownloadJson = () => {
    const cleanJson = JSON.stringify(
      cards.map(({ front, back }) => ({ front, back })),
      null,
      2
    );
    const blob = new Blob([cleanJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flashcards-${cards.length}-cards.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Section 03
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Interactive Flashcard Deck
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {cards.length} targeted flashcards formatted for active recall and spaced repetition.
          </p>
        </div>

        {/* View Switcher & Export */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('study')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'study'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Flip Mode
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Grid View
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors"
            title="Copy as raw JSON array"
          >
            {copiedJson ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied JSON</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Download JSON file"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress & Deck Stats */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">
            Card {currentIndex + 1} of {cards.length}
          </span>
          <span className="text-slate-400">·</span>
          <span>{masteredCount} of {cards.length} Mastered</span>
        </div>

        <div className="flex items-center gap-2 w-36">
          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-slate-500">{progressPercent}%</span>
        </div>
      </div>

      {viewMode === 'study' ? (
        /* FLIP CARD STUDY MODE */
        <div className="space-y-4">
          {/* Tactile Flip Card */}
          <div
            onClick={handleFlip}
            className="relative w-full min-h-[260px] md:min-h-[300px] cursor-pointer select-none perspective-1000 group"
          >
            <div
              className={`w-full min-h-[260px] md:min-h-[300px] rounded-2xl p-6 md:p-8 flex flex-col justify-between transition-all duration-300 border ${
                isFlipped
                  ? 'bg-indigo-900 text-white border-indigo-800 shadow-md'
                  : 'bg-slate-50/70 hover:bg-slate-50 text-slate-900 border-slate-200/90 shadow-xs'
              }`}
            >
              {/* Card Top Indicator */}
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold tracking-wider uppercase px-2 py-0.5 rounded-md ${
                    isFlipped
                      ? 'bg-indigo-800/80 text-indigo-200'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}
                >
                  {isFlipped ? 'Definition / Answer' : 'Term / Question'}
                </span>

                <div className="flex items-center gap-2">
                  {currentCard.mastered && (
                    <span
                      className={`text-xs font-medium flex items-center gap-1 ${
                        isFlipped ? 'text-emerald-300' : 'text-emerald-600'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Mastered
                    </span>
                  )}
                  <span
                    className={`text-xs ${
                      isFlipped ? 'text-indigo-300' : 'text-slate-400'
                    }`}
                  >
                    Click to flip
                  </span>
                </div>
              </div>

              {/* Card Center Content */}
              <div className="my-auto py-4 text-center">
                {isFlipped ? (
                  <p className="text-base md:text-lg text-indigo-50 leading-relaxed font-sans max-w-xl mx-auto">
                    {currentCard.back}
                  </p>
                ) : (
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 leading-snug max-w-xl mx-auto">
                    {currentCard.front}
                  </h3>
                )}
              </div>

              {/* Card Bottom Hint */}
              <div className="flex items-center justify-between text-[11px] pt-3 border-t border-black/5 dark:border-white/10">
                <span className={isFlipped ? 'text-indigo-300' : 'text-slate-400'}>
                  Shortcuts: Space to flip · ← / → to navigate
                </span>
                <span className={isFlipped ? 'text-indigo-300' : 'text-slate-400'}>
                  {isFlipped ? 'Showing Answer' : 'Tap to Reveal'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation & Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
                title="Previous card (Left Arrow)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleFlip}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Flip Card (Space)</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
                title="Next card (Right Arrow)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleMastered(currentIndex)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  currentCard.mastered
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>
                  {currentCard.mastered ? 'Mastered' : 'Mark as Mastered'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShuffle}
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
                title="Shuffle deck"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* GRID VIEW MODE */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all ${
                card.mastered
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                  Card {idx + 1}
                </span>

                <button
                  type="button"
                  onClick={() => toggleMastered(idx)}
                  className={`text-xs font-medium flex items-center gap-1 ${
                    card.mastered ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  {card.mastered ? 'Mastered' : 'Mark Mastered'}
                </button>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase text-slate-400">
                    Term / Question:
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {card.front}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60">
                  <div className="text-[11px] font-semibold uppercase text-slate-400">
                    Definition / Answer:
                  </div>
                  <div className="text-xs text-slate-700 leading-relaxed font-sans">
                    {card.back}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

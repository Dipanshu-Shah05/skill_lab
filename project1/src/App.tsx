/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StudyKit, Difficulty } from './types';
import { MaterialInput } from './components/MaterialInput';
import { StudyKitView } from './components/StudyKitView';
import { HistoryDrawer } from './components/HistoryDrawer';
import {
  GraduationCap,
  History,
  BookOpen,
  Sparkles,
  Layers,
  HelpCircle,
  FileText,
  AlertCircle,
} from 'lucide-react';

const STORAGE_KEY = 'examprep_study_kits_v1';

export default function App() {
  const [activeKit, setActiveKit] = useState<StudyKit | null>(null);
  const [savedKits, setSavedKits] = useState<StudyKit[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('Analyzing material...');
  const [error, setError] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);

  // Load saved kits from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSavedKits(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to read saved kits from storage:', e);
    }
  }, []);

  // Save kits to localStorage
  const saveKitToStorage = (newKit: StudyKit) => {
    setSavedKits((prev) => {
      const filtered = prev.filter((k) => k.id !== newKit.id);
      const updated = [newKit, ...filtered].slice(0, 30); // Store up to 30 kits
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save kits to storage:', e);
      }
      return updated;
    });
  };

  const handleDeleteKit = (id: string) => {
    setSavedKits((prev) => {
      const updated = prev.filter((k) => k.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to remove kit from storage:', e);
      }
      return updated;
    });

    if (activeKit?.id === id) {
      setActiveKit(null);
    }
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear your entire study history?')) {
      setSavedKits([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleGenerate = async ({
    text,
    images,
    difficulty,
  }: {
    text: string;
    images: { mimeType: string; data: string; fileName?: string }[];
    difficulty: Difficulty;
  }) => {
    setIsLoading(true);
    setError(null);

    // Progress step animation simulation
    setLoadingStep('Parsing study notes and document images...');
    const stepTimer1 = setTimeout(() => {
      setLoadingStep('Extracting 3-5 core concepts & plain language summaries...');
    }, 1500);
    const stepTimer2 = setTimeout(() => {
      setLoadingStep(`Formulating 3 ${difficulty.toUpperCase()} exam questions (MCQ, Short, Application)...`);
    }, 3200);
    const stepTimer3 = setTimeout(() => {
      setLoadingStep('Synthesizing active-recall flashcard set...');
    }, 4800);

    try {
      const response = await fetch('/api/study-kit/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          images,
          difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate study kit.');
      }

      const generatedKit: StudyKit = {
        id: `kit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.kit.title || 'Academic Study Kit',
        difficulty: data.difficulty || difficulty,
        keyConcepts: data.kit.keyConcepts || [],
        practiceQuestions: data.kit.practiceQuestions,
        flashcards: data.kit.flashcards || [],
        formattedMarkdown: data.kit.formattedMarkdown || '',
        createdAt: new Date().toISOString(),
        hasImages: images.length > 0,
        sourcePreview: text.slice(0, 160),
      };

      setActiveKit(generatedKit);
      saveKitToStorage(generatedKit);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(
        err.message ||
          'Failed to generate study kit. Please check your input and try again.'
      );
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans antialiased flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div
            onClick={() => setActiveKit(null)}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-base leading-none tracking-tight">
                ExamPrep AI
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                Academic Study Kit & Exam Prep
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors"
            >
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span>History</span>
              {savedKits.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                  {savedKits.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
        {/* Global Error Banner */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <div className="font-bold text-rose-900">Generation Failed</div>
              <p>{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-rose-500 hover:text-rose-800 font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Overlay Modal */}
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center space-y-4 animate-in zoom-in-95">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
                <Sparkles className="w-7 h-7 animate-spin" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Synthesizing Your Study Kit
                </h3>
                <p className="text-xs text-indigo-600 font-medium animate-pulse">
                  {loadingStep}
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-500 pt-2 border-t border-slate-100 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  <span>Extracting 3-5 core concepts in plain language</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  <span>Creating MCQ, Short Answer & Application questions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  <span>Building 5-10 interactive recall flashcards</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Grounding questions strictly in your provided material
              </p>
            </div>
          </div>
        )}

        {/* View Switching: Active Kit View OR Material Input Form */}
        {activeKit ? (
          <StudyKitView kit={activeKit} onNewKit={() => setActiveKit(null)} />
        ) : (
          <div className="space-y-6">
            {/* Academic Hero Section */}
            <div className="text-center max-w-2xl mx-auto space-y-2.5 pt-2 pb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Transform Raw Study Material into an Actionable Exam Kit
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Upload photos of textbook pages, lecture slides, or paste notes. Get core concepts, 3 strictly-grounded practice questions, and flashcards in seconds.
              </p>
            </div>

            {/* Feature Pills (Unboxed metadata style per zero-pill discipline) */}
            <div className="flex items-center justify-center gap-4 sm:gap-6 text-xs text-slate-500 flex-wrap">
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>3-5 Key Summaries</span>
              </div>
              <span className="text-slate-300">·</span>
              <div className="flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>MCQ, Short & Application Quiz</span>
              </div>
              <span className="text-slate-300">·</span>
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>5-10 Interactive Flashcards</span>
              </div>
            </div>

            {/* Input Component */}
            <MaterialInput onGenerate={handleGenerate} isLoading={isLoading} />
          </div>
        )}
      </main>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        savedKits={savedKits}
        onSelectKit={(kit) => {
          setActiveKit(kit);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onDeleteKit={handleDeleteKit}
        onClearAll={handleClearAllHistory}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-6 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold text-slate-700">ExamPrep AI</span>
            <span>· Academic Study Kit & Exam Prep</span>
          </div>
          <div>
            Built with strict source fidelity & token-conscious generation.
          </div>
        </div>
      </footer>
    </div>
  );
}

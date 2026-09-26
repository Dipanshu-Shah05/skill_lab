import React, { useState } from 'react';
import { StudyKit } from '../types';
import { KeyConceptsSection } from './KeyConceptsSection';
import { PracticeQuestionsSection } from './PracticeQuestionsSection';
import { FlashcardDeck } from './FlashcardDeck';
import { RawTranscriptView } from './RawTranscriptView';
import {
  BookOpen,
  HelpCircle,
  Layers,
  FileCode,
  ArrowLeft,
  Printer,
  Download,
  Share2,
  Sparkles,
  Check,
  Calendar,
} from 'lucide-react';

interface StudyKitViewProps {
  kit: StudyKit;
  onNewKit: () => void;
}

export const StudyKitView: React.FC<StudyKitViewProps> = ({ kit, onNewKit }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'concepts' | 'questions' | 'flashcards' | 'transcript'>('all');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const difficultyColors = {
    easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    medium: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    hard: 'bg-amber-50 text-amber-800 border-amber-200',
  }[kit.difficulty];

  return (
    <div className="space-y-6">
      {/* Top Banner & Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 space-y-4 print:border-none print:shadow-none print:p-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={onNewKit}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors mr-1 print:hidden"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Upload New Material</span>
              </button>

              <span className="text-slate-300 print:hidden">·</span>

              <span
                className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${difficultyColors}`}
              >
                {kit.difficulty} Difficulty
              </span>

              <span className="text-slate-300">·</span>

              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {new Date(kit.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 leading-tight">
              {kit.title}
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-600 flex-wrap">
              <span>{kit.keyConcepts.length} Core Concepts</span>
              <span>·</span>
              <span>3 Exam Questions (MCQ, Short, Application)</span>
              <span>·</span>
              <span>{kit.flashcards.length} Flashcards</span>
            </div>
          </div>

          {/* Quick Action Tools */}
          <div className="flex items-center gap-2 flex-wrap print:hidden self-start md:self-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={onNewKit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Kit</span>
            </button>
          </div>
        </div>

        {/* Section View Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pt-3 border-t border-slate-100 print:hidden scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            All-in-One Kit
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('concepts')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'concepts'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>1. Key Concepts ({kit.keyConcepts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'questions'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>2. Practice Exam (3 Questions)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('flashcards')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'flashcards'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3. Flashcards ({kit.flashcards.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('transcript')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'transcript'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Standard Transcript</span>
          </button>
        </div>
      </div>

      {/* Render Selected View or All */}
      <div className="space-y-8">
        {(activeTab === 'all' || activeTab === 'concepts') && (
          <KeyConceptsSection concepts={kit.keyConcepts} />
        )}

        {(activeTab === 'all' || activeTab === 'questions') && (
          <PracticeQuestionsSection questions={kit.practiceQuestions} />
        )}

        {(activeTab === 'all' || activeTab === 'flashcards') && (
          <FlashcardDeck initialFlashcards={kit.flashcards} />
        )}

        {(activeTab === 'all' || activeTab === 'transcript') && (
          <RawTranscriptView kit={kit} />
        )}
      </div>
    </div>
  );
};

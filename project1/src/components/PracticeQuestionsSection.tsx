import React, { useState } from 'react';
import { PracticeQuestions, AnswerEvaluation } from '../types';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Sparkles,
  RotateCcw,
  Check,
  Send,
  Lightbulb,
  Award,
} from 'lucide-react';

interface PracticeQuestionsSectionProps {
  questions: PracticeQuestions;
}

export const PracticeQuestionsSection: React.FC<PracticeQuestionsSectionProps> = ({
  questions,
}) => {
  // MCQ state
  const [selectedMcqOption, setSelectedMcqOption] = useState<number | null>(null);
  const [isMcqSubmitted, setIsMcqSubmitted] = useState<boolean>(false);

  // Short Answer state
  const [shortAnswerInput, setShortAnswerInput] = useState<string>('');
  const [showShortSample, setShowShortSample] = useState<boolean>(false);
  const [shortEvaluating, setShortEvaluating] = useState<boolean>(false);
  const [shortEvaluation, setShortEvaluation] = useState<AnswerEvaluation | null>(null);

  // Conceptual Application state
  const [conceptInput, setConceptInput] = useState<string>('');
  const [showConceptSample, setShowConceptSample] = useState<boolean>(false);
  const [conceptEvaluating, setConceptEvaluating] = useState<boolean>(false);
  const [conceptEvaluation, setConceptEvaluation] = useState<AnswerEvaluation | null>(null);

  // MCQ handlers
  const handleSelectOption = (idx: number) => {
    if (isMcqSubmitted) return;
    setSelectedMcqOption(idx);
    setIsMcqSubmitted(true);
  };

  const handleResetMcq = () => {
    setSelectedMcqOption(null);
    setIsMcqSubmitted(false);
  };

  // Evaluate Short Answer via backend tutor endpoint
  const evaluateAnswer = async (
    questionText: string,
    studentAnswer: string,
    sampleAnswer: string,
    keyPoints?: string[],
    concept?: string,
  ): Promise<AnswerEvaluation | null> => {
    try {
      const response = await fetch('/api/study-kit/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionText,
          studentAnswer,
          sampleAnswer,
          keyPoints,
          concept,
        }),
      });
      const data = await response.json();
      if (data.success && data.evaluation) {
        return data.evaluation;
      }
      return null;
    } catch (err) {
      console.error('Answer evaluation failed:', err);
      return null;
    }
  };

  const handleGradeShortAnswer = async () => {
    if (!shortAnswerInput.trim()) return;
    setShortEvaluating(true);
    const res = await evaluateAnswer(
      questions.shortAnswer.question,
      shortAnswerInput,
      questions.shortAnswer.sampleAnswer,
      questions.shortAnswer.keyPoints,
    );
    setShortEvaluation(res);
    setShortEvaluating(false);
  };

  const handleGradeConceptual = async () => {
    if (!conceptInput.trim()) return;
    setConceptEvaluating(true);
    const res = await evaluateAnswer(
      questions.conceptualApplication.question,
      conceptInput,
      questions.conceptualApplication.sampleAnswer,
      undefined,
      questions.conceptualApplication.conceptApplied,
    );
    setConceptEvaluation(res);
    setConceptEvaluating(false);
  };

  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-8">
      {/* Section Header */}
      <div className="pb-4 border-b border-slate-100">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Section 02
        </div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          Practice Exam Questions
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          3 distinct practice questions generated strictly from your uploaded material.
        </p>
      </div>

      {/* QUESTION 1: Multiple Choice Question (MCQ) */}
      <div className="space-y-4 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
              Q1
            </span>
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Multiple Choice Question (MCQ)
            </span>
          </div>

          {isMcqSubmitted && (
            <button
              type="button"
              onClick={handleResetMcq}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Question</span>
            </button>
          )}
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug">
          {questions.mcq.question}
        </h3>

        {/* Options */}
        <div className="space-y-2.5">
          {questions.mcq.options.map((opt, idx) => {
            const isSelected = selectedMcqOption === idx;
            const isCorrect = idx === questions.mcq.correctOptionIndex;

            let optionStyle =
              'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 bg-white text-slate-800';

            if (isMcqSubmitted) {
              if (isCorrect) {
                optionStyle = 'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-medium ring-1 ring-emerald-500/20';
              } else if (isSelected && !isCorrect) {
                optionStyle = 'border-rose-400 bg-rose-50/80 text-rose-950 line-through';
              } else {
                optionStyle = 'border-slate-200 bg-slate-50/40 text-slate-400 opacity-60';
              }
            } else if (isSelected) {
              optionStyle = 'border-indigo-600 bg-indigo-50/60 text-indigo-950';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                disabled={isMcqSubmitted}
                className={`w-full p-3.5 rounded-xl border text-left text-sm transition-all duration-150 flex items-start gap-3 ${optionStyle}`}
              >
                <span
                  className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold ${
                    isMcqSubmitted && isCorrect
                      ? 'bg-emerald-600 text-white'
                      : isMcqSubmitted && isSelected && !isCorrect
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {optionLetters[idx]}
                </span>

                <span className="flex-1 pt-0.5 leading-relaxed">{opt}</span>

                {isMcqSubmitted && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isMcqSubmitted && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* MCQ Feedback & Explanation */}
        {isMcqSubmitted && (
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
              selectedMcqOption === questions.mcq.correctOptionIndex
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              {selectedMcqOption === questions.mcq.correctOptionIndex ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Correct! Option {optionLetters[questions.mcq.correctOptionIndex]} is the verified answer.</span>
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>
                    Incorrect. The correct answer is Option{' '}
                    {optionLetters[questions.mcq.correctOptionIndex]}.
                  </span>
                </>
              )}
            </div>
            <p className="pt-0.5">{questions.mcq.explanation}</p>
          </div>
        )}
      </div>

      <div className="h-px bg-slate-100" />

      {/* QUESTION 2: Short Answer Question */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
            Q2
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Short Answer Question
          </span>
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug">
          {questions.shortAnswer.question}
        </h3>

        {/* Student Draft Area */}
        <div className="space-y-2">
          <textarea
            value={shortAnswerInput}
            onChange={(e) => setShortAnswerInput(e.target.value)}
            rows={3}
            placeholder="Type your answer here to test yourself..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGradeShortAnswer}
              disabled={shortEvaluating || !shortAnswerInput.trim()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                !shortAnswerInput.trim()
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {shortEvaluating ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Grading Answer...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Grade My Answer with AI Tutor</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowShortSample(!showShortSample)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 transition-colors"
            >
              {showShortSample ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Sample Answer</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal Sample High-Scoring Answer</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Tutor Feedback Card */}
        {shortEvaluation && (
          <div className="p-4 bg-indigo-50/50 border border-indigo-200/80 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-indigo-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" />
                Tutor Score: {shortEvaluation.score}/5 · {shortEvaluation.status}
              </span>
            </div>
            <p className="italic text-indigo-950">{shortEvaluation.encouragingNote}</p>
            {shortEvaluation.strengths.length > 0 && (
              <div>
                <span className="font-medium text-emerald-800">Strengths:</span>
                <ul className="list-disc list-inside text-slate-700 pl-1">
                  {shortEvaluation.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {shortEvaluation.areasToImprove.length > 0 && (
              <div>
                <span className="font-medium text-amber-800">Areas to Refine:</span>
                <ul className="list-disc list-inside text-slate-700 pl-1">
                  {shortEvaluation.areasToImprove.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Sample Answer Reveal Box */}
        {showShortSample && (
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3 text-xs">
            <div>
              <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Sample High-Scoring Answer:
              </div>
              <p className="text-slate-700 leading-relaxed font-sans">
                {questions.shortAnswer.sampleAnswer}
              </p>
            </div>

            {questions.shortAnswer.keyPoints && questions.shortAnswer.keyPoints.length > 0 && (
              <div className="pt-2 border-t border-slate-200/60">
                <div className="font-semibold text-slate-800 mb-1">
                  Key Criteria for Full Marks:
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  {questions.shortAnswer.keyPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="h-px bg-slate-100" />

      {/* QUESTION 3: Conceptual Application Question */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
            Q3
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Conceptual Application Question
          </span>
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug">
          {questions.conceptualApplication.question}
        </h3>

        {/* Scenario Context Highlight */}
        {questions.conceptualApplication.realWorldScenario && (
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/70 text-xs text-slate-700 space-y-1">
            <span className="font-semibold text-slate-900">Scenario Context:</span>{' '}
            <span>{questions.conceptualApplication.realWorldScenario}</span>
            <div className="text-[11px] text-indigo-600 font-medium pt-1">
              Concept in Focus: {questions.conceptualApplication.conceptApplied}
            </div>
          </div>
        )}

        {/* Student Draft Area */}
        <div className="space-y-2">
          <textarea
            value={conceptInput}
            onChange={(e) => setConceptInput(e.target.value)}
            rows={3}
            placeholder="Explain how the key concept resolves or applies to this real-world scenario..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGradeConceptual}
              disabled={conceptEvaluating || !conceptInput.trim()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                !conceptInput.trim()
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {conceptEvaluating ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Grading Application...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Grade My Application with AI Tutor</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowConceptSample(!showConceptSample)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 transition-colors"
            >
              {showConceptSample ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Exemplar</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal High-Scoring Exemplar</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Tutor Feedback Card */}
        {conceptEvaluation && (
          <div className="p-4 bg-indigo-50/50 border border-indigo-200/80 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-indigo-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" />
                Application Score: {conceptEvaluation.score}/5 · {conceptEvaluation.status}
              </span>
            </div>
            <p className="italic text-indigo-950">{conceptEvaluation.encouragingNote}</p>
            {conceptEvaluation.strengths.length > 0 && (
              <div>
                <span className="font-medium text-emerald-800">Strengths:</span>
                <ul className="list-disc list-inside text-slate-700 pl-1">
                  {conceptEvaluation.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {conceptEvaluation.areasToImprove.length > 0 && (
              <div>
                <span className="font-medium text-amber-800">Areas to Refine:</span>
                <ul className="list-disc list-inside text-slate-700 pl-1">
                  {conceptEvaluation.areasToImprove.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Exemplar Reveal */}
        {showConceptSample && (
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 text-xs">
            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Exemplar High-Scoring Answer:
            </div>
            <p className="text-slate-700 leading-relaxed font-sans">
              {questions.conceptualApplication.sampleAnswer}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

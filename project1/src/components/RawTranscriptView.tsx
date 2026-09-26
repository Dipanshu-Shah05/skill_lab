import React, { useState } from 'react';
import { StudyKit } from '../types';
import { FileCode, Copy, Check, Download } from 'lucide-react';

interface RawTranscriptViewProps {
  kit: StudyKit;
}

export const RawTranscriptView: React.FC<RawTranscriptViewProps> = ({ kit }) => {
  const [copied, setCopied] = useState<boolean>(false);

  // Generate standardized markdown layout conforming precisely to the layout prompt
  const getStandardizedMarkdown = () => {
    if (kit.formattedMarkdown && kit.formattedMarkdown.includes('### 1. Key Concepts & Summaries')) {
      return kit.formattedMarkdown;
    }

    const conceptsMd = kit.keyConcepts
      .map((c) => `- **${c.concept}**: ${c.summary}`)
      .join('\n\n');

    const mcq = kit.practiceQuestions.mcq;
    const short = kit.practiceQuestions.shortAnswer;
    const conceptual = kit.practiceQuestions.conceptualApplication;

    const mcqMd = `- **Multiple Choice Question (MCQ)**:
  ${mcq.question}
  A) ${mcq.options[0]}
  B) ${mcq.options[1]}
  C) ${mcq.options[2]}
  D) ${mcq.options[3]}
  *Correct Answer:* Option ${['A', 'B', 'C', 'D'][mcq.correctOptionIndex]}
  *Explanation:* ${mcq.explanation}`;

    const shortMd = `- **Short Answer Question**:
  ${short.question}
  *Sample High-Scoring Answer:* ${short.sampleAnswer}`;

    const conceptualMd = `- **Conceptual Application Question**:
  ${conceptual.question}
  ${conceptual.realWorldScenario ? `*Scenario Context:* ${conceptual.realWorldScenario}\n  ` : ''}*Sample Answer:* ${conceptual.sampleAnswer}`;

    const flashcardsJson = JSON.stringify(
      kit.flashcards.map(({ front, back }) => ({ front, back })),
      null,
      2
    );

    return `### 1. Key Concepts & Summaries
${conceptsMd}

### 2. Practice Exam Questions
${mcqMd}

${shortMd}

${conceptualMd}

### 3. Flashcard Set (JSON Format)
\`\`\`json
${flashcardsJson}
\`\`\``;
  };

  const markdownContent = getStandardizedMarkdown();

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${kit.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-study-kit.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-600" />
            Standard Layout Transcript
          </h3>
          <p className="text-xs text-slate-500">
            Formatted strictly according to the academic study kit layout specification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy Full Transcript</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      <div className="relative">
        <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono leading-relaxed overflow-x-auto max-h-[500px] select-all whitespace-pre-wrap">
          {markdownContent}
        </pre>
      </div>
    </div>
  );
};

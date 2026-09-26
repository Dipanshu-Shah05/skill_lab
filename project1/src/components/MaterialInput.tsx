import React, { useState, useRef, ChangeEvent } from 'react';
import { Difficulty, UploadedFileItem } from '../types';
import { DifficultyRadio } from './DifficultyRadio';
import { SAMPLE_MATERIALS, SampleMaterial } from '../data/sampleMaterials';
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  Sparkles,
  BookOpen,
  Trash2,
  AlertCircle,
  FileCode,
} from 'lucide-react';

interface MaterialInputProps {
  onGenerate: (data: {
    text: string;
    images: { mimeType: string; data: string; fileName?: string }[];
    difficulty: Difficulty;
  }) => Promise<void>;
  isLoading: boolean;
}

export const MaterialInput: React.FC<MaterialInputProps> = ({
  onGenerate,
  isLoading,
}) => {
  const [text, setText] = useState<string>('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handleSelectSample = (sample: SampleMaterial) => {
    setText(sample.content);
    setDifficulty(sample.difficulty);
    setErrorMsg(null);
  };

  const handleClear = () => {
    setText('');
    setUploadedFiles([]);
    setErrorMsg(null);
  };

  // Convert File to Base64
  const processFile = async (file: File): Promise<UploadedFileItem | null> => {
    // Validate type: images or text
    const isImage = file.type.startsWith('image/');
    const isText = file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt');

    if (!isImage && !isText) {
      setErrorMsg(`Unsupported file type: ${file.name}. Please upload images (PNG, JPG, WebP) or text files.`);
      return null;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg(`File too large: ${file.name}. Max size is 15MB.`);
      return null;
    }

    if (isText) {
      // Read text directly into text field
      const textContent = await file.text();
      setText((prev) => (prev ? prev + '\n\n' + textContent : textContent));
      return null;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        // Strip data:image/...;base64, prefix for the raw base64 string
        const base64Data = result.includes(',') ? result.split(',')[1] : result;

        resolve({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          name: file.name,
          size: file.size,
          mimeType: file.type || 'image/jpeg',
          base64Data,
          previewUrl: result,
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);

    const newItems: UploadedFileItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const item = await processFile(files[i]);
      if (item) {
        newItems.push(item);
      }
    }

    if (newItems.length > 0) {
      setUploadedFiles((prev) => [...prev, ...newItems]);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasText = text.trim().length > 0;
    const hasFiles = uploadedFiles.length > 0;

    if (!hasText && !hasFiles) {
      setErrorMsg('Please enter study notes or upload document images before generating.');
      return;
    }

    setErrorMsg(null);
    await onGenerate({
      text: text.trim(),
      images: uploadedFiles.map((f) => ({
        mimeType: f.mimeType,
        data: f.base64Data,
        fileName: f.name,
      })),
      difficulty,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-6">
      {/* Header & Preset Samples */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Upload or Paste Study Material
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Transform lectures, textbook chapters, or photos of handwritten notes into a tailored exam kit.
            </p>
          </div>

          {(text || uploadedFiles.length > 0) && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          )}
        </div>

        {/* 1-Click Preset Samples */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-500 mb-2 flex items-center gap-1.5">
            <span>Quick test with academic sample:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_MATERIALS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                disabled={isLoading}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 rounded-md transition-colors border border-transparent hover:border-indigo-200 text-left"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Text Input Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
            <span>Study Notes & Text</span>
            <span>
              {wordCount.toLocaleString()} words · {charCount.toLocaleString()} characters
            </span>
          </div>

          <div className="relative">
            <textarea
              value={text}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
                setText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              disabled={isLoading}
              rows={8}
              placeholder="Paste raw lecture notes, article excerpts, chapter summaries, textbook sections, or syllabus objectives here..."
              className="w-full px-4 py-3 text-sm text-slate-800 placeholder-slate-400 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y leading-relaxed font-sans"
            />
          </div>
        </div>

        {/* Document Image & Notes Upload Dropzone */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
            <span className="flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
              Document Images & Handwritten Notes
            </span>
            <span className="text-slate-400 text-xs">
              Photos of textbook pages, slides, whiteboards (PNG, JPG, WebP)
            </span>
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/60'
                : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60 bg-slate-50/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.txt,.md"
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-indigo-600 hover:underline">
                  Click to browse photos
                </span>{' '}
                or drag & drop notes here
              </div>
              <p className="text-[11px] text-slate-400">
                Supports camera snapshots of book pages, handwriting, and presentation slides
              </p>
            </div>
          </div>

          {/* Uploaded File Previews */}
          {uploadedFiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="relative group bg-white border border-slate-200 rounded-xl p-2 shadow-2xs overflow-hidden flex flex-col"
                >
                  <div className="aspect-4/3 rounded-lg overflow-hidden bg-slate-100 mb-2 relative">
                    <img
                      src={file.previewUrl}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="truncate text-xs font-medium text-slate-800" title={file.name}>
                    {file.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {(file.size / 1024).toFixed(0)} KB
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file.id);
                    }}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full bg-slate-900/70 hover:bg-rose-600 text-white flex items-center justify-center opacity-90 transition-colors shadow-xs"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Target Difficulty Radio Selection */}
        <div className="pt-2 border-t border-slate-100">
          <DifficultyRadio
            value={difficulty}
            onChange={setDifficulty}
            disabled={isLoading}
          />
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMsg}</div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || (!text.trim() && uploadedFiles.length === 0)}
            className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2.5 shadow-sm transition-all duration-150 ${
              isLoading || (!text.trim() && uploadedFiles.length === 0)
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] shadow-indigo-600/20'
            }`}
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Analyzing Material & Synthesizing Study Kit...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  Generate {difficulty.toUpperCase()} Study Kit (Concepts, Quiz & Flashcards)
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

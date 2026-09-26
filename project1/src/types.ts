export type Difficulty = 'easy' | 'medium' | 'hard';

export interface KeyConcept {
  concept: string;
  summary: string;
}

export interface McqQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface ShortAnswerQuestion {
  question: string;
  sampleAnswer: string;
  keyPoints: string[];
}

export interface ConceptualApplicationQuestion {
  question: string;
  conceptApplied: string;
  realWorldScenario: string;
  sampleAnswer: string;
}

export interface PracticeQuestions {
  mcq: McqQuestion;
  shortAnswer: ShortAnswerQuestion;
  conceptualApplication: ConceptualApplicationQuestion;
}

export interface Flashcard {
  front: string;
  back: string;
  mastered?: boolean;
}

export interface StudyKit {
  id: string;
  title: string;
  difficulty: Difficulty;
  keyConcepts: KeyConcept[];
  practiceQuestions: PracticeQuestions;
  flashcards: Flashcard[];
  formattedMarkdown: string;
  createdAt: string;
  sourcePreview?: string;
  hasImages?: boolean;
}

export interface AnswerEvaluation {
  score: number;
  status: 'Excellent' | 'Good' | 'Needs Improvement' | string;
  strengths: string[];
  areasToImprove: string[];
  encouragingNote: string;
}

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  base64Data: string;
  previewUrl: string;
}

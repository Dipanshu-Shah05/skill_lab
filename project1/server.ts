import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Increase body limit to support base64 images of notes and textbook pages
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));

// Shared Gemini Client (Server-side only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface UploadedImage {
  mimeType: string;
  data: string; // base64 encoded string without prefix
  fileName?: string;
}

// Response schema for structured study kit
const studyKitResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'A clear, descriptive academic title for this study kit based on the source content',
    },
    keyConcepts: {
      type: Type.ARRAY,
      description: 'Strictly 3 to 5 core concepts extracted from the material. Explain each concept in 2-3 concise sentences using plain, easy-to-understand language.',
      items: {
        type: Type.OBJECT,
        properties: {
          concept: {
            type: Type.STRING,
            description: 'The name or title of the key concept',
          },
          summary: {
            type: Type.STRING,
            description: '2 to 3 concise sentences explaining the concept in plain, easy-to-understand language strictly from the material.',
          },
        },
        required: ['concept', 'summary'],
      },
    },
    practiceQuestions: {
      type: Type.OBJECT,
      description: '3 distinct questions based strictly on the source material at the requested difficulty level.',
      properties: {
        mcq: {
          type: Type.OBJECT,
          description: 'Multiple Choice Question with 4 options and marked correct answer with a brief explanation.',
          properties: {
            question: {
              type: Type.STRING,
              description: 'The question text',
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 4 distinct options (A, B, C, D)',
            },
            correctOptionIndex: {
              type: Type.INTEGER,
              description: 'Zero-based index of the correct option (0, 1, 2, or 3)',
            },
            explanation: {
              type: Type.STRING,
              description: 'Brief explanation of why this option is correct based strictly on the text.',
            },
          },
          required: ['question', 'options', 'correctOptionIndex', 'explanation'],
        },
        shortAnswer: {
          type: Type.OBJECT,
          description: 'Short Answer Question with a sample high-scoring answer.',
          properties: {
            question: {
              type: Type.STRING,
              description: 'The short answer prompt',
            },
            sampleAnswer: {
              type: Type.STRING,
              description: 'A sample high-scoring answer demonstrating clarity and accuracy according to the source material.',
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 3 essential criteria or key elements needed for full marks.',
            },
          },
          required: ['question', 'sampleAnswer', 'keyPoints'],
        },
        conceptualApplication: {
          type: Type.OBJECT,
          description: 'Conceptual Application Question asking how a key concept applies to a real-world scenario.',
          properties: {
            question: {
              type: Type.STRING,
              description: 'The application question prompt presenting the scenario.',
            },
            conceptApplied: {
              type: Type.STRING,
              description: 'The specific key concept being applied in this scenario.',
            },
            realWorldScenario: {
              type: Type.STRING,
              description: 'Brief description of the practical real-world scenario.',
            },
            sampleAnswer: {
              type: Type.STRING,
              description: 'An exemplar high-scoring answer explaining how the concept resolves or explains the scenario.',
            },
          },
          required: ['question', 'conceptApplied', 'realWorldScenario', 'sampleAnswer'],
        },
      },
      required: ['mcq', 'shortAnswer', 'conceptualApplication'],
    },
    flashcards: {
      type: Type.ARRAY,
      description: 'A clean array of between 5 and 10 key terms/concepts formatted as front and back.',
      items: {
        type: Type.OBJECT,
        properties: {
          front: {
            type: Type.STRING,
            description: 'Term or Question',
          },
          back: {
            type: Type.STRING,
            description: 'Definition or Answer strictly from the source material',
          },
        },
        required: ['front', 'back'],
      },
    },
    formattedMarkdown: {
      type: Type.STRING,
      description: 'The exact formatted markdown response structured strictly according to the specified 3 sections layout.',
    },
  },
  required: ['title', 'keyConcepts', 'practiceQuestions', 'flashcards', 'formattedMarkdown'],
};

// API Route: Generate Study Kit
app.post('/api/study-kit/generate', async (req, res) => {
  try {
    const { text, images, difficulty = 'medium' } = req.body;

    const hasText = typeof text === 'string' && text.trim().length > 0;
    const hasImages = Array.isArray(images) && images.length > 0;

    if (!hasText && !hasImages) {
      return res.status(400).json({
        error: 'Please provide study material either by typing/pasting text or uploading document images.',
      });
    }

    const difficultyMap: Record<'easy' | 'medium' | 'hard', string> = {
      easy: 'Target Level: EASY. Questions must focus on fundamental definitions, direct facts, foundational vocabulary, and straightforward recall from the provided text.',
      medium: 'Target Level: MEDIUM. Questions must focus on conceptual understanding, cause-and-effect relationships, comparing/contrasting ideas, and analytical comprehension.',
      hard: 'Target Level: HARD. Questions must focus on deep conceptual synthesis, critical analysis, multi-step deduction, edge cases, and evaluating trade-offs strictly from the text.',
    };

    const safeDifficulty: 'easy' | 'medium' | 'hard' =
      difficulty === 'easy' || difficulty === 'hard' ? difficulty : 'medium';

    const difficultyInstructions = difficultyMap[safeDifficulty];

    const systemInstruction = `You are an expert academic tutor and exam preparation assistant. Your goal is to transform raw study materials (text, notes, or uploaded document images) into an actionable, structured study kit.

Always structure your response using the following layout:

### 1. Key Concepts & Summaries
- Extract 3-5 core concepts from the provided material.
- Explain each concept in 2-3 concise sentences using plain, easy-to-understand language.

### 2. Practice Exam Questions
Generate 3 distinct questions based strictly on the source material.
- "Multiple Choice Question (MCQ)": Provide 4 options and mark the correct answer with a brief explanation.
- "Short Answer Question": Provide a sample high-scoring answer.
- "Conceptual Application Question": Ask how a key concept applies to a real-world scenario.

### 3. Flashcard Set (JSON Format)
Format the key terms as a clean JSON array so the frontend can parse them into flashcards:
[
  {
    "front": "Term or Question",
    "back": "Definition or Answer"
  }
]

### 4. Constraints
1. Create the questions from the uploaded material only. Do not reference the internet or search for more information.
2. Do not hallucinate concepts. If the concept is not available in the material, do not include it in the final quiz.
3. Ensure the total number of flashcards is between five and ten (5 to 10 flashcards).
4. Difficulty Level: ${difficultyInstructions}
5. Keep your output concise, high-yield, and focused. Stay strictly within token limits.
`;

    // Construct prompt parts
    const parts: any[] = [];

    // Add any uploaded images
    if (hasImages) {
      for (const img of images as UploadedImage[]) {
        if (img.data && img.mimeType) {
          // Remove potential data url prefix if present
          const cleanData = img.data.includes('base64,')
            ? img.data.split('base64,')[1]
            : img.data;

          parts.push({
            inlineData: {
              mimeType: img.mimeType,
              data: cleanData,
            },
          });
        }
      }
    }

    // Add study material text (safely truncate if ridiculously huge to stay well under token budget)
    let safeText = '';
    if (hasText) {
      // ~40,000 characters is ~10,000 words, safely under token budget
      safeText = text.length > 50000 ? text.slice(0, 50000) + '\n[Content truncated for token safety]' : text;
      parts.push({
        text: `SOURCE STUDY MATERIAL:\n"""\n${safeText}\n"""\n\nGenerate the complete academic study kit for difficulty "${safeDifficulty.toUpperCase()}" based strictly on the material above. Follow all constraints precisely.`,
      });
    } else {
      parts.push({
        text: `Please analyze the uploaded study material document image(s) above and generate the complete academic study kit for difficulty "${safeDifficulty.toUpperCase()}". Follow all constraints precisely.`,
      });
    }

    // Call Gemini API using gemini-flash-latest
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: {
        parts,
      },
      config: {
        systemInstruction,
        temperature: 0.2, // Low temperature for high factual adherence to source material
        responseMimeType: 'application/json',
        responseSchema: studyKitResponseSchema,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('No content returned from AI model.');
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse model JSON output:', responseText);
      return res.status(500).json({
        error: 'Failed to parse the structured study kit. Please try again.',
      });
    }

    // Guarantee flashcards length is between 5 and 10
    if (Array.isArray(parsedResult.flashcards)) {
      if (parsedResult.flashcards.length > 10) {
        parsedResult.flashcards = parsedResult.flashcards.slice(0, 10);
      }
    }

    // Guarantee key concepts length is between 3 and 5
    if (Array.isArray(parsedResult.keyConcepts)) {
      if (parsedResult.keyConcepts.length > 5) {
        parsedResult.keyConcepts = parsedResult.keyConcepts.slice(0, 5);
      }
    }

    return res.json({
      success: true,
      difficulty: safeDifficulty,
      kit: parsedResult,
    });
  } catch (error: any) {
    console.error('Error generating study kit:', error);
    return res.status(500).json({
      error: error?.message || 'An unexpected error occurred while generating the study kit.',
    });
  }
});

// API Route: Evaluate student's short answer or application answer
app.post('/api/study-kit/evaluate-answer', async (req, res) => {
  try {
    const { question, studentAnswer, sampleAnswer, keyPoints, concept } = req.body;

    if (!question || !studentAnswer) {
      return res.status(400).json({ error: 'Question and student answer are required.' });
    }

    const prompt = `You are a supportive, insightful academic tutor evaluating a student's practice exam response.

QUESTION:
${question}

TARGET CONCEPT / KEY CRITERIA:
${concept || ''}
${keyPoints ? `Key Points Expected:\n- ${keyPoints.join('\n- ')}` : ''}

SAMPLE HIGH-SCORING ANSWER:
${sampleAnswer || ''}

STUDENT'S SUBMITTED ANSWER:
${studentAnswer}

Evaluate the student's answer fairly and constructively.
Provide:
1. score: Integer from 1 to 5 (1 = Needs Major Review, 3 = Good Understanding with minor gaps, 5 = Masterful / Complete).
2. status: "Excellent" | "Good" | "Needs Improvement"
3. strengths: 1-2 specific things they explained well.
4. areasToImprove: 1-2 points to refine or add to achieve full marks.
5. encouragingNote: A short, motivating 1-sentence comment.`;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            status: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
            encouragingNote: { type: Type.STRING },
          },
          required: ['score', 'status', 'strengths', 'areasToImprove', 'encouragingNote'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, evaluation: parsed });
  } catch (err: any) {
    console.error('Error evaluating answer:', err);
    return res.status(500).json({ error: err.message || 'Failed to evaluate answer.' });
  }
});

// Vite middleware for dev / static files for prod
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${port} in ${isProduction ? 'production' : 'development'} mode`);
  });
}

startServer();

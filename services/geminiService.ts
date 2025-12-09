import { GoogleGenAI, Type } from "@google/genai";
import { Language, Difficulty, Question, QuestionType, Lesson } from '../types';

// Helper to get today's date for consistent "daily" content if needed
const getTodayString = () => new Date().toISOString().split('T')[0];

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Mocks for fallback if API fails or for initial state
const FALLBACK_LESSON: Lesson = {
  id: 'fallback-1',
  title: 'Basics 1',
  description: 'Learn the essentials',
  xpReward: 15,
  completed: false,
  locked: false,
  color: 'green',
  icon: 'star',
  questions: [
    {
      id: 'q1',
      type: QuestionType.MULTIPLE_CHOICE,
      prompt: 'How do you say "Hello"?',
      correctAnswer: 'Bonjour',
      options: ['Bonjour', 'Au revoir', 'Merci', 'S\'il vous plaît']
    },
    {
      id: 'q2',
      type: QuestionType.TRANSLATE_TO_SOURCE,
      prompt: 'Un chat noir',
      correctAnswer: 'A black cat',
      options: ['A black cat', 'A white dog', 'The cat is black', 'A cat']
    }
  ]
};

export const generateLessonContent = async (
  topic: string,
  targetLang: Language,
  sourceLang: Language,
  difficulty: Difficulty
): Promise<Question[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a language lesson for a ${difficulty} learner. 
      Source Language: ${sourceLang}. Target Language: ${targetLang}. 
      Topic: ${topic}.
      Generate 5 distinct questions. 
      Include a mix of Multiple Choice and Translation.
      For 'SPEAKING' type, the prompt is what the user should say in ${targetLang}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, enum: [
                'TRANSLATE_TO_TARGET',
                'TRANSLATE_TO_SOURCE',
                'MULTIPLE_CHOICE',
                'SPEAKING'
              ]},
              prompt: { type: Type.STRING },
              correctAnswer: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Only for MULTIPLE_CHOICE, provide 4 options including the correct one." 
              }
            },
            required: ['id', 'type', 'prompt', 'correctAnswer']
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as Question[];
      return data;
    }
    return FALLBACK_LESSON.questions;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return FALLBACK_LESSON.questions;
  }
};

export const checkPronunciationWithAI = async (
  audioBlob: Blob,
  targetPhrase: string
): Promise<{ score: number; feedback: string }> => {
  try {
    // Convert Blob to Base64
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onloadend = async () => {
        const base64data = (reader.result as string).split(',')[1];
        
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: 'audio/wav', // Assuming recorder output is wav or webm, Gemini handles common types
                    data: base64data
                  }
                },
                {
                  text: `The user is trying to say the phrase: "${targetPhrase}". 
                  Analyze their pronunciation.
                  Return a JSON object with:
                  1. 'score' (integer 0-100)
                  2. 'feedback' (string, max 15 words, encouraging but specific).`
                }
              ]
            },
            config: {
              responseMimeType: "application/json",
               responseSchema: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  feedback: { type: Type.STRING }
                },
                required: ['score', 'feedback']
              }
            }
          });

          if (response.text) {
            const result = JSON.parse(response.text);
            resolve(result);
          } else {
            resolve({ score: 80, feedback: "Good effort, but I couldn't hear you clearly." });
          }
        } catch (e) {
          console.error(e);
          resolve({ score: 0, feedback: "Error processing audio." });
        }
      };
      reader.readAsDataURL(audioBlob);
    });
  } catch (error) {
    console.error("Audio Processing Error:", error);
    return { score: 0, feedback: "Something went wrong." };
  }
};

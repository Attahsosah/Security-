import { GoogleGenAI, Type } from "@google/genai";
import { DayTopic, DailyContent } from "../types";

// Helper to ensure API key exists
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API_KEY found in environment.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateDailyContent = async (topic: DayTopic): Promise<DailyContent | null> => {
  const ai = getClient();
  if (!ai) return null;

  const prompt = `
    You are an expert CompTIA Security+ SY0-701 instructor.
    Generate a study plan for Day ${topic.day}: "${topic.title}".
    
    The output must strictly follow this JSON schema:
    {
      "planPoints": ["Array of strings, 4-hour study breakdown"],
      "videoTitles": ["Array of strings, relevant Professor Messer video titles (no URLs)"],
      "notesChecklist": ["Array of strings, key concepts to note"],
      "reviewChecklist": ["Array of strings, review questions"],
      "questions": [
        {
          "id": "q1...q10",
          "type": "MCQ",
          "question": "The question text",
          "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
          "correctAnswer": "The full string of the correct option",
          "explanation": "Why it is correct"
        },
        {
          "id": "s1...s3",
          "type": "SCENARIO",
          "question": "A short scenario description and question",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "The full string of the correct option",
          "explanation": "Detailed analysis"
        },
        {
          "id": "p1",
          "type": "PBQ",
          "question": "A simulation task description (e.g., Configure a firewall ACL...)",
          "explanation": "The correct configuration or steps required",
          "correctAnswer": "The solution description"
        }
      ],
      "flashcards": [
        {
          "id": "f1...f7",
          "term": "Key term (e.g. CIA Triad)",
          "definition": "Clear, concise definition"
        }
      ]
    }

    Requirements:
    - 10 MCQs
    - 3 Scenario Questions
    - 1 PBQ (Performance Based Question) description
    - 5-7 Flashcards for key terms
    - Ensure questions are relevant to SY0-701 and the specific topic "${topic.title}".
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            videoTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
            notesChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            reviewChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["MCQ", "SCENARIO", "PBQ"] },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ["id", "type", "question", "explanation", "correctAnswer"]
              }
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING }
                },
                required: ["id", "term", "definition"]
              }
            }
          },
          required: ["planPoints", "videoTitles", "notesChecklist", "reviewChecklist", "questions", "flashcards"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as DailyContent;
    }
    return null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Return fallback data or handle error in UI
    return null;
  }
};
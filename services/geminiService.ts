import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ExtractionResult, EventType, SyllabusEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper for exponential backoff to handle Rate Limits
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function retryWithBackoff<T>(fn: () => Promise<T>, retries = 3, baseDelay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    // Check for 429 or Resource Exhausted errors
    const isRateLimit = error?.status === 429 || 
                        error?.code === 429 || 
                        error?.message?.includes('429') || 
                        error?.status === 'RESOURCE_EXHAUSTED';

    if (retries > 0 && isRateLimit) {
      console.warn(`Rate limit hit. Retrying in ${baseDelay}ms... (${retries} attempts left)`);
      await wait(baseDelay);
      return retryWithBackoff(fn, retries - 1, baseDelay * 2);
    }
    throw error;
  }
}

export const parseSyllabus = async (
  base64Data: string, 
  mimeType: string
): Promise<ExtractionResult> => {
  try {
    const modelId = 'gemini-2.5-flash'; 
    
    // We strictly define the schema to ensure consistent JSON output
    // Wrapped in retry logic to handle potential 429s
    const response = await retryWithBackoff<GenerateContentResponse>(() => ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Analyze this syllabus document. 
            Extract the following:
            1. Course Code (e.g., "MATH 2030", "EECS 1011"). If not explicitly found, try to infer it from the title.
            2. Course Name (e.g., "Calculus II", "Introduction to Computing").
            3. Professor/Instructor Name.
            4. Grading Policy/Breakdown.
            5. All significant dates for graded assessments.
            
            IMPORTANT RULES:
            1. ONLY extract actionable items: Exams, Quizzes, Assignments, Projects.
            2. DO NOT include holidays, university breaks, "no class" days, or administrative dates like "Syllabus Last Updated", "Classes Begin", or "Withdrawal Deadline".
            3. Ignore regular weekly class schedules.
            4. Format dates strictly as YYYY-MM-DD.
            5. Infer the year from context if missing (assume current or upcoming academic year).
            6. Classify each event into: EXAM, QUIZ, ASSIGNMENT, PROJECT, OTHER.
            7. Extract the grading breakdown as a list of categories and their weights (e.g., "Homework": "20%").
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            courseCode: { type: Type.STRING, description: "Course code, e.g. 'MATH 2030'" },
            courseName: { type: Type.STRING, description: "Name of the course, e.g. 'Calculus II'" },
            professorName: { type: Type.STRING, description: "Name of the professor or instructor" },
            grading: {
              type: Type.ARRAY,
              description: "Grading breakdown or policy",
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, description: "Category name e.g. 'Midterm Exam'" },
                  weight: { type: Type.STRING, description: "Weight e.g. '20%' or '200 pts'" }
                }
              }
            },
            events: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Title of the event" },
                  date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
                  time: { type: Type.STRING, description: "Time of event if available, else empty" },
                  type: { 
                    type: Type.STRING, 
                    enum: [
                      EventType.EXAM, 
                      EventType.QUIZ, 
                      EventType.ASSIGNMENT, 
                      EventType.PROJECT, 
                      EventType.OTHER
                    ] 
                  },
                  description: { type: Type.STRING, description: "Any extra details" }
                },
                required: ["title", "date", "type"]
              }
            }
          }
        }
      }
    }));

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = JSON.parse(text) as ExtractionResult;
    
    // Post-process to add IDs
    const eventsWithIds = (data.events || []).map(e => ({
      ...e,
      id: crypto.randomUUID(),
      // Fallback for missing type if model hallucinates (unlikely with enum schema but safe)
      type: Object.values(EventType).includes(e.type as EventType) ? e.type : EventType.OTHER
    }));

    return {
      courseCode: data.courseCode,
      courseName: data.courseName || "Unknown Course",
      professorName: data.professorName,
      grading: data.grading || [],
      events: eventsWithIds
    };

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};

export interface ProfessorInfo {
  summary: string;
  rating?: number;
  sources: {
    web?: { uri: string; title: string };
  }[];
}

export const fetchProfessorInfo = async (name: string, course?: string): Promise<ProfessorInfo> => {
  try {
    const prompt = `Who is Professor ${name}? They teach ${course || 'university courses'}.
    Search for their teaching style, difficulty, and student ratings (e.g. from Rate My Professors).
    
    Return a valid JSON object with the following structure (do not use markdown formatting like \`\`\`json):
    {
      "summary": "A concise summary (max 150 words) of their teaching style, difficulty, and student feedback.",
      "rating": 4.2 // A number between 1.0 and 5.0 based on found ratings. Return null if not found.
    }
    `;

    // Wrapped in retry logic
    const response = await retryWithBackoff<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    }));

    let json: any = {};
    try {
        // Strip markdown if present and parse
        const cleanText = response.text?.replace(/```json|```/g, '').trim() || "{}";
        // Find first { and last }
        const firstBrace = cleanText.indexOf('{');
        const lastBrace = cleanText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
           json = JSON.parse(cleanText.substring(firstBrace, lastBrace + 1));
        } else {
           json = { summary: response.text };
        }
    } catch (e) {
        console.warn("Failed to parse JSON from professor info, falling back to raw text");
        json = { summary: response.text, rating: null };
    }

    return {
      summary: json.summary || "No information found.",
      rating: (typeof json.rating === 'number') ? json.rating : undefined,
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Error fetching professor info:", error);
    throw new Error("Failed to fetch professor information.");
  }
};

export interface StudyPlanParams {
  targetEvent: SyllabusEvent;
  sessionCount: number;
  sessionLength: string;
  timePreference: string;
}

export const generateStudySchedule = async (params: StudyPlanParams): Promise<SyllabusEvent[]> => {
  try {
    const { targetEvent, sessionCount, sessionLength, timePreference } = params;
    const prompt = `i have a test on ${targetEvent.date} called "${targetEvent.title}" for the course "${targetEvent.courseCode || targetEvent.courseName || 'Unknown'}". can you add into my schedule ${sessionCount} study sessions before that day that are each ${sessionLength} long i mostly prefer studying in the ${timePreference} for example.
    
    Return the result as a JSON list of events. 
    Dates must be in YYYY-MM-DD format. 
    Dates must be chronologically ordered leading up to the test date (${targetEvent.date}), but NOT on or after the test date.
    Include a specific time in HH:mm format based on the "${timePreference}" preference.
    Title should be "Study: ${targetEvent.title}".
    `;

    // Wrapped in retry logic
    const response = await retryWithBackoff<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              date: { type: Type.STRING, description: "YYYY-MM-DD" },
              time: { type: Type.STRING, description: "HH:mm" },
              description: { type: Type.STRING }
            },
            required: ["title", "date", "time"]
          }
        }
      }
    }));

    const text = response.text;
    if (!text) return [];

    const rawEvents = JSON.parse(text);

    return rawEvents.map((e: any) => ({
      id: crypto.randomUUID(),
      title: e.title,
      date: e.date,
      time: e.time,
      type: EventType.STUDY_SESSION,
      description: `${e.description || 'Study session'} (${params.sessionLength})`,
      courseName: targetEvent.courseName,
      courseCode: targetEvent.courseCode
    }));

  } catch (error) {
    console.error("Error generating study schedule:", error);
    throw new Error("Failed to generate study schedule.");
  }
}
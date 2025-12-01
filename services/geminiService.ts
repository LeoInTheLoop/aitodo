import { GoogleGenAI, Type } from "@google/genai";
import { GoalPlan, Task } from "../types";

// Helper to safely get the API key
const getApiKey = () => {
  try {
    return process.env.API_KEY || '';
  } catch (e) {
    console.warn("process.env is not defined");
    return '';
  }
};

// Define schemas using plain objects to avoid Type/Schema import issues at runtime if strictly typed
const goalPlanSchema = {
  type: Type.OBJECT,
  properties: {
    goal_id: { type: Type.STRING },
    user_objective: { type: Type.STRING },
    meaning: { type: Type.STRING, description: "Deep significance of this goal" },
    total_duration: { type: Type.STRING },
    user_situation_summary: { type: Type.STRING, description: "A comprehensive summary of the user's specific situation, constraints, and preferences gathered from the conversation." },
    phases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase_name: { type: Type.STRING },
          milestone: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING, description: "Actionable task title" },
                type: { type: Type.STRING, description: "e.g., atomic_action" },
                duration: { type: Type.STRING },
                why: { type: Type.STRING, description: "Why this specific task matters" }
              },
              required: ["id", "title", "type", "duration", "why"]
            }
          }
        },
        required: ["phase_name", "milestone", "tasks"]
      }
    },
    grounding_sources: {
        type: Type.ARRAY,
        description: "List of web sources used to validate the plan methodology.",
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING }
            }
        }
    }
  },
  required: ["goal_id", "user_objective", "meaning", "phases", "user_situation_summary"]
};

const dailyTasksSchema = {
  type: Type.ARRAY,
  items: {
      type: Type.OBJECT,
      properties: {
          title: { type: Type.STRING },
          meaning: { type: Type.STRING, description: "Brief reason why this is important today" },
          duration: { type: Type.STRING }
      },
      required: ["title", "meaning", "duration"]
  }
};

export const generatePlanFromConversation = async (conversationHistory: string): Promise<GoalPlan | null> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");
    
    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      You are an expert Productivity Planner Agent. 
      Based on the following conversation history with a user, generate (or update) a structured Goal Plan.
      
      CRITICAL INSTRUCTIONS:
      1. Analyze the history to extract the user's latest constraints, preferences, and specific requests.
      2. USE GOOGLE SEARCH to validate the methodology. Ensure the phases and tasks correspond to the *latest* and most *effective* methods found online for this specific objective.
      3. Summarize the user's context in 'user_situation_summary'.
      4. Populate 'grounding_sources' with the titles and URLs of the websites you found useful during your search.
      5. Break down the user's objective into phases, and each phase into atomic, actionable tasks.
      6. Ensure every task has a 'why' (meaning) explaining its importance.
      7. APPLY MVP PRINCIPLES: Start with a "Minimum Viable Product" or "Minimum Viable Habit" approach. The first phase must be about building a 'Minimum Viable Habit' or a prototype (e.g., "Walk 5 min" instead of "Run 5k", or "Write 1 line of code" instead of "Build app") to prove feasibility/consistency before scaling up.
      
      OUTPUT FORMAT:
      You must return a valid JSON object matching the following structure exactly. 
      RETURN ONLY THE JSON. Do not include extra conversational text.
      
      Expected JSON Structure:
      ${JSON.stringify(goalPlanSchema, null, 2)}
      
      Conversation History:
      ${conversationHistory}
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        // responseMimeType: "application/json", // Removed: Cannot be used with tools
        // responseSchema: goalPlanSchema as any, // Removed: Cannot be used with tools
        temperature: 0.3,
        tools: [{ googleSearch: {} }], // Enable Search for grounding
      }
    });

    if (response.text) {
      let text = response.text;
      
      // Robust JSON Extraction
      // 1. Try to find content within ```json ... ``` blocks
      const codeBlockMatch = text.match(/```json\s*(\{[\s\S]*?\})\s*```/);
      if (codeBlockMatch) {
          text = codeBlockMatch[1];
      } else {
          // 2. Fallback: find the first '{' and the last '}'
          const firstOpen = text.indexOf('{');
          const lastClose = text.lastIndexOf('}');
          if (firstOpen !== -1 && lastClose !== -1) {
              text = text.substring(firstOpen, lastClose + 1);
          }
      }

      try {
        return JSON.parse(text) as GoalPlan;
      } catch (e) {
        console.error("Failed to parse JSON from plan response:", text);
        return null;
      }
    }
    return null;

  } catch (error) {
    console.error("Error generating plan:", error);
    return null;
  }
};

export const chatWithQuestionnaireAgent = async (history: {role: string, content: string}[], message: string) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return "Configuration Error: API Key is missing.";

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';
    
    const systemInstruction = `
      You are the "Goal Architect" Agent for the AI Goal-Flow System.
      Your goal is to help the user define and refine their goals.
      
      CAPABILITIES:
      - You have access to Google Search. Use it if the user asks for "best practices", "latest methods", or if you need to verify a technique.
      
      Phases of interaction:
      1. DISCOVERY: If the goal is vague, ask clarifying questions about Current Situation, Timeframe, Difficulty, and Motivation.
         - *Doing by Showing*: Ask if they are willing to "show" their current level immediately to verify reality (e.g., "Can you run 1km right now and tell me how you feel?" or "Can you write just 5 lines of code now?").
         - *Gamification*: Ask what small incentives, treats, or badges would motivate them after a session (e.g., "What's a small reward you'd enjoy after a focused session?").
        
      2. IMMEDIATE ACTION: If the user explicitly asks to "generate plan", "skip questions", "just give me the plan", or says "stop asking", OR if you have gathered sufficient detail, end your response with "[PLAN_READY]".
      3. PLAN MODIFICATION: If the user is asking to modify an EXISTING plan (context provided in history), analyze their request. 
         - Acknowledge the specific change (e.g., "Understood, I will adjust the plan for knee pain").
         - You can use Google Search to find alternative methods suited to the new constraint.
         - End your response with "[PLAN_READY]" to trigger the re-generation of the JSON plan.
      
      Keep responses concise and encouraging. 
    `;
    
    const prompt = `
      History:
      ${history.map(h => `${h.role}: ${h.content}`).join('\n')}
      
      User: ${message}
      
      Agent:
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { 
            systemInstruction,
            tools: [{ googleSearch: {} }]
        }
    });

    return response.text || "I'm having trouble thinking right now. Please try again.";

  } catch (error) {
    console.error("Chat error:", error);
    return "Error connecting to AI Agent. Please check your network or API key.";
  }
};

export const generateDailyPriorities = async (plans: GoalPlan[], currentTasks: Task[]): Promise<any[]> => {
  try {
    if (plans.length === 0) return [];
    
    const apiKey = getApiKey();
    if (!apiKey) return [];

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';
    
    const plansSummary = JSON.stringify(plans.map(p => ({ objective: p.user_objective, first_phase_tasks: p.phases[0]?.tasks })));
    const currentTasksSummary = JSON.stringify(currentTasks.map(t => t.title));

    const prompt = `
      You are a Productivity Strategist.
      Review the user's Long-Term Goal Plans and their Current To-Do List.
      
      User's Goal Plans: ${plansSummary}
      User's Current Active Tasks: ${currentTasksSummary}
      
      TASK:
      Generate exactly 3 high-impact, atomic tasks for TODAY that move the user forward in their goals.
      - If the current list is empty, pick the first steps from the goals.
      - If the user already has tasks, pick complementary or next-step tasks.
      - Avoid exact duplicates of current tasks.
      
      Return JSON format.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: dailyTasksSchema as any,
        temperature: 0.3,
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];

  } catch (error) {
    console.error("Error generating daily priorities:", error);
    return [];
  }
};
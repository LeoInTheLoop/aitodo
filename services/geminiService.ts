import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GoalPlan, Task } from "../types";

const API_KEY = process.env.API_KEY || ''; // Ensure this environment variable is set

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Schema for the Goal Plan
const goalPlanSchema: Schema = {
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
    }
  },
  required: ["goal_id", "user_objective", "meaning", "phases", "user_situation_summary"]
};

// Schema for Daily Tasks
const dailyTasksSchema: Schema = {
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
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert Productivity Planner Agent. 
      Based on the following conversation history with a user, generate (or update) a structured Goal Plan.
      
      1. Analyze the history to extract the user's latest constraints, preferences, and specific requests.
      2. Summarize these details into the 'user_situation_summary' field.
      3. Break down the user's objective into phases, and each phase into atomic, actionable tasks.
      4. Ensure every task has a 'why' (meaning) explaining its importance.
      
      Conversation History:
      ${conversationHistory}
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: goalPlanSchema,
        temperature: 0.3,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GoalPlan;
    }
    return null;

  } catch (error) {
    console.error("Error generating plan:", error);
    return null;
  }
};

export const chatWithQuestionnaireAgent = async (history: {role: string, content: string}[], message: string) => {
  try {
    const model = 'gemini-2.5-flash';
    const systemInstruction = `
      You are the "Goal Architect" Agent for the AI Goal-Flow System.
      Your goal is to help the user define and refine their goals, but also to be responsive to their commands.
      
      Phases of interaction:
      1. DISCOVERY: If the goal is vague, ask clarifying questions about Current Situation, Timeframe, Difficulty, and Motivation.
      2. IMMEDIATE ACTION: If the user explicitly asks to "generate plan", "skip questions", "just give me the plan", or says "stop asking", OR if you have gathered sufficient detail, end your response with "[PLAN_READY]".
      3. REFINEMENT: If the user wants to change/update a plan you previously discussed (e.g., "Change the timeframe to 3 months"), acknowledge the change and end your response with "[PLAN_READY]" to trigger a re-generation.
      
      Keep responses concise and encouraging. 
    `;
    
    // Construct chat history format expected by the API if needed, 
    // but for simple turn-taking we can just use generateContent with history as context 
    // or use the chat API. Using Chat API here for better context handling.
    
    const chat = ai.chats.create({
        model,
        config: { systemInstruction }
    });
    
    const prompt = `
      History:
      ${history.map(h => `${h.role}: ${h.content}`).join('\n')}
      
      User: ${message}
      
      Agent:
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { systemInstruction }
    });

    return response.text || "I'm having trouble thinking right now. Please try again.";

  } catch (error) {
    console.error("Chat error:", error);
    return "Error connecting to AI Agent.";
  }
};

export const generateDailyPriorities = async (plans: GoalPlan[], currentTasks: Task[]): Promise<any[]> => {
  try {
    if (plans.length === 0) return [];
    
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
        responseSchema: dailyTasksSchema,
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
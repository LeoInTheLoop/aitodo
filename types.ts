export interface Task {
  id: string;
  title: string;
  meaning?: string; // "Why this matters?"
  completed: boolean;
  estimatedPomodoros: number;
  completedPomodoros: number;
}

export interface ReviewData {
  taskId: string;
  mood: 'happy' | 'neutral' | 'frustrated';
  notes: string;
  timestamp: number;
}

export interface GoalPhase {
  phase_name: string;
  milestone: string;
  tasks: GeneratedTask[];
}

export interface GeneratedTask {
  id: string;
  title: string;
  type: string;
  duration: string;
  why: string; // The meaning
}

export interface GoalPlan {
  goal_id: string;
  user_objective: string;
  meaning: string;
  total_duration: string;
  user_situation_summary: string; // Captured user context/constraints
  phases: GoalPhase[];
  grounding_sources?: { title: string; url: string }[]; // New: For Google Search results
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  isThinking?: boolean;
}

export enum ViewState {
  TODAY = 'TODAY',
  VISION = 'VISION',
  CHAT = 'CHAT',
}
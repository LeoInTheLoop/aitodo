# AI Goal-Flow System 🚀

> **From Vague Ambition to Atomic Action.**  
> An intelligent personal growth system that combines AI planning, Todo management, Pomodoro focus, and dynamic reviewing.

![Project Thumbnail](./thumbnail_placeholder.png)
*(Note: You can generate this image by taking a screenshot of the app's landing screen)*

## 📖 Introduction

Most productivity tools are static—they are just lists of things you *should* do, without knowing *why* or *how*. 

**The AI Goal-Flow System** is different. It acts as an intelligent partner (Agent) that:
1.  **Diagnoses** your current situation (instead of assuming you are ready).
2.  **Strategizes** a long-term plan grounded in real-world methodologies (via Google Search).
3.  **Atomizes** big goals into tiny, immediate actions (MVP principles).
4.  **Adapts** based on your feedback and execution.

## ✨ Key Features

### 1. 🧠 AI Goal Architect (The Agent)
The system doesn't just ask "What do you want to do?". It acts as a coach:
*   **Discovery Phase:** Asks about your current level, constraints, and timeframes.
*   **Reality Check ("Doing by Showing"):** Encourages you to prove your baseline (e.g., "Can you do 5 pushups *right now*?") before generating a plan.
*   **Gamification:** Asks what small rewards motivate you.
*   **Methodology Grounding:** Uses **Google Search** to validate plans against the latest best practices.

### 2. 🗺️ Strategic Vision (Mind Map)
*   Visualizes your path from "Day 1" to "Ultimate Goal" using an interactive **D3.js Tree**.
*   **Meaning Injection:** Every task node has a "Why," explaining the deeper significance of the action.
*   **Context Aware:** Displays a summary of your specific constraints (e.g., "User has knee pain, needs low impact") directly on the plan.

### 3. ⚡ Atomic Action ("Generate Top 3")
Stop staring at a huge list.
*   Click **"Generate Top 3"** to let the AI analyze all your long-term plans.
*   It extracts the 3 most critical, actionable steps for **TODAY**.
*   Applies **MVP Principles**: Prefers "Walk 5 mins" over "Run 5k" to ensure consistency.

### 4. 🍅 Focus & Flow
*   Integrated **Pomodoro Timer** for execution.
*   **Micro-Reviews:** After every session, log your mood and notes.
*   **Feedback Loop:** This data is intended to feed back into the AI to adjust future plans (e.g., "User felt frustrated, decrease difficulty").

## 🛠️ Technical Stack

*   **Frontend:** React 19, TypeScript, Vite.
*   **Styling:** Tailwind CSS.
*   **AI Logic:** Google Gemini API (`gemini-2.5-flash`), Google Search Grounding.
*   **Visualization:** D3.js.
*   **Icons:** Raw SVG components (No external icon libraries for lightweight performance).

## 🚀 How It Works (The Agent Loop)

1.  **Initiation:** User chats with the `Questionnaire Agent`.
2.  **Negotiation:** AI asks clarifying questions to build a `user_situation_summary`.
3.  **Generation:** `Planner Agent` creates a JSON structure with Phases, Milestones, and Atomic Tasks.
4.  **Execution:** User works on tasks in the `Today` view.
5.  **Adaptation:** User can click "Adjust with AI" on any plan to modify it based on new life circumstances.

## 📦 Getting Started

1.  **Clone the repo**
2.  **Install dependencies** (if running locally outside of the web container):
    ```bash
    npm install
    ```
3.  **Set API Key**:
    Ensure you have a valid Google Gemini API key in your environment variables.
    ```env
    API_KEY=your_gemini_api_key
    ```
4.  **Run the App**:
    ```bash
    npm run dev
    ```

## 🔮 Future Roadmap

*   **Vector Database (RAG):** Storing daily reviews to allow the AI to "remember" user patterns over months.
*   **Calendar Sync:** Pushing the "Top 3 Tasks" directly to Google Calendar.
*   **Social Accountability:** Generating "Badge" images for social media sharing upon milestone completion.

---
*Built with ❤️ using Google Gemini & React.*

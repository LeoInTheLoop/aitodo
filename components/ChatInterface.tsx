import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { ChatMessage, GoalPlan } from '../types';
import { chatWithQuestionnaireAgent, generatePlanFromConversation } from '../services/geminiService';

interface ChatInterfaceProps {
  onPlanGenerated: (plan: GoalPlan) => void;
  activePlanContext?: GoalPlan | null; // New prop for modification context
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onPlanGenerated, activePlanContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', content: 'Hi! I\'m your Goal Agent. What\'s on your mind? (e.g., "I want to run 10k")' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // When activePlanContext changes, we inject it into the conversation state
  useEffect(() => {
    if (activePlanContext) {
        setMessages(prev => [
            // Clear previous history or append? Let's append with a visual separator concept.
            // For simplicity, we reset or append a strong context message.
            ...prev,
            { 
                id: `sys-${Date.now()}`, 
                role: 'system', 
                content: `📝 Reviewing Plan: "${activePlanContext.user_objective}". I have loaded the current details. How would you like to modify or refine this? I can search the web for better methods if you like.` 
            }
        ]);
    }
  }, [activePlanContext]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      // Build history. If activePlanContext exists, we must include it in the prompt for the first turn
      // or ensure the agent knows about it.
      let fullHistory = messages.map(m => ({ role: m.role, content: m.content }));
      
      // If this is the FIRST message after clicking "Modify", we should explicitly prepend the JSON to the history context
      // sent to the AI, even if we don't show the JSON to the user in the UI.
      if (activePlanContext && messages.length > 0 && messages[messages.length - 1].role === 'system') {
          // Identify if the system message was the one we just added in the useEffect
          // We can just prepend a hidden system prompt with the JSON
          const contextMsg = {
              role: 'user' as const, 
              content: `CONTEXT: I am modifying the following plan. Please use this as the base for updates: ${JSON.stringify(activePlanContext)}. 
              My request is: ${input}`
          };
          fullHistory = [...messages.map(m => ({ role: m.role, content: m.content })), contextMsg];
      } else {
          fullHistory.push({ role: 'user', content: input });
      }

      // 1. Get Conversation Response
      const responseText = await chatWithQuestionnaireAgent(fullHistory, input);
      
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', content: responseText };
      setMessages(prev => [...prev, aiMsg]);

      // 2. Check if Plan is Ready
      if (responseText.includes('[PLAN_READY]')) {
        const loadingMsg: ChatMessage = { id: 'loading', role: 'system', content: 'Regenerating strategic plan with new insights...', isThinking: true };
        setMessages(prev => [...prev, loadingMsg]);

        // Pass the updated full history
        const historyText = fullHistory.map(m => `${m.role}: ${m.content}`).join('\n') + `\nmodel: ${responseText}`;
        const plan = await generatePlanFromConversation(historyText);

        setMessages(prev => prev.filter(m => m.id !== 'loading'));
        
        if (plan) {
            setMessages(prev => [...prev, { 
                id: 'plan-success', 
                role: 'system', 
                content: 'Plan updated! Check the "Vision" tab to see the changes.' 
            }]);
            onPlanGenerated(plan); // This will update the parent state
        } else {
             setMessages(prev => [...prev, { 
                id: 'plan-fail', 
                role: 'system', 
                content: 'Failed to update plan structure. Please try again.' 
            }]);
        }
      }

    } catch (e) {
      console.error(e);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <Icons.Brain className="w-5 h-5 text-brand-600" />
                Goal Architect
            </h3>
            {activePlanContext && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">
                    Editing: {activePlanContext.user_objective.substring(0, 20)}...
                </span>
            )}
        </div>
        
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-brand-600 text-white rounded-br-none'
                  : msg.role === 'system' 
                    ? 'bg-amber-50 text-amber-800 border border-amber-100 w-full text-center'
                    : 'bg-slate-100 text-slate-800 rounded-bl-none'
              }`}
            >
              {msg.isThinking && (
                 <span className="flex items-center gap-2">
                    <span className="animate-spin h-3 w-3 border-2 border-current border-t-transparent rounded-full"></span>
                    {msg.content}
                 </span>
              )}
              {!msg.isThinking && msg.content.replace('[PLAN_READY]', '')}
            </div>
          </div>
        ))}
        {isThinking && (
            <div className="flex justify-start">
                 <div className="bg-slate-100 rounded-2xl rounded-bl-none px-4 py-3">
                    <div className="flex gap-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                    </div>
                 </div>
            </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={activePlanContext ? "How should we adjust this plan?" : "Type your goal..."}
            className="flex-1 bg-transparent px-2 outline-none text-slate-700"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className="p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
          >
            <Icons.ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
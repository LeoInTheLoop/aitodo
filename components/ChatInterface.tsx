import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { ChatMessage, GoalPlan } from '../types';
import { chatWithQuestionnaireAgent, generatePlanFromConversation } from '../services/geminiService';

interface ChatInterfaceProps {
  onPlanGenerated: (plan: GoalPlan) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onPlanGenerated }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', content: 'Hi! I\'m your Goal Agent. What\'s on your mind? (e.g., "I want to run 10k")' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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
      // 1. Get Conversation Response
      const responseText = await chatWithQuestionnaireAgent(messages.concat(userMsg), input);
      
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', content: responseText };
      setMessages(prev => [...prev, aiMsg]);

      // 2. Check if Plan is Ready
      if (responseText.includes('[PLAN_READY]')) {
        const loadingMsg: ChatMessage = { id: 'loading', role: 'system', content: 'Generating your strategic plan...', isThinking: true };
        setMessages(prev => [...prev, loadingMsg]);

        const fullHistory = messages.concat(userMsg, aiMsg).map(m => `${m.role}: ${m.content}`).join('\n');
        const plan = await generatePlanFromConversation(fullHistory);

        setMessages(prev => prev.filter(m => m.id !== 'loading'));
        
        if (plan) {
            setMessages(prev => [...prev, { 
                id: 'plan-success', 
                role: 'system', 
                content: 'Plan generated! Check the "Vision" tab to see your roadmap.' 
            }]);
            onPlanGenerated(plan);
        } else {
             setMessages(prev => [...prev, { 
                id: 'plan-fail', 
                role: 'system', 
                content: 'Failed to generate JSON structure. Please try clarifying your goal again.' 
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
        <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <Icons.Brain className="w-5 h-5 text-brand-600" />
                Goal Architect
            </h3>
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
            placeholder="Type your goal..."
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
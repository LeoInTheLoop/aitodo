import React from 'react';
import { Icons } from '../constants';

interface ProjectThumbnailProps {
  onStart: () => void;
}

const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen w-full bg-slate-50 relative overflow-hidden flex items-center justify-center p-6">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-200/40 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[60%] w-[20%] h-[20%] bg-amber-100/50 rounded-full blur-[80px]" />
      </div>

      {/* Main Card Container - Designed to look good as a 16:9 screenshot */}
      <div className="relative w-full max-w-5xl bg-white/70 backdrop-blur-2xl rounded-[32px] border border-white/50 shadow-2xl shadow-slate-200/50 overflow-hidden">
        
        {/* Top Gradient Line */}
        <div className="h-2 w-full bg-gradient-to-r from-brand-500 via-fuchsia-500 to-amber-500" />

        <div className="p-12 lg:p-16 flex flex-col items-center text-center">
          
          {/* Logo / Badge */}
          <div className="mb-8 flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-sm border border-slate-100">
            <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">AI Powered • v1.1.0</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight mb-4">
            AI Goal-Flow <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-brand-400">System</span>
          </h1>
          
          {/* Subheadline */}
          <p className="text-xl lg:text-2xl text-slate-500 max-w-2xl font-light mb-12 leading-relaxed">
            Turn vague ambitions into <span className="font-semibold text-slate-700">atomic actions</span>. 
            An intelligent partner that plans, focuses, and adapts with you.
          </p>

          {/* Feature Grid (The 3 Pillars) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-12">
            {/* Card 1: Vision */}
            <div className="group p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-brand-200 transition-all text-left">
              <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 mb-4 group-hover:scale-110 transition-transform">
                <Icons.Map className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Meaningful Vision</h3>
              <p className="text-sm text-slate-400">AI maps your long-term goals into structured phases, injecting "Why" into every task.</p>
            </div>

            {/* Card 2: Action */}
            <div className="group p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-fuchsia-200 transition-all text-left">
              <div className="w-12 h-12 bg-fuchsia-50 rounded-xl flex items-center justify-center text-fuchsia-500 mb-4 group-hover:scale-110 transition-transform">
                <Icons.Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Atomic Action</h3>
              <p className="text-sm text-slate-400">One-click "Generate Top 3" logic transforms complex plans into immediate micro-steps.</p>
            </div>

            {/* Card 3: Adaptation */}
            <div className="group p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-amber-200 transition-all text-left">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-4 group-hover:scale-110 transition-transform">
                <Icons.RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Dynamic Review</h3>
              <p className="text-sm text-slate-400">Feedback loops and RAG memory ensure your plan evolves as you execute.</p>
            </div>
          </div>

          {/* CTA Button */}
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-slate-900 text-white font-bold text-lg rounded-xl shadow-xl shadow-slate-200/50 hover:bg-slate-800 hover:scale-[1.02] transition-all"
          >
             Start Your Journey
             <span className="inline-block ml-2 group-hover:translate-x-1 transition-transform">→</span>
          </button>

        </div>
        
        {/* Footer Ribbon */}
        <div className="bg-slate-50 border-t border-slate-100 px-8 py-4 flex justify-between items-center text-xs text-slate-400">
           <span>Powered by Google Gemini 2.5 Flash</span>
           <span className="flex items-center gap-1">
             <Icons.Brain className="w-3 h-3" />
             AI Agent Framework
           </span>
        </div>
      </div>
    </div>
  );
};

export default ProjectThumbnail;
import React, { useState } from 'react';
import { Icons } from './constants';
import { Task, GoalPlan, ViewState, ReviewData } from './types';
import PomodoroTimer from './components/PomodoroTimer';
import MindMap from './components/MindMap';
import ChatInterface from './components/ChatInterface';
import ReviewModal from './components/ReviewModal';
import ProjectThumbnail from './components/ProjectThumbnail';
import { generateDailyPriorities } from './services/geminiService';

const App: React.FC = () => {
  // State for showing the Intro/Thumbnail card first
  const [showIntro, setShowIntro] = useState(true);
  
  const [view, setView] = useState<ViewState>(ViewState.TODAY);
  const [tasks, setTasks] = useState<Task[]>([
    // Seed initial atomic action for demonstration
    { id: '0', title: 'Open the Goal Flow App', meaning: 'Start the journey', completed: false, estimatedPomodoros: 1, completedPomodoros: 0 }
  ]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>('0');
  const [plans, setPlans] = useState<GoalPlan[]>([]);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);
  const [activeModificationPlan, setActiveModificationPlan] = useState<GoalPlan | null>(null);

  // Handlers
  const handleTaskComplete = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handlePomodoroComplete = () => {
    setIsReviewOpen(true);
    // Beep sound could go here
  };

  const handleReviewSubmit = (data: ReviewData) => {
    setIsReviewOpen(false);
    console.log("Saving Review to Vector DB (Mock):", data);
    
    // Update task stats
    if (activeTaskId) {
        setTasks(prev => prev.map(t => t.id === activeTaskId ? { ...t, completedPomodoros: t.completedPomodoros + 1 } : t));
    }
  };

  const handlePlanGenerated = (plan: GoalPlan) => {
    // If we were modifying a plan, replace the old one with the new one using ID match
    // Otherwise add to list
    setPlans(prev => {
        const exists = prev.find(p => p.goal_id === plan.goal_id);
        if (exists) {
            return prev.map(p => p.goal_id === plan.goal_id ? plan : p);
        }
        return [...prev, plan];
    });
    
    setActiveModificationPlan(null); // Clear modification context
    setView(ViewState.VISION);
  };

  const addTaskFromMap = (title: string, meaning: string) => {
    const newTask: Task = {
        id: Date.now().toString(),
        title,
        meaning,
        completed: false,
        estimatedPomodoros: 2, // default
        completedPomodoros: 0
    };
    setTasks(prev => [...prev, newTask]);
    setView(ViewState.TODAY); // Switch back to do the task
  };

  const handleModifyPlan = (plan: GoalPlan) => {
      setActiveModificationPlan(plan);
      setView(ViewState.CHAT);
  };

  const handleGenerateTop3 = async () => {
    if (plans.length === 0) {
        alert("Please generate a Goal Plan first via the AI Agent.");
        return;
    }
    
    setIsGeneratingTasks(true);
    const newPriorityTasks = await generateDailyPriorities(plans, tasks);
    
    if (newPriorityTasks && newPriorityTasks.length > 0) {
        const mappedTasks: Task[] = newPriorityTasks.map((t: any, idx: number) => ({
            id: `auto-${Date.now()}-${idx}`,
            title: t.title,
            meaning: t.meaning,
            completed: false,
            estimatedPomodoros: 2,
            completedPomodoros: 0
        }));
        
        // Add to top of list
        setTasks(prev => [...mappedTasks, ...prev]);
    }
    setIsGeneratingTasks(false);
  };

  // If in Intro mode, show the Project Thumbnail
  if (showIntro) {
    return <ProjectThumbnail onStart={() => setShowIntro(false)} />;
  }

  const activeTask = tasks.find(t => t.id === activeTaskId);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-white border-r border-slate-200 flex flex-col justify-between py-6 shadow-sm z-20">
        <div className="flex flex-col items-center lg:items-start px-4">
          <div className="mb-10 flex items-center gap-2 text-brand-600">
             <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">F</div>
             <span className="hidden lg:block font-bold text-xl tracking-tight text-slate-900">FlowSystem</span>
          </div>
          
          <nav className="space-y-2 w-full">
            <button 
                onClick={() => setView(ViewState.TODAY)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${view === ViewState.TODAY ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Icons.Home className="w-6 h-6" />
              <span className="hidden lg:block">Today</span>
            </button>
            <button 
                onClick={() => setView(ViewState.VISION)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${view === ViewState.VISION ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Icons.Map className="w-6 h-6" />
              <span className="hidden lg:block">Vision Map</span>
            </button>
            <button 
                onClick={() => {
                    setView(ViewState.CHAT);
                    setActiveModificationPlan(null); // Reset if clicking sidebar
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${view === ViewState.CHAT ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Icons.MessageSquare className="w-6 h-6" />
              <span className="hidden lg:block">AI Agent</span>
            </button>
          </nav>
        </div>
        
        <div className="px-4 text-xs text-slate-400 text-center lg:text-left">
            <p className="hidden lg:block">v1.1.0 Beta</p>
            <button 
               onClick={() => setShowIntro(true)} 
               className="mt-2 text-brand-600 hover:underline hidden lg:block"
            >
              Show Intro
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
            <h1 className="text-xl font-bold text-slate-800">
                {view === ViewState.TODAY && "Today's Focus"}
                {view === ViewState.VISION && "Strategic Vision"}
                {view === ViewState.CHAT && "Planning Assistant"}
            </h1>
            <div className="flex items-center gap-4">
               {/* User Profile Placeholder */}
               <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm"></div>
            </div>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-8">
            
            {/* Today View */}
            {view === ViewState.TODAY && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
                    {/* Left Col: Task List */}
                    <div className="lg:col-span-7 flex flex-col gap-6">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex-1 overflow-y-auto">
                            <h2 className="text-lg font-semibold mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span>Action List</span>
                                    {plans.length > 0 && (
                                        <button 
                                            onClick={handleGenerateTop3}
                                            disabled={isGeneratingTasks}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-xs font-bold rounded-full shadow-md hover:opacity-90 transition-opacity disabled:opacity-50"
                                        >
                                            {isGeneratingTasks ? (
                                                <span className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></span>
                                            ) : (
                                                <Icons.Sparkles className="w-3 h-3" />
                                            )}
                                            Generate Top 3
                                        </button>
                                    )}
                                </div>
                                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded-full">{tasks.filter(t => !t.completed).length} remaining</span>
                            </h2>
                            <div className="space-y-3">
                                {tasks.map(task => (
                                    <div 
                                        key={task.id}
                                        onClick={() => setActiveTaskId(task.id)}
                                        className={`group relative p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                                            activeTaskId === task.id 
                                                ? 'border-brand-500 bg-brand-50/30 ring-1 ring-brand-200' 
                                                : 'border-slate-100 bg-white hover:border-brand-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleTaskComplete(task.id); }}
                                                className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                                    task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-brand-500'
                                                }`}
                                            >
                                                {task.completed && <Icons.CheckCircle className="w-4 h-4" />}
                                            </button>
                                            <div className="flex-1">
                                                <h3 className={`font-medium text-slate-800 ${task.completed ? 'line-through text-slate-400' : ''}`}>
                                                    {task.title}
                                                </h3>
                                                {task.meaning && (
                                                    <p className="text-xs text-brand-600 mt-1 flex items-center gap-1 font-medium">
                                                        Why: {task.meaning}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-400 flex items-center gap-1">
                                                <Icons.Clock className="w-3 h-3" />
                                                {task.completedPomodoros}/{task.estimatedPomodoros}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {tasks.length === 0 && (
                                    <div className="text-center py-10 text-slate-400">
                                        No tasks yet. Go to <span className="text-brand-600 cursor-pointer" onClick={() => setView(ViewState.CHAT)}>AI Agent</span> to generate a plan.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Timer */}
                    <div className="lg:col-span-5">
                         <div className="sticky top-0">
                            <PomodoroTimer 
                                onComplete={handlePomodoroComplete} 
                                activeTaskTitle={activeTask?.title}
                            />
                            
                            {/* Simple Stats Card */}
                            <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4">Daily Velocity</h3>
                                <div className="flex items-end justify-between">
                                    <div>
                                        <p className="text-3xl font-bold text-slate-800">{tasks.filter(t => t.completed).length}</p>
                                        <p className="text-xs text-slate-400 mt-1">Tasks Done</p>
                                    </div>
                                    <div>
                                        <p className="text-3xl font-bold text-slate-800">{tasks.reduce((acc, t) => acc + t.completedPomodoros, 0)}</p>
                                        <p className="text-xs text-slate-400 mt-1">Focus Units</p>
                                    </div>
                                </div>
                            </div>
                         </div>
                    </div>
                </div>
            )}

            {/* Vision View */}
            {view === ViewState.VISION && (
                <div className="h-full">
                    <MindMap plans={plans} onAddTask={addTaskFromMap} onModifyPlan={handleModifyPlan} />
                </div>
            )}

            {/* Chat View */}
            {view === ViewState.CHAT && (
                <div className="h-full max-w-4xl mx-auto">
                    <ChatInterface onPlanGenerated={handlePlanGenerated} activePlanContext={activeModificationPlan} />
                </div>
            )}

        </div>
      </main>

      {/* Modals */}
      <ReviewModal 
        isOpen={isReviewOpen} 
        onClose={handleReviewSubmit} 
        taskTitle={activeTask?.title || "Unknown Task"} 
      />
    </div>
  );
};

export default App;
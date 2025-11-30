import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../constants';

interface PomodoroTimerProps {
  onComplete: () => void;
  activeTaskTitle?: string;
}

const POMODORO_TIME = 25 * 60; // 25 minutes

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ onComplete, activeTaskTitle }) => {
  const [timeLeft, setTimeLeft] = useState(POMODORO_TIME);
  const [isActive, setIsActive] = useState(false);
  
  // Ref for the interval to handle cleanup
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      onComplete();
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, onComplete]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(POMODORO_TIME);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((POMODORO_TIME - timeLeft) / POMODORO_TIME) * 100;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-sm border border-slate-100">
      <div className="relative w-64 h-64 mb-6">
        {/* Ring Background */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            fill="transparent"
            stroke="#e2e8f0"
            strokeWidth="8"
            className="w-full h-full"
          />
          {/* Progress Ring */}
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            fill="transparent"
            stroke="#f43f5e" // Rose-500
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-800">
          <span className="text-5xl font-bold font-mono tracking-tighter">
            {formatTime(timeLeft)}
          </span>
          <span className="text-sm text-slate-500 mt-2 font-medium uppercase tracking-widest">
            {isActive ? 'Focusing' : 'Ready'}
          </span>
        </div>
      </div>

      <div className="text-center mb-6 h-12">
        {activeTaskTitle ? (
          <div className="animate-fade-in">
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wide mb-1">Current Task</p>
            <p className="text-lg font-medium text-slate-700 truncate max-w-xs">{activeTaskTitle}</p>
          </div>
        ) : (
          <p className="text-slate-400 italic">Select a task to start</p>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={toggleTimer}
          className={`flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all transform active:scale-95 ${
            isActive 
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
              : 'bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-200'
          }`}
        >
          {isActive ? <><Icons.Pause className="w-5 h-5" /> Pause</> : <><Icons.Play className="w-5 h-5" /> Start Focus</>}
        </button>
        <button
          onClick={resetTimer}
          className="px-4 py-3 text-slate-400 hover:text-slate-600 font-medium transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default PomodoroTimer;
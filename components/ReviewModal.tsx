import React, { useState } from 'react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: (data: any) => void;
  taskTitle: string;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, taskTitle }) => {
  const [mood, setMood] = useState<'happy' | 'neutral' | 'frustrated'>('happy');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    onClose({ mood, notes, taskTitle });
    setNotes('');
    setMood('happy');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-fade-in-up">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Session Complete! 🎉</h2>
        <p className="text-slate-500 mb-6">Great work on <span className="font-semibold text-brand-600">"{taskTitle}"</span>. Let's capture this momentum.</p>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">How do you feel?</label>
            <div className="flex gap-4">
              {['happy', 'neutral', 'frustrated'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m as any)}
                  className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                    mood === m 
                      ? 'border-brand-500 bg-brand-50 text-brand-700' 
                      : 'border-slate-100 hover:border-slate-300 text-slate-400'
                  }`}
                >
                  {m === 'happy' && '🤩'}
                  {m === 'neutral' && '😐'}
                  {m === 'frustrated' && '😫'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Micro-Review (What worked/didn't?)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-slate-700 min-h-[100px]"
              placeholder="E.g., Felt distracted at first, but flow kicked in after 10 mins..."
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-200 transition-all active:scale-95"
          >
            Save to Memory
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
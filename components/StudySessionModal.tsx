import React, { useState } from 'react';
import { X, Sparkles, Loader2, CalendarClock } from 'lucide-react';
import { SyllabusEvent } from '../types';

interface StudySessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: SyllabusEvent | null;
  onSubmit: (count: number, length: string, timePreference: string) => void;
  isGenerating: boolean;
}

export const StudySessionModal: React.FC<StudySessionModalProps> = ({
  isOpen,
  onClose,
  event,
  onSubmit,
  isGenerating
}) => {
  const [count, setCount] = useState<string>('3');
  const [length, setLength] = useState<string>('45 minutes');
  const [timePreference, setTimePreference] = useState<string>('Evening');

  if (!isOpen || !event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numCount = parseInt(count, 10);
    if (numCount > 0) {
        onSubmit(numCount, length, timePreference);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        
        <div 
          className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm" 
          aria-hidden="true" 
          onClick={onClose}
        ></div>

        <div className="inline-block bg-slate-100 dark:bg-slate-800 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-md w-full border border-slate-200 dark:border-slate-700">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-white dark:bg-slate-800">
             <div className="flex items-center gap-2">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-1.5 rounded-lg">
                   <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Create Study Plan
                </h3>
             </div>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-500">
                <X className="w-5 h-5" />
             </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6 bg-slate-50 dark:bg-slate-800/50">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Target Event</p>
                <p className="font-medium text-slate-900 dark:text-white truncate">{event.title}</p>
                <p className="text-sm text-indigo-600 dark:text-indigo-400 mt-0.5 flex items-center gap-1">
                    <CalendarClock className="w-3.5 h-3.5" />
                    {event.date}
                </p>
            </div>

            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Study session numbers
                    </label>
                    <input
                        type="number"
                        min="1"
                        max="30"
                        required
                        value={count}
                        onChange={(e) => setCount(e.target.value)}
                        className="block w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3"
                        placeholder="1-30"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Study session length
                    </label>
                    <input
                        type="text"
                        required
                        value={length}
                        onChange={(e) => setLength(e.target.value)}
                        className="block w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3"
                        placeholder="e.g. 45 minutes, 2 hours"
                    />
                    <p className="text-xs text-slate-500 mt-1">Format: "30 minutes" or "2 hours"</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Mostly
                    </label>
                    <select
                        value={timePreference}
                        onChange={(e) => setTimePreference(e.target.value)}
                        className="block w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3"
                    >
                        <option value="Morning">Morning</option>
                        <option value="Afternoon">Afternoon</option>
                        <option value="Evening">Evening</option>
                        <option value="Night">Night</option>
                    </select>
                </div>
            </div>

            <div className="pt-2">
                <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                            Generating Schedule...
                        </>
                    ) : (
                        <>
                            Generate Sessions
                            <Sparkles className="ml-2 h-4 w-4" />
                        </>
                    )}
                </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
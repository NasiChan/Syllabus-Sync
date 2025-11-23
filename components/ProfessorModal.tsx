import React from 'react';
import { X, ExternalLink, Loader2, GraduationCap, Star, StarHalf } from 'lucide-react';
import { ProfessorInfo } from '../services/geminiService';

interface ProfessorModalProps {
  isOpen: boolean;
  onClose: () => void;
  professorName: string;
  courseName?: string;
  info: ProfessorInfo | null;
  isLoading: boolean;
  error?: string | null;
}

export const ProfessorModal: React.FC<ProfessorModalProps> = ({
  isOpen,
  onClose,
  professorName,
  courseName,
  info,
  isLoading,
  error
}) => {
  if (!isOpen) return null;

  const renderStars = (rating?: number) => {
    if (rating === undefined || rating === null) return null;
    
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push(<Star key={i} className="w-5 h-5 text-lassonde-yellow fill-lassonde-yellow" />);
      } else if (rating >= i - 0.5) {
         stars.push(<StarHalf key={i} className="w-5 h-5 text-lassonde-yellow fill-lassonde-yellow" />);
      } else {
         stars.push(<Star key={i} className="w-5 h-5 text-slate-300 dark:text-slate-600" />);
      }
    }
    return (
      <div className="flex items-center gap-1 mt-2" title={`Rating: ${rating}/5`}>
        {stars}
        <span className="ml-2 text-sm font-bold text-slate-600 dark:text-slate-300">
          {rating}/5
        </span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        
        <div 
          className="fixed inset-0 bg-slate-900/40 dark:bg-black/80 backdrop-blur-md transition-opacity" 
          aria-hidden="true" 
          onClick={onClose}
        ></div>

        <div className="inline-block bg-white dark:bg-[#111] rounded-[2.5rem] text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-lg w-full border border-white/50 dark:border-white/5">
          
          {/* Header */}
          <div className="bg-slate-50/50 dark:bg-white/5 px-8 py-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2.5 bg-white dark:bg-white/10 rounded-2xl shadow-sm">
                 <GraduationCap className="w-5 h-5 text-lassonde-plum" />
              </div>
              Instructor Insights
            </h3>
            <button
              type="button"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-2 rounded-full hover:bg-white dark:hover:bg-white/10"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="px-8 py-8">
             <div className="mb-8">
                 <h4 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{professorName}</h4>
                 {courseName && <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">{courseName}</p>}
                 {info && renderStars(info.rating)}
             </div>

             {isLoading ? (
               <div className="flex flex-col items-center justify-center py-12 bg-slate-50 dark:bg-white/5 rounded-3xl">
                 <Loader2 className="w-10 h-10 text-lassonde-teal animate-spin mb-4" />
                 <p className="text-sm font-bold text-slate-600 dark:text-slate-300 animate-pulse">Gathering intel...</p>
               </div>
             ) : error ? (
               <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-6 rounded-3xl text-sm border border-red-100 dark:border-red-900/30">
                 {error}
               </div>
             ) : info ? (
               <div className="space-y-6">
                  <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#1a1a1a] p-6 rounded-3xl border border-slate-100 dark:border-white/5 leading-loose shadow-inner-soft">
                    <p className="whitespace-pre-wrap">{info.summary}</p>
                  </div>
                  
                  {info.sources && info.sources.length > 0 && (
                    <div className="pt-2">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Sources</h5>
                      <div className="flex flex-wrap gap-2">
                        {info.sources.filter(s => s.web?.uri).map((source, idx) => (
                            <a 
                              key={idx}
                              href={source.web?.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-xl text-xs font-bold text-slate-600 hover:text-lassonde-red dark:text-slate-400 dark:hover:text-white transition-colors hover:bg-white dark:hover:bg-white/10 hover:shadow-sm"
                            >
                              <ExternalLink className="w-3 h-3 mr-2 opacity-50" />
                              <span className="max-w-[200px] truncate">{source.web?.title || "Web Source"}</span>
                            </a>
                        ))}
                      </div>
                    </div>
                  )}
               </div>
             ) : (
               <p className="text-sm text-slate-500">No information available.</p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
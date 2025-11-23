import React from 'react';
import { Calendar, UploadCloud, CheckCircle, Sparkles } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden pt-20 pb-24 transition-colors duration-300">
      
      {/* Abstract background shapes */}
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-lassonde-teal/20 dark:bg-lassonde-teal/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/4 -right-32 w-[400px] h-[400px] bg-lassonde-red/10 dark:bg-lassonde-red/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-full h-32 bg-gradient-to-t from-[#f0f2f5] dark:from-lassonde-black to-transparent pointer-events-none"></div>

      <div className="relative text-center max-w-5xl mx-auto px-6 lg:px-8">
        <div className="inline-flex items-center px-5 py-2 rounded-full bg-white/80 dark:bg-white/5 backdrop-blur-xl shadow-soft border border-white/20 dark:border-white/10 text-xs font-bold text-lassonde-plum uppercase tracking-wide mb-10">
           <Sparkles className="w-3.5 h-3.5 mr-2 text-lassonde-yellow fill-lassonde-yellow" />
           <span>Powered by Gemini 2.5 Flash</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white mb-8 drop-shadow-sm">
          Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-lassonde-red via-lassonde-plum to-lassonde-navy">Semester</span>
        </h1>
        
        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
          Effortlessly sync your syllabuses. We extract exam dates, course codes, and grading policies so you never miss a beat.
        </p>
        
        <div className="mt-16 flex flex-wrap justify-center gap-12">
          <div className="flex flex-col items-center group">
             <div className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 shadow-soft dark:shadow-none flex items-center justify-center mb-5 group-hover:-translate-y-2 transition-transform duration-300 border border-white/50 dark:border-white/10">
                <UploadCloud className="w-8 h-8 text-lassonde-teal" />
             </div>
             <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">1. Upload</span>
          </div>
          
           <div className="hidden md:block w-16 border-t-2 border-slate-300 dark:border-white/10 border-dashed self-center mb-10 opacity-40"></div>

          <div className="flex flex-col items-center group">
             <div className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 shadow-soft dark:shadow-none flex items-center justify-center mb-5 group-hover:-translate-y-2 transition-transform duration-300 border border-white/50 dark:border-white/10">
                <CheckCircle className="w-8 h-8 text-lassonde-plum" />
             </div>
             <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">2. Verify</span>
          </div>

           <div className="hidden md:block w-16 border-t-2 border-slate-300 dark:border-white/10 border-dashed self-center mb-10 opacity-40"></div>

          <div className="flex flex-col items-center group">
             <div className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 shadow-soft dark:shadow-none flex items-center justify-center mb-5 group-hover:-translate-y-2 transition-transform duration-300 border border-white/50 dark:border-white/10">
                <Calendar className="w-8 h-8 text-lassonde-red" />
             </div>
             <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">3. Sync</span>
          </div>
        </div>
      </div>
    </div>
  );
};
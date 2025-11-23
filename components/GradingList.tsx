import React from 'react';
import { GradingRule } from '../types';
import { Percent, Search, GraduationCap } from 'lucide-react';

interface CourseGrading {
  name: string;
  courseCode?: string;
  professor?: string;
  grading: GradingRule[];
}

interface GradingListProps {
  courses: CourseGrading[];
  onProfessorClick?: (name: string, course: string) => void;
}

export const GradingList: React.FC<GradingListProps> = ({ courses, onProfessorClick }) => {
  if (courses.length === 0) {
    return (
        <div className="bg-white dark:bg-[#111111] rounded-[2rem] shadow-soft border border-white/50 dark:border-white/5 p-8 text-center flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500">
            <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-full mb-4">
                <Percent className="w-10 h-10 opacity-40" />
            </div>
            <p className="text-base font-medium">No grading info available.</p>
        </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#111111] rounded-[2rem] shadow-soft border border-white/50 dark:border-white/5 flex flex-col h-full max-h-[800px] transition-colors duration-300">
      <div className="p-6 border-b border-slate-100 dark:border-white/5 sticky top-0 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-md z-10">
         <h2 className="font-bold text-xl text-slate-800 dark:text-white flex items-center gap-2">
            Grading Schemes
         </h2>
      </div>

      <div className="overflow-y-auto p-5 space-y-6 flex-1 custom-scrollbar bg-slate-50/30 dark:bg-black/20">
        {courses.map((course, idx) => (
           <div key={idx} className="bg-white dark:bg-[#1a1a1a] border border-slate-100 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm hover:shadow-soft-lg transition-all">
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-white dark:from-white/5 dark:to-transparent px-6 py-5 border-b border-slate-100 dark:border-white/5 flex justify-between items-start">
                 <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white flex flex-col gap-1">
                        {course.courseCode && (
                            <span className="text-lassonde-plum text-[10px] font-black uppercase tracking-widest">
                                {course.courseCode}
                            </span>
                        )}
                        {course.name}
                    </h3>
                 </div>
              </div>
              
              {/* Content */}
              <div className="p-0">
                 {course.professor && (
                    <div className="px-6 py-4 bg-white dark:bg-[#1a1a1a] border-b border-slate-50 dark:border-white/5 flex items-center">
                         <div className="p-1.5 bg-slate-100 dark:bg-white/10 rounded-lg mr-3">
                             <GraduationCap className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                         </div>
                        <button 
                            onClick={() => onProfessorClick?.(course.professor!, course.name)}
                            className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-lassonde-teal dark:hover:text-lassonde-teal transition-colors flex items-center group"
                        >
                            {course.professor}
                            <span className="ml-2 opacity-0 group-hover:opacity-100 text-xs bg-lassonde-teal text-white px-2 py-0.5 rounded-full transition-all">View Info</span>
                        </button>
                    </div>
                 )}

                 {course.grading && course.grading.length > 0 ? (
                   <div className="p-2">
                       <table className="w-full text-sm text-left border-collapse">
                        <tbody>
                        {course.grading.map((g, i) => (
                            <tr key={i} className="group hover:bg-slate-50 dark:hover:bg-white/5 transition-colors rounded-xl">
                                <td className="px-6 py-3 text-slate-600 dark:text-slate-400 font-medium rounded-l-xl group-hover:text-slate-900 dark:group-hover:text-white">{g.category}</td>
                                <td className="px-6 py-3 text-right font-bold text-slate-800 dark:text-slate-200 font-mono tracking-tight rounded-r-xl text-lassonde-navy dark:text-pastel-navy">{g.weight}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                   </div>
                 ) : (
                   <div className="p-6 text-center text-xs text-slate-400 italic">
                     No grading breakdown detected.
                   </div>
                 )}
              </div>
           </div>
        ))}
      </div>
    </div>
  );
};
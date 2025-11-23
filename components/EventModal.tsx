import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, Type, BookOpen, FileText, Save } from 'lucide-react';
import { SyllabusEvent, EventType } from '../types';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventToEdit?: SyllabusEvent | null;
  onSave: (event: SyllabusEvent) => void;
  existingCourseCodes: string[];
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  eventToEdit,
  onSave,
  existingCourseCodes
}) => {
  const [formData, setFormData] = useState<Partial<SyllabusEvent>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    type: EventType.OTHER,
    courseCode: '',
    description: '',
    time: ''
  });

  useEffect(() => {
    if (isOpen) {
      if (eventToEdit) {
        setFormData({ ...eventToEdit });
      } else {
        setFormData({
            title: '',
            date: new Date().toISOString().split('T')[0],
            type: EventType.ASSIGNMENT, // Default useful type
            courseCode: existingCourseCodes[0] || '',
            description: '',
            time: ''
        });
      }
    }
  }, [isOpen, eventToEdit, existingCourseCodes]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.date) return;

    const eventToSave: SyllabusEvent = {
      id: eventToEdit?.id || crypto.randomUUID(),
      title: formData.title || 'Untitled Event',
      date: formData.date || '',
      type: formData.type || EventType.OTHER,
      courseCode: formData.courseCode,
      courseName: formData.courseName || formData.courseCode, // Fallback
      description: formData.description,
      time: formData.time
    };

    onSave(eventToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        
        <div 
          className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
          onClick={onClose}
        ></div>

        <div className="inline-block bg-white dark:bg-[#111] rounded-[2.5rem] text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-lg w-full border border-white/50 dark:border-white/5">
          
          <div className="bg-slate-50/50 dark:bg-white/5 px-6 py-5 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <div className="p-2 bg-lassonde-teal/10 rounded-xl">
                 <CalendarIcon className="w-5 h-5 text-lassonde-teal" />
              </div>
              {eventToEdit ? 'Edit Event' : 'Add New Event'}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
            
            {/* Title */}
            <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Event Title</label>
                <input 
                    type="text" 
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all"
                    placeholder="e.g. Midterm Exam"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> Date</label>
                    <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all"
                        value={formData.date}
                        onChange={e => setFormData({...formData, date: e.target.value})}
                    />
                </div>
                {/* Time */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><Clock className="w-3 h-3"/> Time (Optional)</label>
                    <input 
                        type="time" 
                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all"
                        value={formData.time || ''}
                        onChange={e => setFormData({...formData, time: e.target.value})}
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Type */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><Type className="w-3 h-3"/> Type</label>
                    <select 
                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all appearance-none"
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value as EventType})}
                    >
                        {Object.values(EventType).map(t => (
                            <option key={t} value={t}>{t.replace('_', ' ')}</option>
                        ))}
                    </select>
                </div>
                {/* Course Code */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><BookOpen className="w-3 h-3"/> Course</label>
                    <div className="relative">
                        <input 
                            list="course-codes"
                            type="text" 
                            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all"
                            placeholder="e.g. MATH 1013"
                            value={formData.courseCode || ''}
                            onChange={e => setFormData({...formData, courseCode: e.target.value})}
                        />
                        <datalist id="course-codes">
                            {existingCourseCodes.map(code => (
                                <option key={code} value={code} />
                            ))}
                        </datalist>
                    </div>
                </div>
            </div>

            {/* Description */}
            <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><FileText className="w-3 h-3"/> Description</label>
                <textarea 
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-lassonde-teal/50 focus:border-lassonde-teal outline-none transition-all h-24 resize-none"
                    placeholder="Add details..."
                    value={formData.description || ''}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                />
            </div>

            <div className="pt-4">
                <button 
                    type="submit"
                    className="w-full flex items-center justify-center py-4 rounded-2xl bg-lassonde-teal hover:bg-teal-600 text-white font-bold text-lg shadow-lg shadow-teal-500/30 transition-all hover:-translate-y-1"
                >
                    <Save className="w-5 h-5 mr-2" />
                    Save Event
                </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

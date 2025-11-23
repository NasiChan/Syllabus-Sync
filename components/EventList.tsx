import React, { useState, useMemo } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { SyllabusEvent, EventType } from '../types';
import { Download, BookOpen, Trash2, CalendarX, Layers, Sparkles, Tag, Plus, Pencil, Filter } from 'lucide-react';
import { EventModal } from './EventModal';

interface EventListProps {
  events: SyllabusEvent[];
  onDeleteEvent: (id: string) => void;
  onExport: () => void;
  onPlanStudy?: (event: SyllabusEvent) => void;
  onSaveEvent: (event: SyllabusEvent) => void;
}

const EventTypeBadge: React.FC<{ type: EventType }> = ({ type }) => {
  const styles: Record<EventType, string> = {
    [EventType.EXAM]: 'bg-pastel-red text-lassonde-red',
    [EventType.QUIZ]: 'bg-pastel-plum text-lassonde-plum',
    [EventType.ASSIGNMENT]: 'bg-pastel-teal text-lassonde-teal',
    [EventType.PROJECT]: 'bg-pastel-navy text-lassonde-navy',
    [EventType.HOLIDAY]: 'bg-pastel-yellow text-amber-700',
    [EventType.STUDY_SESSION]: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
    [EventType.OTHER]: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${styles[type]}`}>
      {type.replace('_', ' ')}
    </span>
  );
};

export const EventList: React.FC<EventListProps> = ({ events, onDeleteEvent, onExport, onPlanStudy, onSaveEvent }) => {
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SyllabusEvent | null>(null);

  // Extract unique course codes/names for the filter
  const uniqueCourses = useMemo(() => {
    const codes = new Set<string>();
    events.forEach(e => {
        if (e.courseCode) codes.add(e.courseCode);
        else if (e.courseName) codes.add(e.courseName);
    });
    return Array.from(codes).sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    let result = events;
    if (courseFilter !== 'ALL') {
        result = result.filter(e => e.courseCode === courseFilter || e.courseName === courseFilter);
    }
    // Safe sort
    return result.sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        // Handle Invalid Date by pushing to end
        if (isNaN(dateA)) return 1;
        if (isNaN(dateB)) return -1;
        return dateA - dateB;
    });
  }, [events, courseFilter]);

  const handleEditClick = (event: SyllabusEvent) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  return (
    <>
        <div className="bg-white dark:bg-[#111111] rounded-[2rem] shadow-soft border border-white/50 dark:border-white/5 flex flex-col h-full max-h-[800px] overflow-hidden transition-colors duration-300">
        <div className="p-4 border-b border-slate-100 dark:border-white/5 sticky top-0 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-md z-10 flex flex-col gap-3">
            
            <div className="flex items-center justify-between">
                <div>
                <h2 className="font-bold text-xl text-slate-800 dark:text-white flex items-center gap-2">
                    Agenda
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                    {filteredEvents.length} items
                </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleAddClick}
                        className="p-2 bg-lassonde-teal hover:bg-teal-600 text-white rounded-xl transition-colors shadow-lg shadow-teal-500/20"
                        title="Add Event manually"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                    <button
                        onClick={onExport}
                        className="p-2 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-white rounded-xl transition-colors"
                        title="Export ICS"
                    >
                        <Download className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Filter Dropdown */}
            {uniqueCourses.length > 0 && (
                <div className="relative">
                    <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <select
                        value={courseFilter}
                        onChange={(e) => setCourseFilter(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-lassonde-teal/50 appearance-none cursor-pointer"
                    >
                        <option value="ALL">All Courses</option>
                        {uniqueCourses.map(course => (
                            <option key={course} value={course}>{course}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>

        <div className="overflow-y-auto p-5 space-y-4 flex-1 custom-scrollbar bg-slate-50/30 dark:bg-black/20">
            {filteredEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                    <CalendarX className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm">No events found.</p>
                </div>
            ) : (
                filteredEvents.map((event) => {
                    const eventDate = parseISO(event.date);
                    if (!isValid(eventDate)) return null;

                    return (
                        <div key={event.id} className="group flex items-stretch p-5 bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-sm hover:shadow-soft-lg border border-transparent hover:border-slate-100 dark:hover:border-white/5 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                            
                            {/* Date Block */}
                            <div className="flex-col flex items-center justify-center bg-slate-50 dark:bg-white/5 rounded-2xl min-w-[4.5rem] mr-5 border border-slate-100 dark:border-white/5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{format(eventDate, 'MMM')}</span>
                            <span className="text-2xl font-black text-slate-800 dark:text-white">{format(eventDate, 'dd')}</span>
                            </div>
                            
                            <div className="flex-1 min-w-0 py-1">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-col gap-1">
                                    {/* Course Code Badge */}
                                    {event.courseCode && (
                                        <span className="inline-flex items-center text-[10px] font-black text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                                            <Tag className="w-3 h-3 mr-1 opacity-50" />
                                            {event.courseCode}
                                        </span>
                                    )}
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate pr-6 leading-tight">{event.title}</h3>
                                </div>
                                
                                {/* Actions */}
                                <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-[#222] rounded-xl shadow-sm p-1 ring-1 ring-slate-100 dark:ring-white/5 z-20">
                                {onPlanStudy && (event.type === EventType.EXAM || event.type === EventType.QUIZ) && (
                                    <button 
                                    onClick={() => onPlanStudy(event)}
                                    className="text-lassonde-teal hover:bg-pastel-teal p-2 rounded-lg transition-colors"
                                    title="Generate Study Plan"
                                    >
                                    <Sparkles className="w-4 h-4" />
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleEditClick(event)}
                                    className="text-slate-500 hover:text-lassonde-navy hover:bg-pastel-navy p-2 rounded-lg transition-colors"
                                    title="Edit Event"
                                >
                                    <Pencil className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => onDeleteEvent(event.id)}
                                    className="text-slate-400 hover:text-lassonde-red hover:bg-pastel-red p-2 rounded-lg transition-colors"
                                    title="Remove event"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                                </div>
                            </div>
                            
                            {/* Metadata Row */}
                            <div className="flex flex-wrap items-center gap-2 mt-3">
                                <EventTypeBadge type={event.type} />
                                {event.courseName && !event.courseCode && (
                                    <span className="text-[10px] font-semibold text-slate-400 flex items-center">
                                        <BookOpen className="w-3 h-3 mr-1" />
                                        {event.courseName}
                                    </span>
                                )}
                            </div>
                            </div>
                            
                            {/* Decorative Gradient Bar based on Type */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                                event.type === EventType.EXAM ? 'bg-gradient-to-b from-lassonde-red to-red-400' : 
                                event.type === EventType.QUIZ ? 'bg-gradient-to-b from-lassonde-plum to-pink-400' : 
                                event.type === EventType.ASSIGNMENT ? 'bg-gradient-to-b from-lassonde-teal to-teal-300' : 
                                'bg-slate-200 dark:bg-slate-700'
                            }`}></div>
                        </div>
                    );
                })
            )}
        </div>
        </div>

        <EventModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={onSaveEvent}
            eventToEdit={editingEvent}
            existingCourseCodes={uniqueCourses}
        />
    </>
  );
};
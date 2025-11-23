import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay, isToday, parseISO, isValid } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SyllabusEvent, EventType } from '../types';

interface CalendarViewProps {
  events: SyllabusEvent[];
  onSelectDate: (date: Date) => void;
  selectedDate: Date | null;
}

// Mapping event types to Lassonde pastel variants for tags
const EVENT_STYLES: Record<EventType, string> = {
  [EventType.EXAM]: 'bg-pastel-red text-lassonde-red border border-lassonde-red/10',
  [EventType.QUIZ]: 'bg-pastel-plum text-lassonde-plum border border-lassonde-plum/10',
  [EventType.ASSIGNMENT]: 'bg-pastel-teal text-lassonde-teal border border-lassonde-teal/10',
  [EventType.PROJECT]: 'bg-pastel-navy text-lassonde-navy border border-lassonde-navy/10',
  [EventType.HOLIDAY]: 'bg-pastel-yellow text-amber-700 border border-lassonde-yellow/10',
  [EventType.STUDY_SESSION]: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
  [EventType.OTHER]: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
};

export const CalendarView: React.FC<CalendarViewProps> = ({ events, onSelectDate, selectedDate }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const startDayOfWeek = getDay(startOfMonth(currentMonth)); // 0 = Sunday
  const emptyDays = Array(startDayOfWeek).fill(null);
  
  // Calculate required rows to fit the month exactly
  const totalSlots = emptyDays.length + daysInMonth.length;
  const numRows = Math.ceil(totalSlots / 7);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
        const eventDate = parseISO(event.date);
        return isValid(eventDate) && isSameDay(eventDate, date);
    });
  };

  return (
    <div className="bg-white dark:bg-[#111111] rounded-[2rem] shadow-soft border border-white/50 dark:border-white/5 overflow-hidden transition-colors duration-300 h-full flex flex-col relative">
      {/* Header - Compacted */}
      <div className="flex items-center justify-between p-4 pb-2 border-b border-slate-100 dark:border-white/5">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex space-x-2 bg-slate-50 dark:bg-white/5 p-1 rounded-xl">
          <button onClick={prevMonth} className="p-2 hover:bg-white dark:hover:bg-white/10 rounded-lg transition-all text-slate-600 dark:text-slate-400 shadow-sm hover:shadow">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-white dark:hover:bg-white/10 rounded-lg transition-all text-slate-600 dark:text-slate-400 shadow-sm hover:shadow">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Content Container - Reduced Padding */}
      <div className="flex-1 flex flex-col min-h-0 px-3 pb-3 mt-2">
        {/* Grid Header */}
        <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                {day}
            </div>
            ))}
        </div>

        {/* Grid Body - Dynamic Rows & Reduced Gap */}
        <div 
          className="grid grid-cols-7 gap-1 flex-1"
          style={{ gridTemplateRows: `repeat(${numRows}, minmax(0, 1fr))` }}
        >
            {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="bg-transparent" />
            ))}
            
            {daysInMonth.map((day) => {
            const dayEvents = getEventsForDay(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDate = isToday(day);

            return (
                <div
                key={day.toISOString()}
                onClick={() => onSelectDate(day)}
                className={`
                    group relative rounded-xl p-1.5 cursor-pointer transition-all duration-300 flex flex-col overflow-hidden border outline-none ring-0
                    ${!isCurrentMonth ? 'opacity-40 grayscale' : 'opacity-100'}
                    ${isSelected 
                        ? 'bg-white dark:bg-white/10 border-lassonde-red shadow-md ring-1 ring-lassonde-red' 
                        : 'bg-slate-50/50 dark:bg-white/5 border-transparent hover:bg-white dark:hover:bg-white/10 hover:shadow-sm'
                    }
                `}
                >
                <div className={`
                    flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mb-1 transition-colors flex-shrink-0
                    ${isTodayDate 
                        ? 'bg-lassonde-red text-white shadow-md shadow-lassonde-red/30' 
                        : isSelected ? 'text-lassonde-red bg-lassonde-red/10' : 'text-slate-500 dark:text-slate-400'
                    }
                `}>
                    {format(day, 'd')}
                </div>

                <div className="space-y-1 overflow-y-auto custom-scrollbar flex-1 min-h-0 pb-1">
                    {dayEvents.map(event => {
                    const isExpanded = expandedEventId === event.id;
                    return (
                        <div 
                            key={event.id} 
                            onClick={(e) => {
                                // Important: We DO NOT stop propagation here. 
                                // We want the click to bubble up to the day cell so the date gets selected (turning background white).
                                // We only handle the expansion toggle here.
                                setExpandedEventId(isExpanded ? null : event.id); 
                            }}
                            className={`
                            flex px-1.5 py-0.5 rounded text-[9px] transition-all cursor-pointer outline-none ring-0 select-none
                            ${EVENT_STYLES[event.type]}
                            ${isExpanded ? 'whitespace-normal items-start z-10 relative shadow-sm' : 'truncate items-center'}
                            `}
                            title={!isExpanded ? (event.courseCode ? `${event.courseCode}: ${event.title}` : event.title) : undefined}
                        >
                            <div className={`w-1 h-1 rounded-full bg-current mr-1 flex-shrink-0 ${isExpanded ? 'mt-1.5' : ''}`} />
                            <span className={`font-semibold ${isExpanded ? 'leading-tight' : 'truncate'}`}>
                            {event.courseCode && <span className="font-black mr-1 opacity-90">{event.courseCode}</span>}
                            {event.title}
                            </span>
                        </div>
                    );
                    })}
                </div>
                </div>
            );
            })}
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { FileUpload } from './components/FileUpload';
import { CalendarView } from './components/CalendarView';
import { EventList } from './components/EventList';
import { GradingList } from './components/GradingList';
import { ProfessorModal } from './components/ProfessorModal';
import { StudySessionModal } from './components/StudySessionModal';
import { SyllabusEvent, ProcessingStatus, EventType, GradingRule } from './types';
import { parseSyllabus, fetchProfessorInfo, ProfessorInfo, generateStudySchedule } from './services/geminiService';
import { generateICS, downloadICS } from './utils/icsUtils';
import { RefreshCw, Calendar as CalendarIcon, Sun, Moon, List, Percent, BookOpen } from 'lucide-react';

interface CourseData {
  name: string;
  courseCode?: string;
  professor?: string;
  grading: GradingRule[];
}

const App: React.FC = () => {
  const [status, setStatus] = useState<ProcessingStatus>('IDLE');
  const [allEvents, setAllEvents] = useState<SyllabusEvent[]>([]);
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'events' | 'grading'>('events');
  
  // Professor Modal State
  const [isProfModalOpen, setIsProfModalOpen] = useState(false);
  const [selectedProf, setSelectedProf] = useState<{name: string, course: string} | null>(null);
  const [profInfo, setProfInfo] = useState<ProfessorInfo | null>(null);
  const [isLoadingProf, setIsLoadingProf] = useState(false);
  const [profError, setProfError] = useState<string | null>(null);

  // Study Session Modal State
  const [isStudyModalOpen, setIsStudyModalOpen] = useState(false);
  const [studyTargetEvent, setStudyTargetEvent] = useState<SyllabusEvent | null>(null);
  const [isGeneratingStudy, setIsGeneratingStudy] = useState(false);
  
  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // File reader helper
  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFilesSelect = async (files: File[]) => {
    setStatus('READING');
    try {
      // Read all files in parallel (reading is safe)
      const filePromises = files.map(async (file) => {
        const base64 = await readFileAsBase64(file);
        return { base64, type: file.type, name: file.name };
      });

      const fileDataList = await Promise.all(filePromises);
      
      setStatus('EXTRACTING');
      
      const results: any[] = [];
      
      // Process files sequentially to avoid Rate Limits (429)
      for (const fileData of fileDataList) {
        try {
           const result = await parseSyllabus(fileData.base64, fileData.type);
           // Inject course name into each event
           const events = result.events.map(event => ({
             ...event,
             courseName: result.courseName,
             courseCode: result.courseCode,
             professorName: result.professorName
           }));
           results.push({
             events,
             course: {
               name: result.courseName,
               courseCode: result.courseCode,
               professor: result.professorName,
               grading: result.grading
             }
           });
           
           // Small delay between files to be gentle on the quota if there are multiple
           if (fileDataList.length > 1) {
             await new Promise(resolve => setTimeout(resolve, 1000));
           }

         } catch (e) {
           console.error(`Failed to parse ${fileData.name}`, e);
           // We continue processing other files even if one fails
         }
      }
      
      // Flatten arrays and apply strict filtering
      const validResults = results; // try/catch above ensures results contains only successful ones
      
      const mergedEvents = validResults.flatMap(r => r.events).filter(e => {
          // Strict filtering of non-essential dates
          if (e.type === EventType.HOLIDAY) return false;
          
          const titleLower = e.title.toLowerCase();
          const nonEssentialKeywords = ['syllabus updated', 'last updated', 'classes begin', 'classes end', 'spring break', 'winter break', 'fall break', 'withdrawal'];
          
          if (nonEssentialKeywords.some(keyword => titleLower.includes(keyword))) {
              return false;
          }

          // Validate date
          if (!e.date) return false;
          const timestamp = Date.parse(e.date);
          if (isNaN(timestamp)) return false;
          
          return true;
      });
      
      const mergedCourses = validResults.map(r => r.course);
      
      if (mergedEvents.length === 0 && mergedCourses.length === 0) {
        alert("Could not extract any data. Please check your files.");
        setStatus('IDLE');
        return;
      }

      setAllEvents(mergedEvents);
      setCourses(mergedCourses);
      setStatus('COMPLETE');
      
      // Select the date of the first event if available
      if (mergedEvents.length > 0) {
        // Sort to find earliest date
        const sorted = [...mergedEvents].sort((a,b) => a.date.localeCompare(b.date));
        setSelectedDate(new Date(sorted[0].date));
      }

    } catch (error) {
      console.error(error);
      setStatus('ERROR');
      alert("An unexpected error occurred during processing.");
    }
  };

  const handleDeleteEvent = (id: string) => {
    setAllEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleSaveEvent = (savedEvent: SyllabusEvent) => {
    setAllEvents(prev => {
        const exists = prev.some(e => e.id === savedEvent.id);
        if (exists) {
            return prev.map(e => e.id === savedEvent.id ? savedEvent : e);
        } else {
            return [...prev, savedEvent];
        }
    });
  };

  const handleExport = () => {
    if (allEvents.length === 0) return;
    const icsContent = generateICS(allEvents, "My Courses");
    downloadICS("course-calendar.ics", icsContent);
  };

  const handleProfessorClick = async (name: string, course: string) => {
    setSelectedProf({ name, course });
    setIsProfModalOpen(true);
    setIsLoadingProf(true);
    setProfError(null);
    setProfInfo(null);
    
    try {
        const info = await fetchProfessorInfo(name, course);
        setProfInfo(info);
    } catch (err) {
        console.error(err);
        setProfError("Could not retrieve professor details. Please try again.");
    } finally {
        setIsLoadingProf(false);
    }
  };

  const handlePlanStudy = (event: SyllabusEvent) => {
    setStudyTargetEvent(event);
    setIsStudyModalOpen(true);
  };

  const handleGenerateSessions = async (count: number, length: string, timePreference: string) => {
    if (!studyTargetEvent) return;

    setIsGeneratingStudy(true);
    try {
        const newSessions = await generateStudySchedule({
            targetEvent: studyTargetEvent,
            sessionCount: count,
            sessionLength: length,
            timePreference: timePreference
        });

        if (newSessions.length > 0) {
            setAllEvents(prev => [...prev, ...newSessions]);
            setIsStudyModalOpen(false);
            alert(`Successfully added ${newSessions.length} study sessions!`);
        } else {
            alert("Could not generate study sessions. Please try again.");
        }
    } catch (error) {
        console.error(error);
        alert("Failed to generate study schedule.");
    } finally {
        setIsGeneratingStudy(false);
    }
  };

  const resetApp = () => {
    setAllEvents([]);
    setCourses([]);
    setStatus('IDLE');
    setSelectedDate(new Date());
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300 bg-[#f0f2f5] dark:bg-lassonde-black">
      {/* Navbar */}
      <header className="bg-white/80 dark:bg-[#111]/80 border-b border-slate-100 dark:border-white/5 sticky top-0 z-50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-lassonde-red p-2.5 rounded-2xl shadow-lg shadow-lassonde-red/30">
                <CalendarIcon className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-2xl text-slate-900 dark:text-white tracking-tighter">Syllabus Sync</span>
          </div>
          <div className="flex items-center gap-4">
             {status === 'COMPLETE' && (
                <button 
                  onClick={resetApp}
                  className="text-sm text-slate-500 hover:text-lassonde-red dark:text-slate-400 dark:hover:text-lassonde-red font-bold flex items-center transition-colors px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <RefreshCw className="w-4 h-4 mr-2" /> Reset
                </button>
             )}
             <button
               onClick={() => setDarkMode(!darkMode)}
               className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-lassonde-yellow transition-colors border border-slate-200 dark:border-white/5"
               title="Toggle Dark Mode"
             >
               {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>
          </div>
        </div>
      </header>

      <main className="flex-grow pb-16">
        {status === 'IDLE' || status === 'READING' || status === 'EXTRACTING' ? (
           <>
            <Hero />
            <FileUpload 
              onFilesSelect={handleFilesSelect} 
              isProcessing={status === 'READING' || status === 'EXTRACTING'}
            />
            
            {/* Features Grid */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-24">
              <div className="grid md:grid-cols-3 gap-10">
                {[
                  { title: "AI Analysis", icon: <BookOpen className="w-6 h-6 text-white" />, color: "bg-lassonde-teal", desc: "Parses complex PDF layouts to find key dates instantly." },
                  { title: "Grading Breakdown", icon: <Percent className="w-6 h-6 text-white" />, color: "bg-lassonde-plum", desc: "Know exactly what every assignment is worth." },
                  { title: "Course Codes", icon: <List className="w-6 h-6 text-white" />, color: "bg-lassonde-navy", desc: "Automatically tags events with codes like 'MATH 2030'." }
                ].map((f, i) => (
                  <div key={i} className="bg-white dark:bg-[#111] p-10 rounded-[2.5rem] border border-white/50 dark:border-white/5 shadow-soft hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-2 group">
                    <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center mb-8 shadow-lg ${f.color} group-hover:scale-110 transition-transform duration-300`}>
                        {f.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">{f.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
           </>
        ) : (
          <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-10 animate-fade-in-up">
            <div className="flex flex-col lg:flex-row gap-10 h-[calc(100vh-10rem)]">
              {/* Left Column: Calendar */}
              <div className="flex-grow lg:w-2/3 h-full overflow-hidden flex flex-col">
                <CalendarView 
                  events={allEvents} 
                  onSelectDate={setSelectedDate}
                  selectedDate={selectedDate}
                />
              </div>

              {/* Right Column: Events & Grading */}
              <div className="lg:w-1/3 h-full flex flex-col">
                 {/* Tabs */}
                 <div className="flex p-1.5 bg-white dark:bg-[#111] rounded-2xl mb-6 shrink-0 shadow-soft border border-slate-100 dark:border-white/5">
                    <button
                      onClick={() => setActiveTab('events')}
                      className={`flex-1 flex items-center justify-center py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                        activeTab === 'events' 
                          ? 'bg-lassonde-red text-white shadow-md' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <List className="w-4 h-4 mr-2" />
                      Agenda
                    </button>
                    <button
                      onClick={() => setActiveTab('grading')}
                      className={`flex-1 flex items-center justify-center py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                        activeTab === 'grading' 
                          ? 'bg-lassonde-plum text-white shadow-md' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Percent className="w-4 h-4 mr-2" />
                      Grading
                    </button>
                 </div>

                 <div className="flex-1 overflow-hidden">
                   {activeTab === 'events' ? (
                      <EventList 
                        events={allEvents} 
                        onDeleteEvent={handleDeleteEvent}
                        onExport={handleExport}
                        onPlanStudy={handlePlanStudy}
                        onSaveEvent={handleSaveEvent}
                      />
                   ) : (
                      <GradingList 
                        courses={courses} 
                        onProfessorClick={handleProfessorClick}
                      />
                   )}
                 </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <ProfessorModal 
        isOpen={isProfModalOpen}
        onClose={() => setIsProfModalOpen(false)}
        professorName={selectedProf?.name || ''}
        courseName={selectedProf?.course}
        info={profInfo}
        isLoading={isLoadingProf}
        error={profError}
      />

      <StudySessionModal 
        isOpen={isStudyModalOpen}
        onClose={() => setIsStudyModalOpen(false)}
        event={studyTargetEvent}
        onSubmit={handleGenerateSessions}
        isGenerating={isGeneratingStudy}
      />

      <footer className="bg-white dark:bg-[#111] border-t border-slate-100 dark:border-white/5 py-10 mt-auto transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-slate-400 dark:text-slate-600 text-sm font-bold">
             Syllabus Sync with Gemini 2.5 Flash
          </p>
        </div>
      </footer>

      {/* Global styles for animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fadeIn 0.6s ease-out forwards;
        }
        /* Custom scrollbar */
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: transparent;
          border-radius: 20px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
        }
        .dark .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.3);
        }
      `}</style>
    </div>
  );
};

export default App;
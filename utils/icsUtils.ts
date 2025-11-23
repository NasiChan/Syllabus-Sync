import { SyllabusEvent } from "../types";

export const generateICS = (events: SyllabusEvent[], calendarName: string = "Syllabus Calendar") => {
  let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//SyllabusSync//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\nX-WR-CALNAME:${calendarName}\n`;

  events.forEach((event) => {
    // Basic date parsing (Assumes YYYY-MM-DD)
    const dateStr = event.date.replace(/-/g, '');
    const startDate = dateStr;
    
    // Construct summary: [MATH2030] Exam Name or [Calculus] Exam Name
    const prefix = event.courseCode ? `[${event.courseCode}]` : (event.courseName ? `[${event.courseName}]` : '');
    const summary = prefix ? `${prefix} ${event.title}` : event.title;

    icsContent += `BEGIN:VEVENT\n`;
    icsContent += `UID:${event.id}@syllabussync.app\n`;
    icsContent += `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z\n`;
    icsContent += `DTSTART;VALUE=DATE:${startDate}\n`;
    icsContent += `SUMMARY:${summary}\n`;
    
    let description = event.description || "";
    if (event.courseName && event.courseCode) {
        description = `Course: ${event.courseCode} - ${event.courseName}\\n${description}`;
    } else if (event.courseName) {
        description = `Course: ${event.courseName}\\n${description}`;
    }

    if (event.professorName) {
        description = `Professor: ${event.professorName}\\n${description}`;
    }
    
    if (description) {
      icsContent += `DESCRIPTION:${description}\n`;
    }
    
    icsContent += `CATEGORIES:${event.type}\n`;
    icsContent += `END:VEVENT\n`;
  });

  icsContent += `END:VCALENDAR`;

  return icsContent;
};

export const downloadICS = (filename: string, content: string) => {
  const element = document.createElement("a");
  const file = new Blob([content], { type: "text/calendar" });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
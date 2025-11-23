import React, { useCallback, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, Loader2, AlertCircle, Files } from 'lucide-react';

interface FileUploadProps {
  onFilesSelect: (files: File[]) => void;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndProcessFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    const validFiles: File[] = [];
    let errorMessage = null;

    const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

    for (const file of files) {
        if (!validTypes.includes(file.type)) {
            errorMessage = "Some files were skipped. Please upload PDF or Images only.";
            continue;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            errorMessage = "Some files were skipped. Max size is 10MB.";
            continue;
        }
        validFiles.push(file);
    }

    if (validFiles.length === 0 && files.length > 0) {
        setError("No valid files found. Please upload PDF or Images under 10MB.");
        return;
    }

    if (errorMessage) {
        setError(errorMessage);
    } else {
        setError(null);
    }

    if (validFiles.length > 0) {
        onFilesSelect(validFiles);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFiles(e.dataTransfer.files);
    }
  }, [onFilesSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFiles(e.target.files);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-8 px-6">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative rounded-[2.5rem] p-16 transition-all duration-500 ease-out text-center cursor-pointer group
          ${isDragging 
            ? 'bg-pastel-red/50 border-2 border-lassonde-red scale-[1.02]' 
            : 'bg-white dark:bg-white/5 shadow-soft-lg dark:shadow-none border border-white/50 dark:border-white/10 hover:shadow-xl'
          }
          ${isProcessing ? 'opacity-60 pointer-events-none grayscale' : ''}
        `}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-50"
          onChange={handleFileInput}
          disabled={isProcessing}
          accept=".pdf,image/*"
          multiple
        />
        
        <div className="flex flex-col items-center justify-center space-y-6 relative z-20">
          {isProcessing ? (
            <div className="flex flex-col items-center animate-pulse">
               <div className="p-5 rounded-full bg-lassonde-red/10 mb-4">
                 <Loader2 className="w-10 h-10 text-lassonde-red animate-spin" />
               </div>
               <p className="text-xl font-bold text-slate-800 dark:text-slate-100">Analyzing Documents...</p>
               <p className="text-slate-500 dark:text-slate-400">Gemini is extracting your schedule</p>
            </div>
          ) : (
            <>
              <div className={`
                 p-8 rounded-[2rem] transition-all duration-500 shadow-soft dark:shadow-none
                 ${isDragging ? 'bg-white text-lassonde-red scale-110' : 'bg-slate-50 dark:bg-white/10 text-lassonde-red group-hover:scale-110 group-hover:bg-lassonde-red group-hover:text-white group-hover:rotate-3'}
              `}>
                <Upload className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  Drop files here or <span className="text-lassonde-red underline decoration-2 decoration-lassonde-red/30 underline-offset-4">browse</span>
                </p>
                <p className="text-base text-slate-400 dark:text-slate-500">Support for PDF and Images (Max 10MB)</p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4 mt-6 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300">
                   <Files className="w-3.5 h-3.5 mr-2" /> Multi-file
                </span>
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300">
                   <FileText className="w-3.5 h-3.5 mr-2" /> PDF
                </span>
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300">
                   <ImageIcon className="w-3.5 h-3.5 mr-2" /> IMG
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-8 p-5 bg-red-50 dark:bg-red-900/20 rounded-3xl flex items-center text-lassonde-red dark:text-red-200 text-sm animate-fade-in shadow-sm border border-red-100 dark:border-red-900/30">
          <AlertCircle className="w-5 h-5 mr-4 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
};
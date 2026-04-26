import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, ChevronRight, Loader2, AlertCircle, ClipboardList } from 'lucide-react';

function DropZone({ label, sublabel, icon: Icon, file, onFile, onClear, accept }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFile(dropped);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => !file && inputRef.current?.click()}
      className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden
        ${file
          ? 'border-emerald-500/50 bg-emerald-500/5 cursor-default'
          : dragActive
            ? 'border-brand-400 bg-brand-500/10 scale-[1.01] cursor-copy'
            : 'border-white/15 bg-white/3 hover:border-brand-500/40 hover:bg-brand-500/5 cursor-pointer'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files[0] && onFile(e.target.files[0])}
      />
      <div className="p-6 min-h-[160px] flex flex-col items-center justify-center text-center gap-3">
        {file ? (
          <>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
              <FileText className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-white/40 mt-0.5">{(file.size / 1024).toFixed(1)} KB · Ready to analyze</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/15 px-3 py-1.5 rounded-lg transition-colors"
            >
              <X className="w-3 h-3" /> Remove file
            </button>
          </>
        ) : (
          <>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${dragActive ? 'bg-brand-500/30' : 'bg-white/5'}`}>
              <Icon className={`w-6 h-6 transition-colors ${dragActive ? 'text-brand-300' : 'text-white/30'}`} />
            </div>
            <div>
              <p className="font-semibold text-white/70 text-sm">{label}</p>
              <p className="text-xs text-white/35 mt-1">{sublabel}</p>
            </div>
            <span className="text-xs bg-white/5 text-white/30 px-3 py-1 rounded-full border border-white/8">
              PDF · DOCX · TXT
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export default function UploadZone({ onAnalyze, isLoading, error, activeTab }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdText, setJdText] = useState('');

  const canAnalyze = resumeFile && jdText.trim().length > 50 && !isLoading;

  const handleAnalyze = (tab) => {
    if (canAnalyze) {
      onAnalyze(tab, resumeFile, jdText);
    }
  };

  return (
    <section id="analyzer" className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card p-6 sm:p-8 border border-white/10 shadow-2xl shadow-black/30"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white">Resume Analyzer</h2>
          <p className="text-white/40 text-sm mt-1">Upload your resume and paste the job description to begin</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {/* Resume Drop Zone */}
          <div>
            <label className="section-label block mb-2.5">Your Resume</label>
            <DropZone
              label="Drop your resume here"
              sublabel="or click to browse files"
              icon={Upload}
              file={resumeFile}
              onFile={setResumeFile}
              onClear={() => setResumeFile(null)}
              accept=".pdf,.docx,.txt"
            />
          </div>

          {/* JD Text Area */}
          <div>
            <label className="section-label block mb-2.5">Job Description</label>
            <div className={`relative rounded-2xl border-2 border-dashed overflow-hidden transition-all duration-300
              ${jdText.length > 50 ? 'border-emerald-500/40 bg-emerald-500/3' : 'border-white/15 bg-white/3 hover:border-brand-500/30'}
            `}>
              <ClipboardList className="absolute top-4 left-4 w-4 h-4 text-white/20 pointer-events-none" />
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder={`Paste the full job description here...\n\nInclude required skills, qualifications, and responsibilities for best results.`}
                className="w-full bg-transparent text-white placeholder-white/25 text-sm resize-none focus:outline-none p-4 pl-10 min-h-[160px]"
              />
              {jdText && (
                <button
                  onClick={() => setJdText('')}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors"
                >
                  <X className="w-3 h-3 text-white/60" />
                </button>
              )}
              <div className="flex items-center justify-between px-4 pb-3 pt-1 border-t border-white/5">
                <span className="text-xs text-white/20">{jdText.length} characters</span>
                {jdText.length > 0 && jdText.length < 50 && (
                  <span className="text-xs text-amber-400">Paste more content for better results</span>
                )}
                {jdText.length >= 50 && (
                  <span className="text-xs text-emerald-400">✓ Ready for analysis</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-5"
            >
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => handleAnalyze('score')}
            disabled={!canAnalyze}
            className="btn-primary flex-1 flex items-center justify-center gap-2.5 py-3.5 text-base"
          >
            {isLoading && activeTab === 'score' ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Resume...</>
            ) : (
              <><ChevronRight className="w-4 h-4" /> Check ATS Score</>
            )}
          </button>
          <button
            onClick={() => handleAnalyze('interview')}
            disabled={!canAnalyze}
            className="btn-secondary flex-1 flex items-center justify-center gap-2.5 py-3.5 text-base"
          >
            {isLoading && activeTab === 'interview' ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating Questions...</>
            ) : (
              <><ClipboardList className="w-4 h-4" /> Interview Prep</>
            )}
          </button>
        </div>

        {!resumeFile && !jdText && (
          <p className="text-center text-xs text-white/20 mt-4">
            Both a resume file and job description are required to run the analysis
          </p>
        )}
      </motion.div>
    </section>
  );
}

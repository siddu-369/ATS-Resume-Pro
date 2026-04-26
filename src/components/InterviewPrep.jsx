import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown, Copy, Check, BookOpen, AlertTriangle,
  Lightbulb, MessageSquare, Target, Cpu, Download
} from 'lucide-react';

const TYPE_STYLES = {
  Behavioral: 'tag-blue',
  Technical: 'tag-green',
  Situational: 'tag-yellow',
  General: 'bg-white/10 text-white/60 border border-white/10 text-xs font-medium px-2.5 py-1 rounded-full',
};

const DIFFICULTY_STYLES = {
  Easy: 'text-emerald-400',
  Medium: 'text-amber-400',
  Hard: 'text-red-400',
};

function QuestionCard({ q, index }) {
  const [open, setOpen] = useState(index === 0);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`Q: ${q.question}\n\nAnswer Guidance:\n${q.answer_hint}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`glass-card border overflow-hidden transition-all duration-200 ${
        open ? 'border-brand-500/30' : 'border-white/8 hover:border-white/15'
      }`}
    >
      {/* Question Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-4 p-5 text-left"
      >
        <div className="w-7 h-7 rounded-lg bg-brand-500/20 text-brand-400 font-bold text-sm flex items-center justify-center flex-shrink-0 mt-0.5">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium leading-snug">{q.question}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {q.type && <span className={TYPE_STYLES[q.type] || TYPE_STYLES.General}>{q.type}</span>}
            {q.difficulty && (
              <span className={`text-xs font-medium ${DIFFICULTY_STYLES[q.difficulty] || 'text-white/40'}`}>
                {q.difficulty}
              </span>
            )}
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-white/40 flex-shrink-0 mt-1 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded Content */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-white/5 pt-4">
              {/* Why Asked */}
              {q.why_asked && (
                <div className="flex items-start gap-2.5 text-xs text-white/40 bg-white/3 rounded-lg p-3">
                  <Target className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" />
                  <span><strong className="text-brand-300">Why this is asked:</strong> {q.why_asked}</span>
                </div>
              )}

              {/* Answer Hint */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">Answer Guidance</p>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm text-white/70 leading-relaxed bg-white/3 rounded-xl p-4 border border-white/5">
                  {q.answer_hint}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function InterviewPrep({ results }) {
  if (!results) return null;

  const {
    questions = [],
    key_topics = [],
    resume_gaps = [],
    preparation_tips = [],
    role_insights,
  } = results;

  const handleExport = () => {
    const text = `INTERVIEW PREPARATION GUIDE
============================
${role_insights || ''}

INTERVIEW QUESTIONS (${questions.length})
${questions.map((q, i) => `
${i + 1}. [${q.type}] ${q.question}
Answer Guidance: ${q.answer_hint}
`).join('\n')}

KEY TOPICS TO STUDY
${key_topics.map((t, i) => `${i + 1}. ${t}`).join('\n')}

PREPARATION TIPS
${preparation_tips.map((t, i) => `${i + 1}. ${t}`).join('\n')}

RESUME GAPS TO ADDRESS
${resume_gaps.map((g, i) => `${i + 1}. ${g}`).join('\n')}
`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interview-prep-guide.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-16"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Interview Preparation</h2>
          <p className="text-white/40 text-sm mt-1">AI-generated questions and answers tailored to your resume and JD</p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
          <Download className="w-4 h-4" />
          Export Guide
        </button>
      </div>

      {/* Role Insights Banner */}
      {role_insights && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-brand-500/20 p-5 mb-6 flex items-start gap-3"
        >
          <MessageSquare className="w-5 h-5 text-brand-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-brand-300 uppercase tracking-wider mb-1">What Interviewers Are Looking For</p>
            <p className="text-sm text-white/70 leading-relaxed">{role_insights}</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Questions (left 2/3) */}
        <div className="lg:col-span-2 space-y-3">
          <p className="section-label mb-4">
            {questions.length} Targeted Questions
          </p>
          {questions.map((q, i) => (
            <QuestionCard key={q.id || i} q={q} index={i} />
          ))}
        </div>

        {/* Sidebar (right 1/3) */}
        <div className="space-y-5">
          {/* Key Topics */}
          {key_topics.length > 0 && (
            <div className="glass-card border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-semibold text-white">Key Topics to Study</h3>
              </div>
              <ul className="space-y-2">
                {key_topics.map((topic, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-white/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Preparation Tips */}
          {preparation_tips.length > 0 && (
            <div className="glass-card border border-teal-500/15 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-4 h-4 text-teal-400" />
                <h3 className="text-sm font-semibold text-white">Prep Tips</h3>
              </div>
              <ul className="space-y-3">
                {preparation_tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-white/60">
                    <span className="w-4 h-4 rounded-full bg-teal-500/20 text-teal-400 text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                      {i + 1}
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resume Gaps */}
          {resume_gaps.length > 0 && (
            <div className="glass-card border border-amber-500/15 p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Gaps to Address</h3>
              </div>
              <ul className="space-y-2">
                {resume_gaps.map((gap, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-white/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1" />
                    {gap}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

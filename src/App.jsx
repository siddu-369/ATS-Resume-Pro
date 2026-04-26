import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ChevronRight, BarChart3, MessageSquare } from 'lucide-react';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UploadZone from './components/UploadZone';
import ScorePanel from './components/ScorePanel';
import InterviewPrep from './components/InterviewPrep';
import BYOKModal from './components/BYOKModal';

import { extractResumeText, truncateText } from './lib/parser';
import {
  callAI,
  ATS_SCORE_SYSTEM, ATS_SCORE_USER,
  INTERVIEW_PREP_SYSTEM, INTERVIEW_PREP_USER,
} from './lib/ai';

// Load saved settings from localStorage
function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem('ats_ai_settings') || '{}');
  } catch {
    return {};
  }
}

const HOW_IT_WORKS = [
  { icon: FileText, step: '01', title: 'Upload Resume', desc: 'Drop your PDF or DOCX resume into the analyzer. We extract the text locally in your browser.' },
  { icon: ChevronRight, step: '02', title: 'Add Job Description', desc: 'Paste the full job posting. The more detail, the more accurate your analysis will be.' },
  { icon: BarChart3, step: '03', title: 'Get AI Analysis', desc: 'Our AI scores your resume across 5 dimensions and generates tailored interview prep.' },
];

const FEATURE_CARDS = [
  {
    icon: '🎯',
    title: 'ATS Score Analysis',
    desc: 'Know exactly how your resume scores across keywords, skills, experience, education, and formatting before you apply.',
    tags: ['Keyword Match', 'Gap Analysis', 'Score Breakdown'],
    color: 'border-brand-500/20',
  },
  {
    icon: '🎤',
    title: 'Interview Preparation',
    desc: 'Get 10 targeted interview questions with STAR-format answer guidance, key study topics, and red flags to address.',
    tags: ['10 Questions', 'STAR Format', 'Role Insights'],
    color: 'border-teal-500/20',
  },
  {
    icon: '🔑',
    title: 'Bring Your Own Key',
    desc: 'Use your own API key from Groq, OpenAI, Google Gemini, or OpenRouter. Your data never touches our servers.',
    tags: ['100% Private', 'Free Groq Tier', 'Multiple Providers'],
    color: 'border-amber-500/20',
  },
];

export default function App() {
  const [aiSettings, setAiSettings] = useState(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(null); // 'score' | 'interview'
  const [scoreResults, setScoreResults] = useState(null);
  const [interviewResults, setInterviewResults] = useState(null);
  const [error, setError] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);

  const handleSaveSettings = useCallback((newSettings) => {
    setAiSettings(newSettings);
    localStorage.setItem('ats_ai_settings', JSON.stringify(newSettings));
  }, []);

  const handleAnalyze = useCallback(async (tab, file, jdText) => {
    setError(null);
    const apiKey = aiSettings?.keys?.[aiSettings?.provider];
    const provider = aiSettings?.provider || 'groq';
    const model = aiSettings?.models?.[provider];

    if (!apiKey?.trim()) {
      setError('No API key configured. Click "API Settings" in the top-right to add your key.');
      return;
    }

    setIsLoading(true);
    setActiveTab(tab);

    try {
      const resumeText = await extractResumeText(file);
      const safeResume = truncateText(resumeText);
      const safeJD = truncateText(jdText, 8000);

      if (tab === 'score') {
        const result = await callAI(
          ATS_SCORE_SYSTEM,
          ATS_SCORE_USER(safeResume, safeJD),
          apiKey,
          provider,
          model
        );
        setScoreResults(result);
        setInterviewResults(null);
        setTimeout(() => {
          document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else {
        const result = await callAI(
          INTERVIEW_PREP_SYSTEM,
          INTERVIEW_PREP_USER(safeResume, safeJD),
          apiKey,
          provider,
          model
        );
        setInterviewResults(result);
        setScoreResults(null);
        setTimeout(() => {
          document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [aiSettings]);

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      <Navbar onOpenSettings={() => setSettingsOpen(true)} aiSettings={aiSettings} />

      {/* Hero */}
      <Hero onGetStarted={() => document.getElementById('analyzer')?.scrollIntoView({ behavior: 'smooth' })} />

      {/* How It Works */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <p className="section-label mb-3">Simple Process</p>
          <h2 className="text-3xl font-bold text-white">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map(({ icon: Icon, step, title, desc }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-6 relative"
            >
              <div className="text-6xl font-black text-white/5 absolute top-4 right-4 leading-none">{step}</div>
              <div className="w-12 h-12 rounded-2xl bg-brand-500/15 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Upload Analyzer */}
      <UploadZone
        onAnalyze={(tab, file, jd) => handleAnalyze(tab, file, jd)}
        isLoading={isLoading}
        error={error}
        activeTab={activeTab}
      />

      {/* Results */}
      <div id="results">
        <AnimatePresence mode="wait">
          {scoreResults && (
            <motion.div key="score" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ScorePanel results={scoreResults} />
            </motion.div>
          )}
          {interviewResults && (
            <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <InterviewPrep results={interviewResults} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <p className="section-label mb-3">What You Get</p>
          <h2 className="text-3xl font-bold text-white">Everything You Need to Land the Role</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURE_CARDS.map(({ icon, title, desc, tags, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card-hover p-6 border ${color}`}
            >
              <div className="text-3xl mb-4">{icon}</div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-4">{desc}</p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="text-xs bg-white/5 text-white/40 border border-white/8 px-2.5 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-white/30">
            © 2026 ATS Resume Pro · Built with ❤️ for job seekers
          </div>
          <div className="flex items-center gap-4 text-xs text-white/25">
            <span>100% Client-Side</span>
            <span>·</span>
            <span>No Data Stored</span>
            <span>·</span>
            <span>BYOK Powered</span>
          </div>
        </div>
      </footer>

      {/* BYOK Modal */}
      <BYOKModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={aiSettings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

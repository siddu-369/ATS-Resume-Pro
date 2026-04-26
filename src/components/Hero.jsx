import { motion } from 'framer-motion';
import { ArrowDown, Shield, Zap, Lock } from 'lucide-react';

const BADGES = [
  { icon: Shield, label: '100% Private' },
  { icon: Zap, label: 'AI Powered' },
  { icon: Lock, label: 'BYOK Secure' },
];

export default function Hero({ onGetStarted }) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-20 overflow-hidden">
      {/* Background Blobs */}
      <div className="blob-1 top-[-100px] left-[-200px] animate-float" />
      <div className="blob-2 bottom-[0px] right-[-150px] animate-float-delayed" />
      <div className="blob-1 top-[40%] right-[-300px] animate-float" style={{ animationDelay: '4s', opacity: 0.5 }} />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Top Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300 text-sm font-medium mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          Free ATS Resume Checker · No Sign-up Required
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6"
        >
          Beat the{' '}
          <span className="text-gradient">ATS</span>
          <br />
          Land the Interview
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Instantly score your resume against any job description, identify missing keywords, 
          and get AI-powered interview preparation — all private, all free.
        </motion.p>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-12"
        >
          {BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 px-3.5 py-2 rounded-full glass-card text-sm text-white/60">
              <Icon className="w-3.5 h-3.5 text-brand-400" />
              {label}
            </div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={onGetStarted}
            className="btn-primary text-base px-8 py-4 flex items-center gap-2 shadow-xl shadow-brand-500/25"
          >
            Analyze My Resume
            <ArrowDown className="w-4 h-4" />
          </button>
          <div className="text-sm text-white/30">
            Upload PDF or DOCX · No sign-up needed
          </div>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-8 mt-16 pt-8 border-t border-white/5"
        >
          {[
            { value: '75%', label: 'Resumes filtered by ATS before human review' },
            { value: '6 sec', label: 'Average recruiter time spent on a resume' },
            { value: '3x', label: 'More interviews with ATS-optimized resumes' },
          ].map(({ value, label }) => (
            <div key={value} className="text-center">
              <div className="text-2xl font-black text-gradient">{value}</div>
              <div className="text-xs text-white/35 max-w-[140px] mt-1 leading-snug">{label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

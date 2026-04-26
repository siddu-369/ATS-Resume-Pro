import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Lightbulb, TrendingUp, Download } from 'lucide-react';
import ScoreRing from './ScoreRing';

const DIMENSIONS = [
  { key: 'keyword_score', label: 'Keyword Match', description: 'How well your resume keywords align with the JD' },
  { key: 'skills_score', label: 'Skills Alignment', description: 'Technical and soft skills match' },
  { key: 'experience_score', label: 'Experience Fit', description: 'Years and type of experience match' },
  { key: 'education_score', label: 'Education', description: 'Educational requirements match' },
  { key: 'formatting_score', label: 'ATS Formatting', description: 'Resume structure and readability for ATS' },
];

function getBarColor(score) {
  if (score >= 80) return 'from-teal-500 to-teal-400';
  if (score >= 60) return 'from-brand-600 to-brand-400';
  if (score >= 40) return 'from-amber-600 to-amber-400';
  return 'from-red-700 to-red-500';
}

function DimensionBar({ label, description, score, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="space-y-1.5"
    >
      <div className="flex items-center justify-between text-sm">
        <div>
          <span className="text-white/80 font-medium">{label}</span>
          <span className="text-white/30 text-xs ml-2 hidden sm:inline">{description}</span>
        </div>
        <span className="font-bold text-white">{score}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, delay: delay + 0.2, ease: [0.34, 1.2, 0.64, 1] }}
          className={`h-full rounded-full bg-gradient-to-r ${getBarColor(score)}`}
        />
      </div>
    </motion.div>
  );
}

export default function ScorePanel({ results }) {
  if (!results) return null;

  const {
    overall_score,
    keyword_score,
    skills_score,
    experience_score,
    education_score,
    formatting_score,
    matched_keywords = [],
    missing_keywords = [],
    strengths = [],
    recommendations = [],
    summary,
  } = results;

  const dimensionScores = { keyword_score, skills_score, experience_score, education_score, formatting_score };

  const handleExport = () => {
    const text = `ATS RESUME ANALYSIS REPORT
================================
Overall Score: ${overall_score}/100
${summary}

DIMENSION SCORES
----------------
${DIMENSIONS.map(d => `${d.label}: ${dimensionScores[d.key]}/100`).join('\n')}

MATCHED KEYWORDS (${matched_keywords.length})
${matched_keywords.join(', ')}

MISSING KEYWORDS (${missing_keywords.length})
${missing_keywords.join(', ')}

STRENGTHS
${strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

RECOMMENDATIONS
${recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}
`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ats-analysis-report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-12"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">ATS Score Report</h2>
          <p className="text-white/40 text-sm mt-1">AI-powered analysis against your target job description</p>
        </div>
        <button
          onClick={handleExport}
          className="btn-secondary flex items-center gap-2 text-sm py-2.5"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Main Score Card */}
      <div className="glass-card border border-white/10 p-6 sm:p-8 mb-5">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* Score Ring */}
          <div className="flex-shrink-0">
            <ScoreRing score={overall_score} size={180} />
          </div>

          {/* Summary + Dimensions */}
          <div className="flex-1 w-full space-y-4">
            {summary && (
              <p className="text-white/60 text-sm leading-relaxed bg-white/3 rounded-xl p-4 border border-white/5">
                {summary}
              </p>
            )}
            <div className="space-y-3">
              {DIMENSIONS.map((d, i) => (
                <DimensionBar
                  key={d.key}
                  label={d.label}
                  description={d.description}
                  score={dimensionScores[d.key] ?? 0}
                  delay={i * 0.08}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Keywords Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
        {/* Matched */}
        <div className="glass-card border border-emerald-500/15 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-white text-sm">Matched Keywords</h3>
            <span className="ml-auto text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              {matched_keywords.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {matched_keywords.length > 0 ? (
              matched_keywords.map((kw) => (
                <span key={kw} className="tag-green">{kw}</span>
              ))
            ) : (
              <p className="text-white/30 text-xs">No matched keywords found</p>
            )}
          </div>
        </div>

        {/* Missing */}
        <div className="glass-card border border-red-500/15 p-5">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="w-4 h-4 text-red-400" />
            <h3 className="font-semibold text-white text-sm">Missing Keywords</h3>
            <span className="ml-auto text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full">
              {missing_keywords.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missing_keywords.length > 0 ? (
              missing_keywords.map((kw) => (
                <span key={kw} className="tag-red">{kw}</span>
              ))
            ) : (
              <p className="text-white/30 text-xs">All key terms are covered!</p>
            )}
          </div>
        </div>
      </div>

      {/* Strengths + Recommendations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Strengths */}
        {strengths.length > 0 && (
          <div className="glass-card border border-brand-500/15 p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-brand-400" />
              <h3 className="font-semibold text-white text-sm">Strengths</h3>
            </div>
            <ul className="space-y-2.5">
              {strengths.map((s, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-2 text-sm text-white/70"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
                  {s}
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="glass-card border border-amber-500/15 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-white text-sm">Recommendations</h3>
            </div>
            <ul className="space-y-2.5">
              {recommendations.map((r, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-2 text-sm text-white/70"
                >
                  <span className="text-amber-400 font-bold flex-shrink-0 text-xs mt-0.5">{i + 1}.</span>
                  {r}
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.section>
  );
}

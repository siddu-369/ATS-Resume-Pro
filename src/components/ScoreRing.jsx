import { useEffect, useRef } from 'react';

function getScoreColor(score) {
  if (score >= 80) return { stroke: '#00D4AA', text: 'text-teal-400' };
  if (score >= 60) return { stroke: '#6C63FF', text: 'text-brand-400' };
  if (score >= 40) return { stroke: '#F59E0B', text: 'text-amber-400' };
  return { stroke: '#EF4444', text: 'text-red-400' };
}

function getScoreLabel(score) {
  if (score >= 80) return 'Excellent Match';
  if (score >= 65) return 'Good Match';
  if (score >= 50) return 'Needs Work';
  if (score >= 35) return 'Poor Match';
  return 'Critical Issues';
}

export default function ScoreRing({ score, size = 180, strokeWidth = 12 }) {
  const circleRef = useRef(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const { stroke, text } = getScoreColor(score);

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = circumference; // start at 0
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          circleRef.current.style.strokeDashoffset = offset;
        });
      });
    }
  }, [score, offset, circumference]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6C63FF" />
            <stop offset="100%" stopColor="#00D4AA" />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={strokeWidth}
        />
        {/* Fill */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 1.5s cubic-bezier(0.34, 1.2, 0.64, 1)',
          }}
        />
      </svg>

      {/* Center Text */}
      <div className="relative z-10 text-center">
        <div className={`text-4xl font-black ${text}`}>{score}</div>
        <div className="text-xs text-white/40 font-medium mt-0.5">/ 100</div>
        <div className={`text-xs font-semibold mt-1 ${text}`}>{getScoreLabel(score)}</div>
      </div>
    </div>
  );
}

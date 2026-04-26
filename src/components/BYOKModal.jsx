import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Key, X, Eye, EyeOff, ExternalLink, CheckCircle,
  Cpu, ChevronDown, Loader2, AlertCircle, ShieldCheck, ShieldX
} from 'lucide-react';
import { AI_PROVIDERS } from '../lib/ai';

const BADGE_COLORS = {
  emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  blue:    'bg-blue-500/20 text-blue-400 border-blue-500/30',
  amber:   'bg-amber-500/20 text-amber-400 border-amber-500/30',
  purple:  'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

// Lightweight "ping" calls to validate each key — minimal token usage
async function validateKey(providerId, apiKey, model) {
  if (!apiKey?.trim()) throw new Error('No key entered');

  if (providerId === 'gemini') {
    const m = model || AI_PROVIDERS.gemini.defaultModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Reply with the word OK only.' }] }],
        generationConfig: { maxOutputTokens: 5 },
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `HTTP ${res.status}`);
    }
    return;
  }

  // OpenAI-compatible (Groq, OpenAI, OpenRouter)
  const provider = AI_PROVIDERS[providerId];
  const selectedModel = model || provider.defaultModel;
  const res = await fetch(provider.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': provider.authHeader(apiKey),
      ...(providerId === 'openrouter' ? {
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ATS Resume Pro',
      } : {}),
    },
    body: JSON.stringify({
      model: selectedModel,
      messages: [{ role: 'user', content: 'Reply with the word OK only.' }],
      max_tokens: 5,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }
}

// Validation state per provider: null | 'loading' | 'valid' | { error: string }
function useValidation() {
  const [state, setState] = useState({});

  const validate = useCallback(async (providerId, apiKey, model) => {
    setState(prev => ({ ...prev, [providerId]: 'loading' }));
    try {
      await validateKey(providerId, apiKey, model);
      setState(prev => ({ ...prev, [providerId]: 'valid' }));
    } catch (err) {
      setState(prev => ({ ...prev, [providerId]: { error: err.message } }));
    }
  }, []);

  const reset = useCallback((providerId) => {
    setState(prev => ({ ...prev, [providerId]: null }));
  }, []);

  return { state, validate, reset };
}

export default function BYOKModal({ isOpen, onClose, settings, onSave }) {
  const [activeProvider, setActiveProvider] = useState(settings.provider || 'groq');
  const [keys, setKeys]     = useState(settings.keys   || {});
  const [models, setModels] = useState(settings.models || {});
  const [showKey, setShowKey] = useState({});
  const { state: valState, validate, reset } = useValidation();

  // Reset validation when key changes
  const handleKeyChange = (pid, value) => {
    setKeys(prev => ({ ...prev, [pid]: value }));
    reset(pid); // key changed → invalidate previous result
  };

  const handleClearKey = (pid) => {
    setKeys(prev => ({ ...prev, [pid]: '' }));
    reset(pid);
  };

  const handleSave = () => {
    onSave({ provider: activeProvider, keys, models });
    onClose();
  };

  const providerIds = Object.keys(AI_PROVIDERS);
  const active       = AI_PROVIDERS[activeProvider];
  const currentKey   = keys[activeProvider]   || '';
  const currentModel = models[activeProvider] || active.defaultModel;
  const vStatus      = valState[activeProvider];
  const isValidating = vStatus === 'loading';
  const isValid      = vStatus === 'valid';
  const isInvalid    = vStatus && typeof vStatus === 'object';

  // A key counts as "verified" only when vStatus === 'valid'
  const isVerified = (pid) => valState[pid] === 'valid';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* Modal — scrollable, flexible height */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-xl glass-card border border-white/15 shadow-2xl shadow-brand-500/20
                       flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* ── Header (sticky) ─────────────────────────── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brand-500/20 flex items-center justify-center">
                  <Key className="w-4.5 h-4.5 text-brand-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-tight">API Settings</h2>
                  <p className="text-xs text-white/40 mt-0.5">Keys stored locally · never sent to our servers</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>

            {/* ── Scrollable Body ──────────────────────────── */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">

              {/* Provider Pills */}
              <div>
                <p className="section-label mb-3">Select Provider</p>
                <div className="grid grid-cols-2 gap-2">
                  {providerIds.map((pid) => {
                    const p = AI_PROVIDERS[pid];
                    const verified = isVerified(pid);
                    const hasText  = !!keys[pid]?.trim();
                    return (
                      <button
                        key={pid}
                        onClick={() => setActiveProvider(pid)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-200
                          ${activeProvider === pid
                            ? 'border-brand-500/60 bg-brand-500/15'
                            : 'border-white/8 bg-white/3 hover:bg-white/6 hover:border-white/15'
                          }`}
                      >
                        {/* status dot */}
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors
                          ${verified ? 'bg-emerald-400' : hasText ? 'bg-amber-400' : 'bg-white/20'}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-white truncate">{p.name}</div>
                          <div className={`inline-flex items-center text-xs border px-1.5 py-0.5 rounded-md mt-0.5 ${BADGE_COLORS[p.badgeColor]}`}>
                            {p.badge}
                          </div>
                        </div>
                        {activeProvider === pid && (
                          <CheckCircle className="w-4 h-4 text-brand-400 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 mt-2 px-0.5">
                  <span className="flex items-center gap-1.5 text-xs text-white/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Verified
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-white/30">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Entered (unverified)
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-white/30">
                    <span className="w-2 h-2 rounded-full bg-white/20 inline-block" /> Not set
                  </span>
                </div>
              </div>

              {/* Active provider config */}
              <div className="space-y-4">
                {/* API Key input */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-sm font-medium text-white/80">
                      API Key — {active.name}
                    </label>
                    <a
                      href={active.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {active.docsLabel}
                    </a>
                  </div>

                  <div className="relative">
                    <input
                      type={showKey[activeProvider] ? 'text' : 'password'}
                      value={currentKey}
                      onChange={(e) => handleKeyChange(activeProvider, e.target.value)}
                      placeholder={active.placeholder}
                      className={`input-field pr-20 font-mono text-sm transition-all
                        ${isValid    ? 'border-emerald-500/50 ring-1 ring-emerald-500/20' : ''}
                        ${isInvalid  ? 'border-red-500/50 ring-1 ring-red-500/20'         : ''}
                      `}
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowKey(prev => ({ ...prev, [activeProvider]: !prev[activeProvider] }))}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors"
                      >
                        {showKey[activeProvider] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      {currentKey && (
                        <button
                          type="button"
                          onClick={() => handleClearKey(activeProvider)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Validation feedback strip */}
                  <AnimatePresence mode="wait">
                    {isValidating && (
                      <motion.div key="loading"
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 mt-2 text-xs text-white/50"
                      >
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-400" />
                        Validating key with {active.name}…
                      </motion.div>
                    )}
                    {isValid && (
                      <motion.div key="valid"
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 mt-2 text-xs text-emerald-400"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Key verified and working ✓
                      </motion.div>
                    )}
                    {isInvalid && (
                      <motion.div key="invalid"
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-start gap-2 mt-2 text-xs text-red-400"
                      >
                        <ShieldX className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <span><span className="font-semibold">Invalid key:</span> {vStatus.error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Test Key button */}
                  {currentKey && !isValidating && (
                    <button
                      type="button"
                      onClick={() => validate(activeProvider, currentKey, currentModel)}
                      className={`mt-3 flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-lg border transition-all duration-200
                        ${isValid
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15'
                          : 'border-brand-500/30 bg-brand-500/10 text-brand-300 hover:bg-brand-500/15'
                        }`}
                    >
                      {isValid
                        ? <><ShieldCheck className="w-3.5 h-3.5" /> Re-test Key</>
                        : <><ShieldCheck className="w-3.5 h-3.5" /> Test Key</>
                      }
                    </button>
                  )}
                </div>

                {/* Model selector */}
                <div>
                  <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
                    <Cpu className="w-3.5 h-3.5 text-brand-400" />
                    Model
                  </label>
                  <div className="relative">
                    <select
                      value={currentModel}
                      onChange={(e) => setModels(prev => ({ ...prev, [activeProvider]: e.target.value }))}
                      className="input-field appearance-none pr-10 cursor-pointer"
                    >
                      {active.models.map((m) => (
                        <option key={m} value={m} className="bg-dark-800">{m}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Key summary table */}
              <div className="bg-dark-700/60 rounded-xl p-4 border border-white/5">
                <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wider">All Providers</p>
                <div className="space-y-2">
                  {providerIds.map((pid) => {
                    const verified = isVerified(pid);
                    const hasText  = !!keys[pid]?.trim();
                    return (
                      <div key={pid} className="flex items-center justify-between text-sm">
                        <button
                          onClick={() => setActiveProvider(pid)}
                          className="text-white/60 hover:text-white/90 transition-colors text-left"
                        >
                          {AI_PROVIDERS[pid].name}
                        </button>
                        {verified ? (
                          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : hasText ? (
                          <span className="flex items-center gap-1.5 text-xs text-amber-400">
                            <AlertCircle className="w-3.5 h-3.5" /> Unverified
                          </span>
                        ) : (
                          <span className="text-xs text-white/25">Not set</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Privacy note */}
              <div className="bg-brand-500/5 border border-brand-500/15 rounded-xl p-3 text-xs text-white/45 leading-relaxed">
                🔒 Keys live only in your browser's <code className="text-white/60">localStorage</code> and are sent directly to the AI provider. We never see or store them.
              </div>
            </div>

            {/* ── Footer (sticky) ──────────────────────────── */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-white/10 bg-black/20 flex-shrink-0">
              <p className="text-xs text-white/30 hidden sm:block">
                Active provider: <span className="text-white/60 font-medium">{AI_PROVIDERS[activeProvider].name}</span>
              </p>
              <div className="flex items-center gap-2 ml-auto">
                <button onClick={onClose} className="btn-secondary px-4 py-2 text-sm">
                  Cancel
                </button>
                <button onClick={handleSave} className="btn-primary px-4 py-2 text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Save Settings
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

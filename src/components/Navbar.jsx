import { Key, Zap, FileText } from 'lucide-react';

export default function Navbar({ onOpenSettings, aiSettings }) {
  const hasKey = aiSettings?.keys?.[aiSettings?.provider]?.trim();
  const providerName = aiSettings?.provider
    ? aiSettings.provider.charAt(0).toUpperCase() + aiSettings.provider.slice(1)
    : 'Groq';

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      <div className="glass-card border-x-0 border-t-0 rounded-none border-b border-white/8 backdrop-blur-xl bg-dark-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <FileText  className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-white font-bold text-lg tracking-tight">ATS</span>
              <span className="text-gradient font-bold text-lg tracking-tight"> Resume Pro</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#analyzer" className="text-sm text-white/50 hover:text-white transition-colors">Analyzer</a>
            <a href="#how-it-works" className="text-sm text-white/50 hover:text-white transition-colors">How It Works</a>
            <a href="#features" className="text-sm text-white/50 hover:text-white transition-colors">Features</a>
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* API Key Status */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all duration-200 text-sm font-medium group
                hover:shadow-md hover:shadow-brand-500/10
                "
              style={{
                borderColor: hasKey ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.1)',
                backgroundColor: hasKey ? 'rgba(52,211,153,0.08)' : 'rgba(255,255,255,0.04)',
                color: hasKey ? 'rgb(52,211,153)' : 'rgba(255,255,255,0.5)',
              }}
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {hasKey ? `${providerName} Connected` : 'Add API Key'}
              </span>
              {hasKey && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
            </button>

            <a
              href="https://github.com/siddu-369/ATS-Resume-Pro"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center transition-all duration-200 hover:border-white/15"
            >
              <svg className="w-4 h-4 text-white/50 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

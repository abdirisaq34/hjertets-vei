export const Emblem = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 40C18 28 30 24 32 15C34 24 46 28 46 40Z" />
    <circle cx="32" cy="11" r="2" />
    <path d="M10 52V24L12 17L14 24V52M50 52V24L52 17L54 24V52M18 40V52M46 40V52M6 52H58M27 52V46A5 5 0 0 1 37 46V52M10 30H14M50 30H54" />
  </svg>
);

export const Rosette = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <rect x="6" y="6" width="12" height="12" />
    <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
    <circle cx="12" cy="12" r="2.4" />
  </svg>
);

export const Divider = ({ className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
    <span className="goldline flex-1" /><Rosette className="w-5 h-5 text-gold" /><span className="goldline flex-1" />
  </div>
);

export const MosqueSilhouette = ({ className = "w-full" }) => (
  <svg viewBox="0 0 300 120" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="msky" cx="70%" cy="10%" r="90%"><stop offset="0" stopColor="#C9A45C" stopOpacity=".35" /><stop offset="1" stopColor="#031C17" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="300" height="120" fill="url(#msky)" />
    <path d="M232 18a10 10 0 1 0 8 16a8 8 0 1 1-8-16Z" fill="#E8C77F" opacity=".85" />
    <path fill="#021410" stroke="#C9A45C" strokeOpacity=".35" d="M0 120V100H40V92H54V58L58 44L62 58V92H104C104 66 128 56 146 50L150 40L154 50C172 56 196 66 196 92H238V58L242 44L246 58V92H260V100H300V120Z" />
  </svg>
);

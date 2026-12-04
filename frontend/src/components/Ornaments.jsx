export const Emblem = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M32 54C20 45 8 36 8 23C8 15 14 9 21 9C26 9 30 12 32 16C34 12 38 9 43 9C50 9 56 15 56 23C56 36 44 45 32 54Z" />
    <path d="M32 46C24 40 16 33 16 24C16 19 19 16 23 16C27 16 30 19 32 23C34 19 37 16 41 16C45 16 48 19 48 24C48 33 40 40 32 46Z" strokeOpacity=".6" />
    <path d="M32 4V9M28 6H36" />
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

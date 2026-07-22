export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="Brunda Traders logo">
      <defs>
        <linearGradient id="bt-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE9B0" />
          <stop offset="60%" stopColor="#F7B94A" />
          <stop offset="100%" stopColor="#E77E2B" />
        </linearGradient>
        <linearGradient id="bt-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7CC26B" />
          <stop offset="100%" stopColor="#1E5B2A" />
        </linearGradient>
        <linearGradient id="bt-grain" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6D8" />
          <stop offset="100%" stopColor="#E8B23A" />
        </linearGradient>
        <linearGradient id="bt-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C247" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>

      {/* Outer coin */}
      <circle cx="36" cy="36" r="34" fill="url(#bt-ring)" />
      <circle cx="36" cy="36" r="31" fill="#FBF9F3" />

      {/* Sky */}
      <clipPath id="disc"><circle cx="36" cy="36" r="30" /></clipPath>
      <g clipPath="url(#disc)">
        <rect x="6" y="6" width="60" height="60" fill="url(#bt-sky)" />
        {/* Sun */}
        <circle cx="52" cy="22" r="7" fill="#FFF3C6" opacity="0.95" />
        <circle cx="52" cy="22" r="4" fill="#FFDF7A" />
        {/* Distant hills */}
        <path d="M6 40 Q18 30 30 38 T54 36 T66 40 L66 46 L6 46 Z" fill="#2F7A46" opacity="0.6" />
        {/* Paddy field */}
        <path d="M6 44 Q22 38 36 44 T66 44 L66 66 L6 66 Z" fill="url(#bt-field)" />
        {/* Paddy stalks */}
        {[10, 18, 26, 34, 42, 50, 58].map((x, i) => (
          <g key={i} transform={`translate(${x} ${52 + (i % 2) * 2})`}>
            <path d="M0 12 Q-1 6 0 0" stroke="#2E7D32" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            <ellipse cx="-2" cy="1" rx="1.1" ry="2.4" fill="#F4C247" transform="rotate(-30 -2 1)" />
            <ellipse cx="2" cy="2.5" rx="1.1" ry="2.4" fill="#F4C247" transform="rotate(30 2 2.5)" />
            <ellipse cx="-1.8" cy="4.5" rx="1" ry="2.2" fill="#F4C247" transform="rotate(-25 -1.8 4.5)" />
            <ellipse cx="1.8" cy="6" rx="1" ry="2.2" fill="#F4C247" transform="rotate(25 1.8 6)" />
          </g>
        ))}
        {/* Foreground large rice grains */}
        <g>
          <ellipse cx="20" cy="60" rx="5" ry="2.4" fill="url(#bt-grain)" transform="rotate(-14 20 60)" stroke="#B8860B" strokeWidth="0.6" />
          <ellipse cx="34" cy="63" rx="5.4" ry="2.6" fill="url(#bt-grain)" transform="rotate(6 34 63)" stroke="#B8860B" strokeWidth="0.6" />
          <ellipse cx="49" cy="60" rx="5" ry="2.4" fill="url(#bt-grain)" transform="rotate(-8 49 60)" stroke="#B8860B" strokeWidth="0.6" />
        </g>
      </g>

      {/* Ring outline */}
      <circle cx="36" cy="36" r="30" fill="none" stroke="url(#bt-ring)" strokeWidth="1.4" />
      <circle cx="36" cy="36" r="33" fill="none" stroke="#2E7D32" strokeWidth="0.6" opacity="0.5" />

      {/* Monogram badge */}
      <g transform="translate(36 34)">
        <circle r="8" fill="#1E5B2A" stroke="url(#bt-ring)" strokeWidth="1.2" />
        <text x="0" y="3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#F4C247" fontFamily="Georgia, serif">B</text>
      </g>
    </svg>
  );
}

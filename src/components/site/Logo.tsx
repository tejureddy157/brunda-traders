export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="Brunda Traders logo">
      <defs>
        <linearGradient id="bt-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(var(--accent, var(--primary)))" />
        </linearGradient>
        <linearGradient id="bt-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C247" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
        <radialGradient id="bt-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F4C247" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F4C247" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Outer hex ring */}
      <circle cx="32" cy="32" r="30" fill="url(#bt-glow)" />
      <path d="M32 3 L57 17 L57 47 L32 61 L7 47 L7 17 Z" fill="url(#bt-grad)" />
      <path d="M32 8 L52.5 20 L52.5 44 L32 56 L11.5 44 L11.5 20 Z" fill="none" stroke="url(#bt-gold)" strokeWidth="1.2" />
      {/* Rice grain */}
      <g transform="translate(32 32)">
        <ellipse cx="0" cy="-9" rx="3.2" ry="7" fill="url(#bt-gold)" transform="rotate(0)" />
        <ellipse cx="7.8" cy="4.5" rx="3.2" ry="7" fill="url(#bt-gold)" transform="rotate(120 7.8 4.5)" />
        <ellipse cx="-7.8" cy="4.5" rx="3.2" ry="7" fill="url(#bt-gold)" transform="rotate(-120 -7.8 4.5)" />
        <circle cx="0" cy="0" r="3" fill="#FBF9F3" />
        <text x="0" y="2.6" textAnchor="middle" fontSize="5.2" fontWeight="900" fill="hsl(var(--primary))" fontFamily="serif">B</text>
      </g>
    </svg>
  );
}

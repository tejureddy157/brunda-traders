export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  const grains = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 72 72" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="Brunda Traders logo">
      <defs>
        <linearGradient id="bl-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6D77A" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
        <radialGradient id="bl-bg" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#17794A" />
          <stop offset="100%" stopColor="#0B3F26" />
        </radialGradient>
      </defs>
      <path d="M36 3 L64 19 L64 53 L36 69 L8 53 L8 19 Z" fill="url(#bl-bg)" stroke="url(#bl-gold)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M36 9 L59 22 L59 50 L36 63 L13 50 L13 22 Z" fill="none" stroke="#F6D77A" strokeOpacity="0.35" strokeWidth="0.8" />
      {[-22, 0, 22].map((rot) => (
        <g key={rot} transform={`rotate(${rot} 36 56)`}>
          <path d="M36 56 L36 18" stroke="url(#bl-gold)" strokeWidth="1.4" strokeLinecap="round" />
          {grains.map((i) => (
            <g key={i}>
              <ellipse cx="33.2" cy={22 + i * 6} rx="1.6" ry="3.2" fill="url(#bl-gold)" transform={`rotate(-28 33.2 ${22 + i * 6})`} />
              <ellipse cx="38.8" cy={24 + i * 6} rx="1.6" ry="3.2" fill="url(#bl-gold)" transform={`rotate(28 38.8 ${24 + i * 6})`} />
            </g>
          ))}
          <ellipse cx="36" cy="16" rx="1.7" ry="3.4" fill="#FFF1C2" />
        </g>
      ))}
      <path d="M26 55 Q36 61 46 55" stroke="#F6D77A" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Brunda Traders rice and paddy emblem">
      <circle cx="36" cy="36" r="33" fill="var(--primary)" stroke="var(--gold)" strokeWidth="2" />
      <circle cx="36" cy="36" r="28.5" fill="none" stroke="var(--gold)" strokeOpacity="0.45" />
      <path d="M14 48Q36 34 58 48M17 54Q36 42 55 54M22 59Q36 50 50 59" stroke="var(--gold)" strokeWidth="1.5" fill="none" />
      <path d="M36 48V17M36 43Q26 36 23 25M36 43Q46 36 49 25" stroke="var(--gold)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => <g key={i} fill="var(--gold)">
        <ellipse cx="32.5" cy={21 + i * 5.5} rx="2.1" ry="3.5" transform={`rotate(-35 32.5 ${21 + i * 5.5})`} />
        <ellipse cx="39.5" cy={23 + i * 5.5} rx="2.1" ry="3.5" transform={`rotate(35 39.5 ${23 + i * 5.5})`} />
      </g>)}
      <ellipse cx="36" cy="15" rx="2" ry="3.6" fill="var(--cream)" />
      <ellipse cx="22" cy="25" rx="2.2" ry="4.5" transform="rotate(-35 22 25)" fill="var(--gold)" />
      <ellipse cx="50" cy="25" rx="2.2" ry="4.5" transform="rotate(35 50 25)" fill="var(--gold)" />
    </svg>
  );
}

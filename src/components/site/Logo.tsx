export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Brunda Traders golden rice crest">
      <path d="M36 3 63 14v25c0 14-12 24-27 30C21 63 9 53 9 39V14Z" fill="var(--primary)" stroke="var(--gold)" strokeWidth="2" />
      <path d="M36 9 57 18v21c0 10-9 19-21 25-12-6-21-15-21-25V18Z" fill="none" stroke="var(--gold)" strokeOpacity="0.4" />
      <path d="M36 47V19M36 46Q23 38 23 25M36 46Q49 38 49 25" stroke="var(--gold)" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((i) => <g key={i} fill="var(--gold)">
        <ellipse cx="32" cy={25 + i * 7} rx="2.3" ry="4" transform={`rotate(-35 32 ${25 + i * 7})`} />
        <ellipse cx="40" cy={25 + i * 7} rx="2.3" ry="4" transform={`rotate(35 40 ${25 + i * 7})`} />
      </g>)}
      <ellipse cx="36" cy="17" rx="2.4" ry="4.3" fill="var(--cream)" />
      <path d="M19 47q17-8 34 0M23 53q13-7 26 0M29 58q7-4 14 0" stroke="var(--gold)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

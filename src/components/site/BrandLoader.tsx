import { useEffect, useState } from "react";
import { Logo } from "./Logo";

/**
 * Brand loader: a rice stalk grows, a golden grain appears, the wordmark settles,
 * then the veil lifts. Shown once per session on first paint.
 */
export function BrandLoader() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = sessionStorage.getItem("bt-loader");
    if (seen) {
      setGone(true);
      return;
    }
    sessionStorage.setItem("bt-loader", "1");
    const a = window.setTimeout(() => setLeaving(true), 1750);
    const b = window.setTimeout(() => setGone(true), 2500);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-gradient-forest ${leaving ? "loader-veil" : ""}`}
    >
      <div className="absolute inset-0 opacity-25 grid-bg" />
      <svg viewBox="0 0 120 120" className="relative h-32 w-32">
        <path
          d="M60 112 C60 80 56 58 44 34"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="120"
          style={{ animation: "stalk-grow 1s var(--ease-luxe) forwards" }}
        />
        {[
          [50, 74, -34],
          [64, 62, 30],
          [48, 52, -30],
          [58, 42, 26],
        ].map(([x, y, r], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="4.6"
            ry="10"
            fill="var(--gold)"
            opacity="0.9"
            transform={`rotate(${r} ${x} ${y})`}
            style={{
              transformOrigin: `${x}px ${y}px`,
              animation: `grain-pop 0.5s var(--ease-luxe) ${0.55 + i * 0.14}s both`,
            }}
          />
        ))}
      </svg>
      <div
        className="relative mt-4 flex flex-col items-center gap-3"
        style={{ animation: "fade-in-up 0.8s var(--ease-luxe) 1.1s both" }}
      >
        <Logo className="h-12 w-12" />
        <div className="font-serif text-xl text-[color:var(--gold)]">M/s Brunda Traders</div>
        <div className="text-[10px] tracking-luxe text-background/70">Premium YPR Rice</div>
      </div>
    </div>
  );
}

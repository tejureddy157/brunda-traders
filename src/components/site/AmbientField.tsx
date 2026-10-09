import { useEffect, useState } from "react";

/**
 * Ambient cinematic background: light rays,
 * slow clouds and a soft paddy gradient. Fixed, non-interactive, GPU-only.
 */
export function AmbientField() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Paddy horizon wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 118%, color-mix(in oklab, var(--primary) 22%, transparent) 0%, transparent 60%), radial-gradient(70% 50% at 88% -8%, color-mix(in oklab, var(--gold) 20%, transparent) 0%, transparent 65%)",
        }}
      />
      {/* Light rays */}
      <div
        className="absolute -top-1/3 left-1/2 h-[140vh] w-[120vw] -translate-x-1/2 animate-rays"
        style={{
          background:
            "repeating-linear-gradient(102deg, color-mix(in oklab, var(--gold) 16%, transparent) 0 2px, transparent 2px 84px)",
          maskImage: "radial-gradient(60% 55% at 70% 8%, #000, transparent 72%)",
          WebkitMaskImage: "radial-gradient(60% 55% at 70% 8%, #000, transparent 72%)",
        }}
      />
      {/* Drifting clouds */}
      {on &&
        [0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute animate-cloud rounded-full"
            style={{
              top: `${6 + i * 11}%`,
              width: `${240 + i * 120}px`,
              height: `${70 + i * 24}px`,
              background: "color-mix(in oklab, white 62%, transparent)",
              filter: "blur(26px)",
              opacity: 0.5,
              animationDuration: `${90 + i * 45}s`,
              animationDelay: `${i * -30}s`,
            }}
          />
        ))}
    </div>
  );
}

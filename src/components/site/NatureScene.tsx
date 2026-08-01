import { useEffect, useState } from "react";

/**
 * Fixed, scroll-driven nature backdrop.
 * Stages: Morning Farm -> Harvest -> Processing -> Warehouse -> Family Dining
 * Pure CSS/SVG layers, GPU friendly, no external deps.
 */

const STAGES = [
  { key: "morning", sky: "linear-gradient(180deg, oklch(0.92 0.06 230) 0%, oklch(0.95 0.05 200) 45%, oklch(0.93 0.09 120) 100%)" },
  { key: "harvest", sky: "linear-gradient(180deg, oklch(0.90 0.09 85) 0%, oklch(0.93 0.11 90) 45%, oklch(0.86 0.14 95) 100%)" },
  { key: "processing", sky: "linear-gradient(180deg, oklch(0.88 0.04 240) 0%, oklch(0.92 0.03 210) 50%, oklch(0.90 0.05 140) 100%)" },
  { key: "warehouse", sky: "linear-gradient(180deg, oklch(0.86 0.03 90) 0%, oklch(0.91 0.04 95) 50%, oklch(0.88 0.06 110) 100%)" },
  { key: "dining", sky: "linear-gradient(180deg, oklch(0.90 0.07 60) 0%, oklch(0.94 0.06 75) 50%, oklch(0.92 0.05 100) 100%)" },
] as const;

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return p;
}

function Particles({ count, className, size }: { count: number; className: string; size: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 37) % 100;
        const delay = (i % 9) * 1.7;
        const dur = 13 + ((i * 5) % 12);
        return (
          <span
            key={i}
            className={className}
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDelay: `-${delay}s`,
              animationDuration: `${dur}s`,
              top: `${(i * 13) % 90}%`,
            }}
          />
        );
      })}
    </>
  );
}

function Butterfly({ style }: { style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 30" className="nature-butterfly" style={style} aria-hidden>
      <g className="nature-butterfly-wings">
        <path d="M20 15C14 4 4 2 3 9c-1 7 9 10 17 6z" fill="oklch(0.72 0.18 55)" opacity="0.85" />
        <path d="M20 15C26 4 36 2 37 9c1 7-9 10-17 6z" fill="oklch(0.82 0.15 82)" opacity="0.85" />
      </g>
      <ellipse cx="20" cy="16" rx="1.6" ry="6" fill="oklch(0.3 0.05 60)" />
    </svg>
  );
}

function Bird({ style }: { style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 20" className="nature-bird" style={style} aria-hidden>
      <path d="M2 12c6 0 10-8 18-8s12 8 18 8" fill="none" stroke="oklch(0.35 0.03 240)" strokeWidth="2" strokeLinecap="round" className="nature-bird-wing" />
    </svg>
  );
}

function Leaf({ style }: { style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 30 30" className="nature-leaf" style={style} aria-hidden>
      <path d="M15 2C6 8 2 18 6 27c9 2 18-6 21-14-5-6-9-9-12-11z" fill="oklch(0.55 0.16 145)" opacity="0.75" />
      <path d="M6 27C10 19 16 11 25 6" stroke="oklch(0.35 0.10 148)" strokeWidth="1" fill="none" opacity="0.6" />
    </svg>
  );
}

export function NatureScene() {
  const p = useScrollProgress();
  const stageF = p * (STAGES.length - 1);
  const idx = Math.min(STAGES.length - 2, Math.floor(stageF));
  const blend = stageF - idx;

  return (
    <div className="nature-scene" aria-hidden>
      {/* Sky stages, cross-faded */}
      {STAGES.map((s, i) => {
        const o = i === idx ? 1 - blend : i === idx + 1 ? blend : 0;
        return <div key={s.key} className="nature-sky" style={{ backgroundImage: s.sky, opacity: o }} />;
      })}

      {/* Warm morning sunlight from the top */}
      <div className="nature-sun" style={{ transform: `translate3d(0, ${p * -80}px, 0) scale(${1 + p * 0.25})` }} />
      <div className="nature-sunbeam" style={{ opacity: 0.5 - p * 0.25 }} />

      {/* Soft clouds — parallax drift */}
      <div className="nature-clouds nature-clouds-far" style={{ transform: `translate3d(0, ${p * 60}px, 0)` }} />
      <div className="nature-clouds nature-clouds-near" style={{ transform: `translate3d(0, ${p * 120}px, 0)`, opacity: 0.8 - p * 0.3 }} />

      {/* Birds */}
      <Bird style={{ top: "14%", animationDelay: "-2s" }} />
      <Bird style={{ top: "22%", animationDelay: "-11s", transform: "scale(0.7)" }} />
      <Bird style={{ top: "9%", animationDelay: "-19s", transform: "scale(0.5)" }} />

      {/* Butterflies */}
      <Butterfly style={{ top: "58%", animationDelay: "-3s" }} />
      <Butterfly style={{ top: "72%", animationDelay: "-14s", transform: "scale(0.7)" }} />

      {/* Tiny rice particles + floating leaves */}
      <Particles count={26} className="nature-rice" size={4} />
      {Array.from({ length: 9 }).map((_, i) => (
        <Leaf
          key={i}
          style={{
            left: `${(i * 11 + 4) % 96}%`,
            animationDelay: `-${i * 2.6}s`,
            animationDuration: `${16 + (i % 5) * 3}s`,
            width: 18 + (i % 3) * 8,
          }}
        />
      ))}

      {/* Paddy / golden field horizon — colour shifts with stage */}
      <div
        className="nature-field"
        style={{
          filter: `hue-rotate(${blend * (idx === 0 ? -60 : 0)}deg) saturate(${1 + p * 0.2})`,
          transform: `translate3d(0, ${p * 90}px, 0)`,
        }}
      >
        <div className="nature-grass" />
        <div className="nature-grass nature-grass-2" />
      </div>

      {/* Soft fog + warm light wash */}
      <div className="nature-fog" style={{ opacity: 0.35 + Math.sin(p * Math.PI) * 0.25 }} />
      <div className="nature-warmth" style={{ opacity: 0.18 + p * 0.22 }} />
    </div>
  );
}

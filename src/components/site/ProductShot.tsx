import { useRef, useState } from "react";

/**
 * Premium static product presentation.
 * - Natural, realistic pack photo on a soft rice-toned stage (no rotation).
 * - Gentle parallax tilt + lift on hover, subtle idle float.
 * - Uniform framing so every product card looks the same size.
 */
export function ProductShot({
  src,
  alt,
  className = "relative h-full w-full",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t, setT] = useState({ x: 0, y: 0, active: false });

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setT({ x: px * 10, y: py * -6, active: true });
  };

  return (
    <div
      ref={ref}
      className={`select-none overflow-hidden ${className}`}
      onPointerMove={onMove}
      onPointerLeave={() => setT({ x: 0, y: 0, active: false })}
      style={{ perspective: "1400px" }}
    >
      {/* rice-toned stage */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 34%, color-mix(in oklab, var(--gold) 14%, transparent), transparent 72%), radial-gradient(90% 70% at 50% 108%, color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%)",
        }}
      />
      <div aria-hidden className="absolute inset-0 rice-pattern opacity-[0.35] pointer-events-none" />

      <div className="relative z-10 h-full w-full flex items-end justify-center pb-[9%] animate-float">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          draggable={false}
          className="h-[84%] w-auto max-w-[78%] object-contain"
          style={{
            transform: `translateY(${t.active ? -8 : 0}px) rotateY(${t.x}deg) rotateX(${t.y}deg) scale(${t.active ? 1.04 : 1})`,
            transition: "transform 500ms cubic-bezier(0.22,1,0.36,1)",
            filter:
              "drop-shadow(0 26px 26px color-mix(in oklab, var(--primary) 26%, transparent)) drop-shadow(0 6px 10px rgba(0,0,0,0.18))",
          }}
        />
      </div>

        {/* contact shadow */}
        <div
          aria-hidden
          className="absolute bottom-[7%] left-1/2 h-3.5 w-[46%] -translate-x-1/2 rounded-[999px] blur-[10px] pointer-events-none transition-all duration-500"
          style={{
            background: "color-mix(in oklab, var(--primary) 40%, transparent)",
            opacity: t.active ? 0.4 : 0.55,
            transform: `translateX(-50%) scaleX(${t.active ? 0.9 : 1})`,
          }}
        />
      </div>
    </div>
  );
}

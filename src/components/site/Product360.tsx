import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";

/**
 * Pseudo-3D product bag viewer.
 * - Sits on a blank (transparent) stage with a soft contact shadow.
 * - Auto-orbits slowly; drag horizontally to spin a full 360°.
 */
export function Product360({
  src,
  alt,
  className = "relative h-full w-full",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [angle, setAngle] = useState(-16);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; a: number } | null>(null);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = t - last;
      last = t;
      setAngle((a) => a + dt * 0.016);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [paused]);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, a: angle };
    setPaused(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.6);
  };
  const onUp = () => {
    drag.current = null;
    setPaused(false);
  };

  const norm = ((angle % 360) + 360) % 360;
  const facingBack = norm > 90 && norm < 270;
  const lift = Math.abs(Math.sin((norm * Math.PI) / 180)) * 10;

  return (
    <div
      className={`select-none ${className}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={onUp}
      style={{ perspective: "1200px", touchAction: "pan-y", cursor: "grab" }}
    >
      {/* stage glow */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(58% 48% at 50% 42%, color-mix(in oklab, var(--gold) 16%, transparent), transparent 70%)",
        }}
      />

      <div
        className="relative h-full w-full flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="relative h-[86%] w-[76%]"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateY(${-lift}px) rotateX(4deg) rotateY(${angle}deg)`,
            transition: drag.current ? "none" : "transform 0.12s linear",
          }}
        >
          {/* front */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_28px_38px_color-mix(in_oklab,var(--primary)_38%,transparent)]"
            style={{ transform: "translateZ(26px)", backfaceVisibility: "hidden" }}
          />
          {/* back (mirrored + darkened) */}
          <img
            src={src}
            alt=""
            aria-hidden
            loading="lazy"
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain brightness-[0.62] saturate-[0.8]"
            style={{
              transform: "rotateY(180deg) translateZ(26px) scaleX(-1)",
              backfaceVisibility: "hidden",
            }}
          />
          {/* spine / thickness */}
          <div
            aria-hidden
            className="absolute top-[6%] bottom-[6%] left-1/2 w-[52px] -translate-x-1/2 rounded-sm"
            style={{
              transform: "rotateY(90deg)",
              background: "linear-gradient(90deg, oklch(0.28 0.05 158), oklch(0.46 0.07 158), oklch(0.24 0.04 158))",
            }}
          />
          <div
            aria-hidden
            className="absolute top-[6%] bottom-[6%] left-1/2 w-[52px] -translate-x-1/2 rounded-sm"
            style={{
              transform: "rotateY(-90deg)",
              background: "linear-gradient(90deg, oklch(0.24 0.04 158), oklch(0.46 0.07 158), oklch(0.28 0.05 158))",
            }}
          />
          {/* sheen sweep */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{
              transform: "translateZ(27px)",
              background: `linear-gradient(${100 + norm * 0.4}deg, transparent 38%, color-mix(in oklab, white ${facingBack ? 8 : 16}%, transparent) 50%, transparent 62%)`,
            }}
          />
        </div>
      </div>

      {/* contact shadow */}
      <div
        aria-hidden
        className="absolute left-1/2 bottom-[6%] h-4 w-[52%] -translate-x-1/2 rounded-[999px] blur-md pointer-events-none"
        style={{ background: "color-mix(in oklab, var(--primary) 34%, transparent)", opacity: 0.55 }}
      />

      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-primary backdrop-blur">
        <RotateCw className="h-3 w-3" /> Drag 360°
      </span>
    </div>
  );
}

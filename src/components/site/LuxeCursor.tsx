import { useEffect, useRef } from "react";

/**
 * Luxury cursor: golden glowing ring + core dot + rice-grain trail.
 * Purely presentational, desktop-only (disabled for touch / reduced motion).
 */
export function LuxeCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;

    document.documentElement.classList.add("luxe-cursor-on");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    const pts = trail.current.map(() => ({ x: mx, y: my }));
    let raf = 0;

    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const el = e.target as HTMLElement | null;
      const hot = !!el?.closest("a,button,[role='button'],input,select,textarea,label,summary");
      ring.current?.setAttribute("data-active", hot ? "true" : "false");
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

      let px = mx;
      let py = my;
      pts.forEach((p, i) => {
        p.x += (px - p.x) * 0.3;
        p.y += (py - p.y) * 0.3;
        px = p.x;
        py = p.y;
        const el = trail.current[i];
        if (el) {
          const s = 1 - i * 0.13;
          el.style.opacity = String(Math.max(0, 0.55 - i * 0.09));
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${25 + i * 14}deg) scale(${s})`;
        }
      });
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("luxe-cursor-on");
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) trail.current[i] = el;
          }}
          className="luxe-trail hidden md:block"
        />
      ))}
      <div ref={ring} className="luxe-ring hidden md:block" data-active="false" />
      <div ref={dot} className="luxe-dot hidden md:block" />
    </div>
  );
}

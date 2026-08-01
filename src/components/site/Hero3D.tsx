import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Building2 } from "lucide-react";
import { fallbackProducts, productImages } from "@/lib/products";

const WA = "https://wa.me/919071108591?text=Hello%20Brunda%20Traders%2C%20I%20would%20like%20to%20order%20premium%20rice.";

const orbit = [
  { slug: "brunda-gold-26kg", cls: "left-[3%] top-[14%] w-28 md:w-44", d: "0s", depth: 42 },
  { slug: "life-line-26kg", cls: "right-[4%] top-[10%] w-24 md:w-40", d: "-2.5s", depth: 30 },
  { slug: "brunda-bullet-25kg", cls: "left-[7%] bottom-[10%] w-24 md:w-36", d: "-5s", depth: 55 },
  { slug: "bullet-brand-26kg", cls: "right-[6%] bottom-[12%] w-28 md:w-44", d: "-7.5s", depth: 38 },
];

export function Hero3D() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0 });
  const [sy, setSy] = useState(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setT({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
    };
    const onScroll = () => setSy(window.scrollY);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const centre = fallbackProducts[0];

  return (
    <section ref={ref} className="relative min-h-[100svh] flex items-center overflow-hidden scene-3d">
      {/* dolly-in camera rig driven by scroll */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `perspective(1400px) translate3d(0,${sy * -0.12}px,${Math.min(sy * 0.35, 180)}px) rotateX(${t.y * -3}deg) rotateY(${t.x * 4}deg)`, transformStyle: "preserve-3d" }}
      >
        {orbit.map((o) => (
          <img
            key={o.slug}
            src={productImages[o.slug]}
            alt=""
            className={`absolute ${o.cls} rounded-3xl object-contain animate-float-3d drop-shadow-[0_28px_44px_rgba(20,60,30,0.45)]`}
            style={{ animationDelay: o.d, transform: `translateZ(${o.depth}px)` }}
            loading="lazy"
          />
        ))}
      </div>

      <div className="relative container-page py-24 md:py-28 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 mb-7 px-5 py-2 rounded-full glass-card text-primary text-sm font-semibold glow-ring">
            <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
            Established 2000 · Ballari, Karnataka
          </div>
          <h1 className="font-serif text-[2.6rem] sm:text-6xl lg:text-7xl font-bold leading-[1.02] text-foreground drop-shadow-[0_2px_12px_rgba(255,255,255,0.6)]">
            Premium Rice.
            <br />
            <span className="italic text-primary">Pure Quality.</span>
            <br />
            <span className="text-gradient-harvest">Trusted for Generations.</span>
          </h1>
          <p className="mt-7 text-lg md:text-xl text-foreground/75 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Bringing the finest quality rice from our farms to your family for more than 20 years.
          </p>
          <div className="mt-10 flex flex-wrap justify-center lg:justify-start gap-3">
            <a href="#products" className="group inline-flex items-center gap-2 bg-gradient-gold text-gold-foreground font-bold px-7 py-4 rounded-full shadow-gold hover:scale-105 transition-smooth">
              Explore Products <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-smooth" />
            </a>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-7 py-4 rounded-full shadow-soft hover:bg-primary-glow transition-smooth">
              <MessageCircle className="h-4 w-4" /> Order on WhatsApp
            </a>
            <Link to="/contact" className="inline-flex items-center gap-2 glass-card text-primary font-bold px-7 py-4 rounded-full hover:scale-105 transition-smooth">
              <Building2 className="h-4 w-4" /> Wholesale Enquiry
            </Link>
          </div>
        </div>

        {/* Hero rice bag — centre stage */}
        <div className="relative flex items-center justify-center" style={{ perspective: "1200px" }}>
          <div className="absolute w-[78%] aspect-square rounded-full bg-gold/30 blur-3xl animate-float" />
          <img
            src={productImages[centre.slug]}
            alt={`${centre.name} premium rice bag`}
            className="relative w-[72%] max-w-md rounded-[2rem] object-contain animate-float-hero drop-shadow-[0_50px_70px_rgba(20,60,30,0.5)]"
            style={{ transform: `rotateY(${t.x * 14}deg) rotateX(${t.y * -10}deg)` }}
          />
          <div className="absolute -bottom-2 w-[55%] h-6 rounded-[50%] bg-primary/25 blur-xl" />
        </div>
      </div>
    </section>
  );
}

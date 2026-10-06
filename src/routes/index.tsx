import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Star, ShoppingCart, Truck, Award, Leaf,
  CheckCircle2, TrendingUp, Users, Package, MapPin, Phone, Mail,
  Wheat, ChefHat, Building2, Play, ChevronDown, MessageCircle, Clock,
} from "lucide-react";
import hero from "@/assets/hero-paddy-hd.webp";
import stepFarmer from "@/assets/step-farmer.webp";
import stepProcurement from "@/assets/step-procurement.webp";
import stepCleaning from "@/assets/process-cleaning.webp";
import stepDrying from "@/assets/process-drying.webp";
import stepMilling from "@/assets/step-milling.webp";
import stepPolishing from "@/assets/step-polishing.webp";
import stepQuality from "@/assets/process-quality.webp";
import stepPackaging from "@/assets/step-packaging.webp";
import stepDelivery from "@/assets/step-delivery.webp";
import storyVideo from "@/assets/brunda-story.mp4.asset.json";
import storyPhoto from "@/assets/step-packaging.webp";
import { type YprProduct } from "@/lib/products";
import { useCatalog, imageFor } from "@/lib/catalog";
import { variantsFor, perKg } from "@/lib/variants";
import { inr, useCart } from "@/lib/cart";
import { ProductShot } from "@/components/site/ProductShot";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import heroMobile from "@/assets/hero-paddy-mobile.webp";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "M/s Brunda Traders — Premium Rice from Karnataka Farmers" },
      { name: "description", content: "Bullet Brand, Brunda Bullet, Life Line, Brunda Gold — premium Sona Masoori and Kolam Jeera rice. Farm to family, FSSAI certified, trusted by 50,000+ families across Karnataka." },
      { property: "og:title", content: "M/s Brunda Traders — Premium Rice from Karnataka Farmers" },
      { property: "og:description", content: "Farm-fresh Sona Masoori and Kolam Jeera rice. Wholesale and retail across Karnataka." },
    ],
  }),
  component: Home,
});

/* ================= HERO ================= */

const heroStats = [
  { icon: "🌾", n: 20, suffix: "+", l: "Years Experience" },
  { icon: "👨‍🌾", n: 1000, suffix: "+", l: "Trusted Farmers" },
  { icon: "😊", n: 50000, suffix: "+", l: "Happy Customers" },
  { icon: "🏭", n: 5000, suffix: "+", l: "Tons Processed/Year" },
  { icon: "🚚", n: 12, suffix: "+", l: "Districts Supplied" },
  { icon: "⭐", n: 4.8, suffix: "★", l: "Quality Rating" },
];

function useCountUp(target: number, duration = 1600) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function StatCounter({ n, suffix, icon, l }: { n: number; suffix: string; icon: string; l: string }) {
  const v = useCountUp(n);
  const display = n < 10 ? v.toFixed(1) : Math.floor(v).toLocaleString("en-IN");
  return (
    <div className="text-center">
      <div className="text-3xl mb-1">{icon}</div>
      <div className="font-serif text-2xl md:text-3xl font-bold text-gold">
        {display}<span>{suffix}</span>
      </div>
      <div className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-background/70">{l}</div>
    </div>
  );
}

function Hero() {
  return (
    <section className="home-hero relative flex items-center overflow-hidden">
      <picture><source media="(max-width: 767px)" srcSet={heroMobile} /><img src={hero} alt="Rice paddy field at sunset in Karnataka" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1088} fetchPriority="high" decoding="async" /></picture>
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.20_0.05_158)]/55 via-[oklch(0.20_0.05_158)]/35 to-[oklch(0.20_0.05_158)]/85" />
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="relative container-page py-10 md:py-16 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 mb-8 px-5 py-2 rounded-full glass-dark text-gold text-sm font-medium tracking-[0.14em] uppercase animate-fade-in-up">
          <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
          Established 2000 · Ballari, Karnataka
        </div>
        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-background leading-[1.02] animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          From Our <span className="italic text-gold underline decoration-gold/40 underline-offset-8">Farmers</span>
          <br />to Your Family
        </h1>

        <p className="mt-8 text-lg md:text-xl text-background/85 max-w-2xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.25s" }}>
          Premium rice brands — naturally grown, stone-milled, and packed with care.
          Trusted by <span className="text-gold font-semibold">50,000+ families</span> and{" "}
          <span className="text-gold font-semibold">500+ businesses</span> across Karnataka.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
          <a href="#products" className="btn-luxe group inline-flex items-center gap-2 bg-gradient-gold text-gold-foreground font-bold px-8 py-4 rounded-full shadow-gold">
            Shop Premium Rice <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-smooth" />
          </a>
          <a href="#story" className="btn-luxe inline-flex items-center gap-2 glass-dark text-background font-semibold px-8 py-4 rounded-full">
            <Play className="h-4 w-4" /> Watch Our Story
          </a>
        </div>

        <div className="mt-10 grid grid-cols-3 md:grid-cols-6 gap-4">
          {heroStats.map((s) => <StatCounter key={s.l} {...s} />)}
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 text-background/60 animate-fade-in-up">
          <span className="text-[11px] font-semibold tracking-[0.3em] uppercase">Scroll to explore</span>
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </div>
      </div>
    </section>
  );
}

/* ================= PRODUCTS ================= */

function FeaturedCard({ p }: { p: YprProduct }) {
  const { add } = useCart();
  const { variants } = useCatalog();
  const options = variantsFor(variants, p);
  const [kg, setKg] = useState<number>(26);
  const variant = options.find((o) => o.weight_kg === kg) ?? options[options.length - 1];
  return (
    <article className="group relative flex h-full flex-col rounded-[2rem] bg-card/90 backdrop-blur-sm border border-border/60 shadow-soft transition-smooth hover:-translate-y-2 hover:shadow-elegant">
      <div className="relative aspect-square overflow-hidden rounded-t-[2rem]">
        <ProductShot src={imageFor(p)} alt={p.name} className="absolute inset-0" />
      </div>

      <div className="px-7 pb-7 pt-1 flex flex-col flex-1">

        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-primary/80 line-clamp-1">{p.badge}</p>
        <h3 className="mt-3 font-serif text-[1.6rem] leading-tight font-bold line-clamp-2 min-h-[4rem]">{p.name}</h3>
        <p className="mt-2 text-[15px] text-muted-foreground leading-relaxed line-clamp-2 min-h-[3rem]">{p.tagline}</p>

        <div className="mt-5 flex gap-1.5">
          {options.map((o) => (
            <button
              key={o.weight_kg}
              onClick={() => setKg(o.weight_kg)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-smooth ${variant.weight_kg === o.weight_kg ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
            >
              {o.weight_kg} kg
            </button>
          ))}
        </div>

        <div className="mt-auto pt-5 border-t border-border/70 flex items-end justify-between gap-3">

          <div>
            <div className="text-sm text-muted-foreground">{variant.weight_kg} kg</div>
            <div className="font-serif text-xl font-bold text-primary">{inr(variant.price_inr)}</div>
            <div className="text-[11px] text-muted-foreground">≈ ₹{perKg(variant)}/kg</div>
          </div>
          <button
            onClick={() => {
              add({ slug: `${p.slug}-${variant.weight_kg}kg`, name: `${p.name} (${variant.weight_kg} kg)`, weight_kg: variant.weight_kg, price_inr: variant.price_inr, image: imageFor(p) });
              toast.success(`${p.name} ${variant.weight_kg}kg added to cart`);
            }}
            className="btn-luxe inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
          >
            <ShoppingCart className="h-4 w-4" /> Add
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductsSection() {
  const { products: catalogProducts } = useCatalog();

  return (

    <section id="products" className="container-page py-24 md:py-32">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Our Collection</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Premium Rice Brands</h2>
        <p className="mt-5 text-lg text-muted-foreground">
          Carefully sourced and processed by <b>Padmavathi Rice Industries, Ballari</b>. Each brand represents a commitment to purity, taste, and nutrition.
        </p>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {catalogProducts.map((p) => <FeaturedCard key={p.slug} p={p} />)}
      </div>


      <div className="mt-12 text-center">
        <Link to="/products" className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
          View Full Collection <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-6 text-xs text-muted-foreground">
          Processed & Packed by Padmavathi Rice Industries, Ballari. Marketed by M/s. Brunda Traders, YPR &amp; Sons.
        </p>
      </div>
    </section>
  );
}

/* ================= FARM TO TABLE ================= */

const steps = [
  { img: stepFarmer, icon: "👨‍🌾", title: "Farmer Selection", sub: "Trusted Partnerships", text: "We partner with 1,000+ verified paddy farmers across Karnataka — ensuring fair prices and premium paddy varieties.", stat: "1,000+ Farmers" },
  { img: stepProcurement, icon: "🌾", title: "Paddy Procurement", sub: "Direct from Fields", text: "Fresh-harvested paddy is procured directly from farms, cutting out middlemen to ensure quality and cost efficiency.", stat: "5,000+ Tons/Year" },
  { img: stepCleaning, icon: "🧹", title: "Cleaning & Sorting", sub: "Zero Impurities", text: "Multi-stage cleaning removes dust, stones and foreign particles using advanced vibratory separators and destoners.", stat: "99.9% Pure" },
  { img: stepDrying, icon: "☀️", title: "Drying", sub: "Perfect Moisture", text: "Paddy is carefully sun-dried and mechanically dried to achieve optimal 12–14% moisture content for milling.", stat: "12-14% Moisture" },
  { img: stepMilling, icon: "⚙️", title: "Rice Milling", sub: "Modern Mill", text: "Our Padmavathi Rice Industries mill uses modern hullers and whiteners to produce perfectly milled rice grains.", stat: "Modern 2-Stage Mill" },
  { img: stepPolishing, icon: "✨", title: "Polishing", sub: "Premium Shine", text: "Rice is polished to remove bran layers, giving it that clean white look. Our Bullet Brand uses silver 4D coating.", stat: "Silver 4D Coating" },
  { img: stepQuality, icon: "🔬", title: "Quality Testing", sub: "FSSAI Certified", text: "Every batch undergoes rigorous quality testing for moisture, aroma, grain length, and purity before packaging.", stat: "FSSAI Certified" },
  { img: stepPackaging, icon: "📦", title: "Premium Packaging", sub: "Fresh-Locked", text: "Packed in tamper-proof, moisture-resistant bags ranging from 1 kg to 50 kg. Bulk 4D silver packs for premium brands.", stat: "1 kg – 50 kg Packs" },
  { img: stepDelivery, icon: "🚚", title: "Delivered to You", sub: "Across Karnataka", text: "From Ballari to your doorstep — we supply retail stores, wholesalers, hotels, and families across 12+ districts.", stat: "12+ Districts" },
];

function ProcessSection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)");
    const onScroll = () => {
      if (!mq.matches) return;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setActive(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const s = steps[active];

  return (
    <div ref={wrapRef} className="journey-wrap relative">
      <section className="journey-stage flex items-center">
        <div className="container-page w-full py-10">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-primary mb-4">The Journey of Rice</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
            Nine seasons in <span className="italic text-primary">every grain</span>.
          </h2>
          <div className="rule-gold my-8" />

          {/* stage rail */}
          <div className="flex gap-5 overflow-x-auto pb-3 mb-6" aria-label="Rice processing stages">
            {steps.map((st, i) => (
              <Button variant="ghost"
                key={st.title}
                onClick={() => {
                  const el = wrapRef.current;
                  if (!el) return;
                  if (!window.matchMedia("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)").matches) { setActive(i); return; }
                  const total = el.offsetHeight - window.innerHeight;
                  window.scrollTo({ top: el.offsetTop + (total * (i + 0.35)) / steps.length, behavior: "smooth" });
                }}
                aria-pressed={i === active}
                className={`shrink-0 inline-flex items-center gap-2 text-[11px] font-semibold uppercase ${i === active ? "text-primary" : "text-muted-foreground/70 hover:text-primary/70"}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full transition-smooth ${i === active ? "bg-primary scale-150" : "bg-muted-foreground/40"}`} />
                {st.title}
              </Button>
            ))}
          </div>

          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 items-center">
            <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden shadow-elegant">
                <img
                  key={s.title}
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  width={1024}
                  height={640}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              <div className="absolute inset-0 bg-gradient-to-tr from-[oklch(0.20_0.045_158)]/45 to-transparent" />
              <div key={active} className="absolute top-5 left-7 font-serif text-6xl font-bold text-background drop-shadow animate-fade-in-up">
                {String(active + 1).padStart(2, "0")}
              </div>
            </div>

            <div key={s.title} className="p-2 md:p-6 animate-fade-in-up">
              <div className="text-3xl mb-3">{s.icon}</div>
              <h3 className="font-serif text-3xl font-bold">{s.title}</h3>
              <p className="mt-3 text-muted-foreground leading-relaxed">{s.text}</p>
              <div className="mt-6 inline-block text-xs font-bold px-3.5 py-2 rounded-full bg-primary/10 text-primary border border-primary/20">
                {s.stat}
              </div>
              <p className="mt-6 text-[11px] font-bold tracking-[0.22em] uppercase text-primary/70">
                Stage {String(active + 1).padStart(2, "0")} of {String(steps.length).padStart(2, "0")}
              </p>
            </div>
          </div>

          <div className="mt-8 h-[2px] w-full bg-border/70 overflow-hidden rounded-full">
            <div className="h-full bg-gradient-gold transition-all duration-500" style={{ width: `${((active + 1) / steps.length) * 100}%` }} />
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            🏭 Processed at Padmavathi Rice Industries, Kunchan Road, Ballari
          </p>
        </div>
      </section>
    </div>
  );
}

/* ================= COMPARISON ================= */

const comparison = [
  { row: "Grain Length", sona: "Medium-Short", kolam: "Extra-Long" },
  { row: "Aroma", sona: "★★★★★", kolam: "★★★★★" },
  { row: "Softness after cooking", sona: "★★★★★", kolam: "★★★★★" },
  { row: "Stickiness", sona: "Slightly Sticky", kolam: "Non-Sticky" },
  { row: "Best Uses", sona: "Daily meals, Idli/Dosa, Pongal, Khichdi", kolam: "Biryani, Pulao, Fried Rice, Hotels" },
  { row: "Calories (per 100g)", sona: "130 kcal", kolam: "133 kcal" },
  { row: "Protein", sona: "2.7 g", kolam: "2.9 g" },
  { row: "Cooking Time", sona: "20 min", kolam: "25 min" },
  { row: "Water Ratio", sona: "1 : 2", kolam: "1 : 1.8" },
  { row: "Value for Money", sona: "★★★★★", kolam: "★★★★★" },
];

function ComparisonSection() {
  return (
    <section className="container-page py-24">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Rice Comparison</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Which Rice is Right for You?</h2>
        <p className="mt-5 text-lg text-muted-foreground">
          Compare varieties side by side — aroma, texture, best dishes, and nutritional value.
        </p>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-soft">
        <table className="w-full min-w-[640px] text-left">
          <thead className="bg-cream">
            <tr>
              <th className="p-5 font-serif font-bold text-primary">Attribute</th>
              <th className="p-5">
                <div className="font-serif text-lg font-bold">Sona Masoori</div>
                <div className="text-xs text-muted-foreground">Life Line / Brunda Gold</div>
              </th>
              <th className="p-5">
                <div className="font-serif text-lg font-bold">Lachkari Kolam (Jeera)</div>
                <div className="text-xs text-muted-foreground">Bullet Brand / Brunda Bullet</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((c, i) => (
              <tr key={c.row} className={i % 2 ? "bg-muted/30" : ""}>
                <td className="p-4 font-semibold text-sm">{c.row}</td>
                <td className="p-4 text-sm text-muted-foreground">{c.sona}</td>
                <td className="p-4 text-sm text-muted-foreground">{c.kolam}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ================= WHOLESALE PROGRAM ================= */


const wholesaleBenefits = [
  { icon: "💰", title: "Wholesale Pricing", text: "Up to 20% off on bulk orders. The more you buy, the more you save." },
  { icon: "🚚", title: "Free Delivery", text: "Free delivery across 12+ districts in Karnataka for orders above 500 kg." },
  { icon: "📋", title: "Credit Facility", text: "Monthly billing for regular customers. 30-day credit terms available." },
  { icon: "📦", title: "Custom Packaging", text: "Private label options with your brand. Bulk packs from 25 kg to 50 kg." },
  { icon: "🔒", title: "Consistent Supply", text: "Priority allocation during peak seasons. Never run out of stock." },
  { icon: "📊", title: "Volume Tracking", text: "Track your purchases, view invoices, and manage orders online." },
];

function WholesaleSection() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", business_type: "Hotel / Restaurant", city: "", volume: "500-1000 kg", message: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.city.trim()) return toast.error("Please fill required fields.");
    setLoading(true);
    const { error } = await supabase.from("leads").insert({
      name: form.name, phone: form.phone, email: form.email || "not-provided@brunda.local",
      business_type: form.business_type,
      requirement: `City: ${form.city} | Volume: ${form.volume} | ${form.message}`,
    });
    setLoading(false);
    if (error) return toast.error("Could not send — please call us.");
    toast.success("Application received! Our sales team will contact you within 24 hours.");
    setForm({ name: "", phone: "", email: "", business_type: "Hotel / Restaurant", city: "", volume: "500-1000 kg", message: "" });
  };

  return (
    <section className="relative bg-cream/30 border-y border-border py-24 rice-pattern paddy-wash">

      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Wholesale Partner Program</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Business? We Deliver.</h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Join 500+ hotels, restaurants, and distributors who trust Brunda Traders for consistent quality and wholesale rates.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <h3 className="font-serif text-2xl font-bold mb-6">Why Partner With Us?</h3>
            <div className="grid sm:grid-cols-2 gap-5">
              {wholesaleBenefits.map((b) => (
                <div key={b.title} className="p-5 rounded-2xl bg-card border border-border hover-lift">
                  <div className="text-2xl mb-2">{b.icon}</div>
                  <h4 className="font-bold mb-1">{b.title}</h4>
                  <p className="text-sm text-muted-foreground">{b.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4">
              {[{ n: "500+", l: "Business Partners" }, { n: "12+", l: "Districts Covered" }, { n: "5000+", l: "Tons/Year" }].map((s) => (
                <div key={s.l} className="p-5 rounded-2xl bg-primary text-primary-foreground text-center">
                  <div className="font-serif text-3xl font-bold text-gold">{s.n}</div>
                  <div className="text-xs uppercase tracking-widest mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={submit} className="lg:col-span-2 bg-card border border-border rounded-3xl p-7 shadow-soft space-y-4">
            <h3 className="font-serif text-xl font-bold">Become a Wholesale Partner</h3>
            <p className="text-sm text-muted-foreground">Fill this form and our sales team will contact you within 24 hours.</p>
            <input required placeholder="Contact Person Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            <input required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            <select value={form.business_type} onChange={(e) => setForm({ ...form, business_type: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm">
              {["Hotel / Restaurant", "Catering Service", "Wholesale Distributor", "Retail Store", "Institution / Hostel", "Other Business"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <input required placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            <select value={form.volume} onChange={(e) => setForm({ ...form, volume: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm">
              {["100-200 kg", "200-500 kg", "500-1000 kg", "1000+ kg"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <textarea placeholder="Additional notes" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm resize-none" />
            <button disabled={loading} className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-full hover:bg-primary-glow disabled:opacity-60 transition-smooth">
              {loading ? "Sending…" : "Apply for Wholesale Account"}
            </button>
            <p className="text-[11px] text-muted-foreground text-center">By submitting, you agree to be contacted by our sales team.</p>
          </form>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
          {["FSSAI Certified", "GST Invoice Provided", "20+ Years Experience", "500+ Happy Businesses"].map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent" />{c}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= LIVE ACTIVITY ================= */

const liveOrders = [
  { time: "2 min ago", product: "Bullet Brand Kolam", city: "Ballari", qty: "25 kg" },
  { time: "5 min ago", product: "Brunda Gold Sona Masoori", city: "Hospet", qty: "10 kg" },
  { time: "12 min ago", product: "Life Line Sona Masoori", city: "Koppal", qty: "50 kg" },
  { time: "18 min ago", product: "Brunda Bullet Kolam Jeera", city: "Bellary City", qty: "5 kg" },
  { time: "24 min ago", product: "Bullet Brand Kolam", city: "Sandur", qty: "25 kg" },
];

function LiveActivitySection() {
  return (
    <section className="container-page py-24">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-xs font-bold uppercase tracking-widest">
          <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" /> Live Activity
        </div>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Orders Coming in Real-Time</h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {[
          { n: 47, l: "Orders Today", trend: "+12%" },
          { n: 312, l: "This Week", trend: "+8%" },
          { n: 1240, l: "Kg Shipped Today", trend: "+15%" },
        ].map((s) => (
          <div key={s.l} className="p-6 rounded-3xl bg-card border border-border shadow-soft">
            <div className="flex items-baseline justify-between">
              <div className="font-serif text-5xl font-bold text-primary">{s.n.toLocaleString("en-IN")}</div>
              <div className="text-sm font-bold text-accent inline-flex items-center gap-1"><TrendingUp className="h-4 w-4" />{s.trend}</div>
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-2">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border font-serif font-bold flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" /> Recent Orders Feed
        </div>
        <ul className="divide-y divide-border">
          {[...liveOrders, ...liveOrders].map((o, i) => (
            <li key={i} className="p-4 flex items-center gap-4 hover:bg-muted/40 transition-smooth">
              <div className="h-10 w-10 rounded-full bg-secondary/40 flex items-center justify-center">
                <Wheat className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm">{o.product}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{o.city} · {o.qty}</div>
              </div>
              <div className="text-xs text-muted-foreground">{o.time}</div>
            </li>
          ))}
        </ul>
        <div className="p-4 text-center text-xs text-muted-foreground bg-muted/30">47 orders processed today · Join thousands who trust Brunda Traders.</div>
      </div>
    </section>
  );
}

/* ================= TRUST / STORY / GALLERY / WHY / TESTIMONIALS / CONTACT ================= */

const certs = [
  { icon: "🏛️", title: "FSSAI Licensed", sub: "Food Safety & Standards Authority of India" },
  { icon: "✅", title: "ISO 9001:2015", sub: "Quality Management System Certified" },
  { icon: "🌿", title: "Agni Mark", sub: "AGMARK certified for quality" },
  { icon: "📋", title: "GST Registered", sub: "Valid business registration" },
];

function TrustSection() {
  return (
    <section className="bg-cream/35 py-24 border-y border-border">
      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Quality Assurance</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Trusted Across Karnataka</h2>
          <p className="mt-5 text-lg text-muted-foreground">
            For over two decades, Brunda Traders has been the trusted name for premium rice in Ballari and beyond.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-10">
          {certs.map((c) => (
            <div key={c.title} className="p-6 rounded-2xl bg-card border border-border text-center hover-lift">
              <div className="text-4xl mb-3">{c.icon}</div>
              <h4 className="font-serif font-bold text-lg">{c.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-5 grid-cols-2 md:grid-cols-4">
          {[{ n: "20+", l: "Years of Trust" }, { n: "50,000+", l: "Happy Families" }, { n: "500+", l: "Business Partners" }, { n: "5,000+", l: "Tons/Year" }].map((s) => (
            <div key={s.l} className="p-5 rounded-2xl bg-primary text-primary-foreground text-center">
              <div className="font-serif text-3xl font-bold text-gold">{s.n}</div>
              <div className="text-xs uppercase tracking-widest mt-1 opacity-80">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StorySection() {
  return (
    <section id="story" className="container-page py-24 grid lg:grid-cols-2 gap-16 items-center">
      <div>
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Our Story</p>
        <h2 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-6">Trusted Since Generations — M/s. Brunda Traders</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          Founded in Ballari, Karnataka, M/s. Brunda Traders (YPR &amp; Sons) has been synonymous with premium quality rice for over two decades. We source the finest paddy from the fertile fields of Karnataka and process it at our state-of-the-art Padmavathi Rice Industries facility.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-8">
          Our range of brands — <b>Bullet Brand</b>, <b>Brunda Bullet</b>, <b>Life Line</b>, and <b>Brunda Gold</b> — cater to every household's need for quality, taste, and value. Every bag that leaves our facility carries our promise of purity and freshness.
        </p>

        <div className="grid sm:grid-cols-2 gap-5">
          {[
            { icon: Leaf, t: "Natural & Pure", d: "Sourced directly from farms, processed without harmful additives." },
            { icon: Award, t: "FSSAI Certified", d: "All products carry FSSAI license No. 11220305000031." },
            { icon: Building2, t: "Own Mill", d: "Padmavathi Rice Industries, Kunchan Road, Ballari." },
            { icon: Truck, t: "Bulk Supply", d: "Supplying homes, retailers & institutions across Karnataka." },
          ].map((x) => (
            <div key={x.t} className="flex gap-3">
              <div className="h-10 w-10 rounded-xl bg-secondary/40 flex items-center justify-center shrink-0">
                <x.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-sm">{x.t}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative">
        <video
          src={storyVideo.url}
          className="w-full rounded-3xl shadow-elegant aspect-[9/16] sm:aspect-[4/5] object-cover bg-cream"
          controls
          playsInline
          muted
          loop
          preload="none"
          poster={storyPhoto}
        >
          Your browser does not support video playback.
        </video>
        <div className="absolute bottom-6 -left-6 bg-gradient-gold text-gold-foreground rounded-2xl p-6 shadow-gold max-w-[220px]">
          <div className="font-serif text-4xl font-bold">20+</div>
          <div className="text-xs font-bold uppercase tracking-widest">Years of Excellence in Rice Trading</div>
        </div>
      </div>
    </section>
  );
}

const why = [
  { icon: Leaf, t: "Farm Fresh Grains", d: "Paddy sourced directly from Karnataka farmers, ensuring freshness and traceability from seed to sack." },
  { icon: Award, t: "FSSAI Certified", d: "Full compliance with Indian food safety standards. License No. 11220305000031 issued by FSSAI." },
  { icon: ChefHat, t: "Perfect for Cooking", d: "Our rice varieties are selected for aroma, grain length, and cooking consistency — every meal, every time." },
  { icon: CheckCircle2, t: "100% Natural", d: "No artificial polishing agents, no chemical additives. Pure, natural rice the way nature intended it." },
  { icon: Truck, t: "Pan-India Delivery", d: "We ship across Karnataka and pan-India. Bulk orders welcome — call us for customized logistics." },
  { icon: Package, t: "Silver 4D Packaging", d: "Our flagship Bullet Brand uses New Silver Coated 4D packs to preserve freshness for longer shelf life." },
  { icon: Users, t: "Trusted by 50,000+", d: "Over 50,000 happy families and hundreds of retailers across Karnataka trust our brands daily." },
  { icon: Phone, t: "24hr Customer Support", d: "Reach us anytime at +91 90711 08591. We respond within hours." },
];

function WhySection() {
  return (
    <section className="relative bg-cream/30 border-y border-border py-24 rice-pattern paddy-wash">
      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Why Choose Us</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">The Brunda Traders Advantage</h2>
          <p className="mt-5 text-lg text-muted-foreground">We don't just sell rice — we deliver a promise of quality, health, and value with every bag.</p>
        </div>
        <div className="advantage-window overflow-hidden">
        <div className="advantage-track flex w-max">
          {[0, 1].map((copy) => <div key={copy} aria-hidden={copy === 1 || undefined} className="flex gap-5 pr-5">
          {why.map((w) => (
            <div key={w.t} className="w-64 md:w-72 shrink-0 p-6 rounded-lg bg-card border border-border">
              <div className="h-11 w-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-4">
                <w.icon className="h-5 w-5" />
              </div>
              <h4 className="font-serif font-bold text-lg mb-2">{w.t}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{w.d}</p>
            </div>
          ))}
          </div>)}
        </div>
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  { text: "Life Line Sona Masoori is a staple in our home. The aroma while cooking is amazing and the grains cook perfectly — not too soft, not too hard. Have been buying for 3 years!", name: "Rajeshwari D.", role: "Home Maker, Ballari", product: "Life Line Sona Masoori" },
  { text: "We use Brunda Gold for our restaurant and customers love it. The consistency in quality is remarkable. Brunda Traders has never let us down — prompt delivery every single time.", name: "Venkatesh Reddy", role: "Restaurant Owner, Hospet", product: "Brunda Gold Sona Masoori" },
  { text: "Bullet Brand sells the fastest in my store. The 4D silver pack catches everyone's eye and customers love the quality. Great margins and excellent support from the team.", name: "Anitha M.", role: "Kirana Store, Hagaribommanahalli", product: "Bullet Brand Jeera Rice" },
  { text: "I've been a dealer for Brunda Traders for 10+ years. Their pricing is competitive, quality is consistent, and Mr. YPR always responds quickly. Highly recommended for bulk orders.", name: "Krishnamurthy S.", role: "Wholesale Dealer, Bellary Dist.", product: "Multiple Brands" },
];

function TestimonialsSection() {
  return (
    <section className="container-page py-16 rice-pattern">

      <div className="text-center max-w-3xl mx-auto mb-12">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Customer Reviews</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">What Our Customers Say</h2>
        <p className="mt-5 text-lg text-muted-foreground">Trusted by thousands of families, retailers, and food businesses across Karnataka.</p>
      </div>
      <div className="relative h-[30rem] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
      <div className="grid gap-6 sm:grid-cols-2 animate-reviews-down hover:[animation-play-state:paused]">
        {[...testimonials, ...testimonials].map((t, idx) => (
          <blockquote key={t.name + idx} className="p-7 rounded-3xl bg-card border border-border shadow-soft">
            <div className="flex gap-1 text-gold mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <p className="text-foreground/90 italic leading-relaxed">"{t.text}"</p>
            <footer className="mt-5 flex flex-wrap gap-3 items-center justify-between">
              <div>
                <div className="font-serif font-bold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
              <span className="text-xs font-semibold text-primary bg-secondary/40 px-3 py-1 rounded-full">{t.product}</span>
            </footer>
          </blockquote>
        ))}
      </div>
      </div>
      <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{ n: "50,000+", l: "Happy Families" }, { n: "500+", l: "Retail Partners" }, { n: "4.8/5", l: "Average Rating" }, { n: "20+", l: "Years of Trust" }].map((s) => (
          <div key={s.l} className="p-5 rounded-2xl bg-gradient-forest text-primary-foreground text-center">
            <div className="font-serif text-3xl font-bold text-gold">{s.n}</div>
            <div className="text-xs uppercase tracking-widest mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactSection() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", product: "Bullet Brand - Jeera Rice 26kg", qty: "1", message: "" });
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return toast.error("Name and phone required.");
    setLoading(true);
    const { error } = await supabase.from("leads").insert({
      name: form.name, phone: form.phone, email: form.email || "not-provided@brunda.local",
      business_type: "Enquiry",
      requirement: `Product: ${form.product} | Qty: ${form.qty} bags | ${form.message}`,
    });
    setLoading(false);
    if (error) return toast.error("Could not send — please call us.");
    toast.success("Enquiry received! We'll respond within 24 hours.");
    setForm({ name: "", phone: "", email: "", product: "Bullet Brand - Jeera Rice 26kg", qty: "1", message: "" });
  };
  return (
    <section id="contact" className="relative py-24 md:py-32 overflow-hidden">
      <img src={storyPhoto} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      <div aria-hidden className="absolute inset-0 bg-[var(--background)]/88" />

      <div className="relative container-page grid lg:grid-cols-2 gap-12 items-start">
        <div>
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-primary mb-5">Get In Touch</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-[1.06]">
            Let's fill your kitchen<br />with <span className="italic text-primary">better rice</span>.
          </h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-md leading-relaxed">
            Retail, wholesale or a one-off bulk order for an event — message us and we'll quote within the hour.
          </p>
          <a
            href="https://wa.me/919071108591?text=Hello%20Brunda%20Traders%2C%20I%27d%20like%20a%20quote."
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxe mt-9 inline-flex items-center gap-3 rounded-full bg-primary px-9 py-4 text-lg font-bold text-primary-foreground shadow-soft"
          >
            <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
          </a>

          <form onSubmit={submit} className="mt-10 rounded-[2rem] bg-card/85 backdrop-blur border border-border/60 shadow-soft p-7 space-y-3.5 max-w-md">
            <p className="font-serif text-xl font-bold">Or send an enquiry</p>
            <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm" />
            <input required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm" />
            <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm" />
            <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm">
              {["Bullet Brand - Jeera Rice 26kg", "Brunda Bullet - Jeera Rice 25kg", "Life Line - Sona Masoori 26kg", "Brunda Gold - Sona Masoori 26kg", "Mixed / Multiple Varieties"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <input required type="number" min={1} placeholder="Quantity (bags) *" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm" />
            <textarea rows={3} placeholder="Additional Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm resize-none" />
            <button disabled={loading} className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-full hover:bg-primary-glow disabled:opacity-60 transition-smooth">
              {loading ? "Sending…" : "Send Enquiry"}
            </button>
          </form>
        </div>

        <div className="rounded-[2rem] bg-card/85 backdrop-blur border border-border/60 shadow-soft p-7 md:p-9 space-y-6">
          {[
            { icon: Phone, t: "Call Us", d: "+91 90711 08591", href: "tel:+919071108591" },
            { icon: Mail, t: "Email", d: "tejaswinireddy157@gmail.com", href: "mailto:tejaswinireddy157@gmail.com" },
            { icon: MapPin, t: "Visit", d: "Reddy Street, B.D. Halli – 583 117, Ballari, Karnataka" },
            { icon: Building2, t: "Processed By", d: "Padmavathi Rice Industries, Kunchan Road, Ballari" },
            { icon: Clock, t: "Hours", d: "Mon–Sat · 8:00 AM – 8:00 PM" },
          ].map((c) => (
            <a key={c.t} href={c.href ?? "#"} className="flex gap-4 items-start group">
              <div className="h-11 w-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 transition-smooth group-hover:bg-primary group-hover:text-primary-foreground">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary/80">{c.t}</div>
                <div className="text-[17px] mt-0.5">{c.d}</div>
              </div>
            </a>
          ))}

          <div className="rounded-2xl overflow-hidden border border-border/60">
            <iframe
              title="Brunda Traders location map"
              src="https://www.google.com/maps?q=Ballari,+Karnataka&output=embed"
              loading="lazy"
              className="w-full h-[260px] border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="text-xs text-muted-foreground">FSSAI Lic. No. 11220305000031 · Jai Jawan Jai Kissan — We support Indian farmers.</p>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div className="storefront-home">
      <Hero />
      <ProductsSection />
      <ProcessSection />
      <WholesaleSection />

      <TrustSection />
      <StorySection />
      <WhySection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  );
}


import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Star, Sparkles, ShoppingCart, Truck, Award, Leaf,
  CheckCircle2, TrendingUp, Users, Package, MapPin, Phone, Mail,
  Wheat, Utensils, Calculator, ChefHat, Building2, Store, School,
  Briefcase, Play, ChevronDown,
} from "lucide-react";
import hero from "@/assets/hero-paddy.jpg";
import storyVideo from "@/assets/brunda-story.mp4.asset.json";
import { fallbackProducts, productImages, type YprProduct } from "@/lib/products";
import { useVariantMap, variantsFor, perKg } from "@/lib/variants";
import { inr, useCart } from "@/lib/cart";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { recommendRice } from "@/lib/ai-recommend.functions";
import { NatureScene } from "@/components/site/NatureScene";
import { Hero3D } from "@/components/site/Hero3D";
import { Products3D } from "@/components/site/Products3D";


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
    <section className="relative min-h-[100vh] flex items-center overflow-hidden">
      <img src={hero} alt="Rice paddy field at sunset in Karnataka" className="absolute inset-0 w-full h-full object-cover animate-kenburns" width={1920} height={1280} />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/85 via-primary/70 to-primary/95" />
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-gold/25 blur-3xl animate-float pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-primary-glow/40 blur-3xl animate-float pointer-events-none" style={{ animationDelay: "2s" }} />
      <div className="relative container-page py-20 md:py-28 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 mb-8 px-5 py-2 rounded-full glass-card text-gold text-sm font-medium animate-fade-in-up glow-ring">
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
          <a href="#products" className="group inline-flex items-center gap-2 bg-gradient-gold text-gold-foreground font-bold px-8 py-4 rounded-full shadow-gold hover:scale-105 transition-smooth">
            Shop Premium Rice <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-smooth" />
          </a>
          <a href="#story" className="inline-flex items-center gap-2 bg-background/10 backdrop-blur border border-background/40 text-background font-semibold px-8 py-4 rounded-full hover:bg-background/20 transition-smooth">
            <Play className="h-4 w-4" /> Watch Our Story
          </a>
        </div>

        <div className="mt-20 grid grid-cols-3 md:grid-cols-6 gap-6">
          {heroStats.map((s) => <StatCounter key={s.l} {...s} />)}
        </div>

        <div className="mt-14 flex flex-col items-center gap-2 text-background/60 animate-fade-in-up">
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
  const map = useVariantMap();
  const options = variantsFor(map, p);
  const [kg, setKg] = useState<number>(26);
  const variant = options.find((o) => o.weight_kg === kg) ?? options[options.length - 1];
  const save = variant.mrp_inr - variant.price_inr;
  const off = Math.round((save / variant.mrp_inr) * 100);
  const cartSlug = `${p.slug}-${variant.weight_kg}kg`;
  return (
    <article className="bg-card rounded-3xl overflow-hidden border border-border shadow-soft hover:shadow-elegant transition-smooth flex flex-col group">
      <div className="relative aspect-square bg-cream overflow-hidden">
        <img src={productImages[p.slug]} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
        <span className="absolute top-3 left-3 bg-gradient-gold text-gold-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-soft">{p.badge}</span>
        <span className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-[11px] font-bold px-2.5 py-1 rounded-full">-{off}%</span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-xl font-bold leading-snug">{p.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.tagline}</p>
        <div className="flex items-center gap-1 mt-2 text-gold">
          {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          <span className="text-xs text-muted-foreground ml-1">({p.rating})</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.features.slice(0, 3).map((f) => (
            <span key={f} className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary/50 text-primary">{f}</span>
          ))}
        </div>
        <div className="mt-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Choose Pack Size</div>
          <div className="grid grid-cols-3 gap-1.5">
            {options.map((o) => (
              <button
                key={o.weight_kg}
                onClick={() => setKg(o.weight_kg)}
                className={`py-2 rounded-xl text-xs font-bold border transition-smooth ${variant.weight_kg === o.weight_kg ? "bg-primary text-primary-foreground border-primary shadow-soft" : "bg-background border-border hover:border-primary/60 text-foreground"}`}
              >
                {o.weight_kg} kg
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2 flex-wrap">
          <span className="font-serif text-2xl font-bold text-primary">{inr(variant.price_inr)}</span>
          <span className="text-sm text-muted-foreground line-through">{inr(variant.mrp_inr)}</span>
          <span className="text-xs font-bold text-accent">Save {inr(save)}</span>
        </div>
        <div className="text-[11px] text-muted-foreground">≈ ₹{perKg(variant)}/kg</div>
        <button
          onClick={() => {
            add({ slug: cartSlug, name: `${p.name} (${variant.weight_kg} kg)`, weight_kg: variant.weight_kg, price_inr: variant.price_inr, image: productImages[p.slug] });
            toast.success(`${p.name} ${variant.weight_kg}kg added to cart`);
          }}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3 rounded-full hover:bg-primary-glow transition-smooth"
        >
          <ShoppingCart className="h-4 w-4" /> Add to Cart
        </button>
      </div>
    </article>
  );
}

function ProductsSection() {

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
        {fallbackProducts.map((p) => <FeaturedCard key={p.slug} p={p} />)}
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
  { icon: "👨‍🌾", title: "Farmer Selection", sub: "Trusted Partnerships", text: "We partner with 1,000+ verified paddy farmers across Karnataka — ensuring fair prices and premium paddy varieties.", stat: "1,000+ Farmers" },
  { icon: "🌾", title: "Paddy Procurement", sub: "Direct from Fields", text: "Fresh-harvested paddy is procured directly from farms, cutting out middlemen to ensure quality and cost efficiency.", stat: "5,000+ Tons/Year" },
  { icon: "🧹", title: "Cleaning & Sorting", sub: "Zero Impurities", text: "Multi-stage cleaning removes dust, stones and foreign particles using advanced vibratory separators and destoners.", stat: "99.9% Pure" },
  { icon: "☀️", title: "Drying", sub: "Perfect Moisture", text: "Paddy is carefully sun-dried and mechanically dried to achieve optimal 12–14% moisture content for milling.", stat: "12-14% Moisture" },
  { icon: "⚙️", title: "Rice Milling", sub: "Modern Mill", text: "Our Padmavathi Rice Industries mill uses modern hullers and whiteners to produce perfectly milled rice grains.", stat: "Modern 2-Stage Mill" },
  { icon: "✨", title: "Polishing", sub: "Premium Shine", text: "Rice is polished to remove bran layers, giving it that clean white look. Our Bullet Brand uses silver 4D coating.", stat: "Silver 4D Coating" },
  { icon: "🔬", title: "Quality Testing", sub: "FSSAI Certified", text: "Every batch undergoes rigorous quality testing for moisture, aroma, grain length, and purity before packaging.", stat: "FSSAI Certified" },
  { icon: "📦", title: "Premium Packaging", sub: "Fresh-Locked", text: "Packed in tamper-proof, moisture-resistant bags ranging from 1 kg to 50 kg. Bulk 4D silver packs for premium brands.", stat: "1 kg – 50 kg Packs" },
  { icon: "🚚", title: "Delivered to You", sub: "Across Karnataka", text: "From Ballari to your doorstep — we supply retail stores, wholesalers, hotels, and families across 12+ districts.", stat: "12+ Districts" },
];

function ProcessSection() {
  return (
    <section className="bg-gradient-forest text-primary-foreground py-24 md:py-32">
      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-4">Our Process</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Farm to Table — Step by Step</h2>
          <p className="mt-5 text-lg text-background/75">
            Every grain of Brunda rice goes through 9 meticulous steps before it reaches your kitchen. This is our promise of quality.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="bg-background/5 backdrop-blur border border-background/10 rounded-2xl p-6 hover-lift relative overflow-hidden">
              <div className="absolute top-4 right-5 font-serif text-6xl font-bold text-gold/20">{i + 1}</div>
              <div className="text-4xl mb-4">{s.icon}</div>
              <h3 className="font-serif text-xl font-bold text-background mb-1">{s.title}</h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold mb-3">{s.sub}</p>
              <p className="text-sm text-background/75 leading-relaxed">{s.text}</p>
              <div className="mt-4 inline-block text-xs font-bold px-3 py-1.5 rounded-full bg-gold/15 text-gold border border-gold/30">
                {s.stat}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-background/60">
          🏭 Processed at Padmavathi Rice Industries, Kunchan Road, Ballari
        </p>
      </div>
    </section>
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

/* ================= AI RECOMMEND ================= */

const dishes = [
  { icon: "🍚", label: "Daily Meals", sub: "Everyday steamed rice" },
  { icon: "🥢", label: "Idli / Dosa", sub: "Breakfast specialties" },
  { icon: "🍛", label: "Biryani", sub: "Aromatic one-pot dish" },
  { icon: "🥣", label: "Pongal / Khichdi", sub: "Comfort food" },
  { icon: "🏨", label: "Hotel / Restaurant", sub: "Commercial kitchen" },
  { icon: "🍳", label: "Pulao / Fried Rice", sub: "Flavorful rice dishes" },
];

function AiRecommendSection() {
  const call = useServerFn(recommendRice);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof recommendRice>> | null>(null);

  const pick = async (dish: string) => {
    setSelected(dish);
    setLoading(true);
    setResult(null);
    try {
      const r = await call({ data: { dish } });
      setResult(r);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "AI unavailable — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="ai" className="bg-cream/60 border-y border-border py-24">
      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">AI Recommendation</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-gold" /> What Are You Cooking Today?
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Tell us your dish and we'll recommend the perfect rice variety for the best results.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6 max-w-5xl mx-auto">
          {dishes.map((d) => (
            <button key={d.label} onClick={() => pick(d.label)}
              className={`p-5 rounded-2xl border-2 text-center transition-smooth ${selected === d.label ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"}`}
            >
              <div className="text-3xl mb-2">{d.icon}</div>
              <div className="font-serif font-bold text-sm">{d.label}</div>
              <div className={`text-[10px] mt-1 ${selected === d.label ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{d.sub}</div>
            </button>
          ))}
        </div>

        <div className="mt-10 max-w-3xl mx-auto">
          {!selected && (
            <p className="text-center text-muted-foreground">Select a dish type above to get your personalized recommendation.</p>
          )}
          {loading && (
            <div className="text-center p-8 rounded-3xl bg-card border border-border animate-pulse">
              <Sparkles className="h-8 w-8 text-gold mx-auto mb-3" />
              <p className="text-muted-foreground">Consulting our rice sommelier…</p>
            </div>
          )}
          {result && !loading && (
            <div className="p-8 rounded-3xl bg-gradient-forest text-primary-foreground shadow-elegant">
              <div className="flex items-center gap-2 text-gold text-xs font-bold uppercase tracking-widest mb-3">
                <Sparkles className="h-4 w-4" /> Recommended for you
              </div>
              <h3 className="font-serif text-3xl font-bold mb-3">{result.brand}</h3>
              <p className="text-background/85 leading-relaxed mb-4">{result.why}</p>
              {result.cookingTip && (
                <div className="p-4 rounded-2xl bg-background/10 border border-background/15">
                  <div className="text-xs font-bold text-gold uppercase tracking-wider mb-1">Cooking Tip</div>
                  <p className="text-sm text-background/85">{result.cookingTip}</p>
                </div>
              )}
              <a href="#products" className="mt-6 inline-flex items-center gap-2 bg-gold text-gold-foreground font-bold px-6 py-3 rounded-full hover:scale-105 transition-smooth">
                Shop {result.brand} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= BULK CALCULATOR ================= */

const establishments = [
  { icon: "🍽️", label: "Small Eatery", meals: 50 },
  { icon: "🍴", label: "Restaurant", meals: 125 },
  { icon: "🏨", label: "Banquet Hall", meals: 400 },
  { icon: "🥘", label: "Catering", meals: 200 },
];

function BulkCalculatorSection() {
  const [type, setType] = useState(establishments[1]);
  const [days, setDays] = useState(30);
  const gramsPerMeal = 150; // dry rice per meal
  const monthlyKg = Math.round((type.meals * gramsPerMeal * days) / 1000);
  const estCost = monthlyKg * 65; // wholesale ~₹65/kg avg
  const waHref = `https://wa.me/919071108591?text=${encodeURIComponent(`Hello, I need bulk rice for a ${type.label} (~${type.meals} meals/day). Estimated monthly requirement: ${monthlyKg} kg. Please share wholesale pricing.`)}`;

  return (
    <section id="bulk" className="container-page py-24">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Bulk Order Calculator</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold flex items-center justify-center gap-3 leading-tight">
          <Calculator className="h-8 w-8 text-primary" /> Wholesale Made Simple
        </h2>
        <p className="mt-5 text-lg text-muted-foreground">
          Calculate your monthly rice requirements and get instant bulk pricing for your business.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start max-w-5xl mx-auto">
        <div className="bg-card border border-border rounded-3xl p-8 shadow-soft">
          <h3 className="font-serif text-xl font-bold mb-6">What type of establishment?</h3>
          <div className="grid grid-cols-2 gap-3">
            {establishments.map((e) => (
              <button key={e.label} onClick={() => setType(e)}
                className={`p-4 rounded-2xl border-2 text-left transition-smooth ${type.label === e.label ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <div className="text-2xl">{e.icon}</div>
                <div className="font-bold mt-1">{e.label}</div>
                <div className="text-xs text-muted-foreground">~{e.meals} meals/day</div>
              </button>
            ))}
          </div>

          <div className="mt-8">
            <label className="text-sm font-semibold flex items-center justify-between">
              <span>Days per month</span>
              <span className="text-primary">{days} days</span>
            </label>
            <input type="range" min={20} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full mt-2 accent-primary" />
          </div>
        </div>

        <div className="bg-gradient-forest text-primary-foreground rounded-3xl p-8 shadow-elegant">
          <div className="text-xs font-bold text-gold uppercase tracking-widest mb-2">Your Monthly Estimate</div>
          <div className="font-serif text-6xl font-bold mb-1">{monthlyKg.toLocaleString("en-IN")} kg</div>
          <div className="text-background/70">of rice per month</div>

          <div className="mt-6 p-5 rounded-2xl bg-background/10 border border-background/15">
            <div className="text-sm text-background/70">Estimated wholesale cost</div>
            <div className="font-serif text-3xl font-bold text-gold mt-1">₹{estCost.toLocaleString("en-IN")}</div>
            <div className="text-xs text-background/60 mt-1">*Indicative — final quote depends on brand & volume.</div>
          </div>

          <ul className="mt-6 space-y-2 text-sm">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> 500+ businesses served</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> Free delivery across Karnataka</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> Credit available for regular customers</li>
          </ul>

          <a href={waHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center justify-center gap-2 w-full bg-gold text-gold-foreground font-bold py-3.5 rounded-full hover:scale-[1.02] transition-smooth">
            Get Wholesale Quote on WhatsApp
          </a>
        </div>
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
    <section className="bg-cream/60 border-y border-border py-24">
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
    <section className="bg-gradient-cream py-24 border-y border-border">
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
          autoPlay
          preload="metadata"
          poster={hero}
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
    <section className="bg-cream/60 border-y border-border py-24">
      <div className="container-page">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Why Choose Us</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">The Brunda Traders Advantage</h2>
          <p className="mt-5 text-lg text-muted-foreground">We don't just sell rice — we deliver a promise of quality, health, and value with every bag.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w) => (
            <div key={w.t} className="p-6 rounded-2xl bg-card border border-border hover-lift">
              <div className="h-11 w-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-4">
                <w.icon className="h-5 w-5" />
              </div>
              <h4 className="font-serif font-bold text-lg mb-2">{w.t}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{w.d}</p>
            </div>
          ))}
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
    <section className="container-page py-24">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Customer Reviews</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">What Our Customers Say</h2>
        <p className="mt-5 text-lg text-muted-foreground">Trusted by thousands of families, retailers, and food businesses across Karnataka.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {testimonials.map((t) => (
          <blockquote key={t.name} className="p-7 rounded-3xl bg-card border border-border shadow-soft">
            <div className="flex gap-1 text-gold mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <p className="text-foreground/90 italic leading-relaxed">"{t.text}"</p>
            <footer className="mt-5 flex items-center justify-between">
              <div>
                <div className="font-serif font-bold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
              <span className="text-xs font-semibold text-primary bg-secondary/40 px-3 py-1 rounded-full">{t.product}</span>
            </footer>
          </blockquote>
        ))}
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
    <section id="contact" className="bg-gradient-forest text-primary-foreground py-24">
      <div className="container-page grid lg:grid-cols-2 gap-12">
        <div>
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-4">Get In Touch</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-4">Request a Quote or Enquiry</h2>
          <p className="text-background/80 mb-8">Whether you need a single bag or a truckload — we're here to help. Fill out the form and our team will respond within 24 hours.</p>

          <div className="space-y-5">
            {[
              { icon: Phone, t: "Customer Care", d: "+91 90711 08591", sub: "WhatsApp available", href: "tel:+919071108591" },
              { icon: Mail, t: "Email Us", d: "tejaswinireddy157@gmail.com", sub: "Quick response guaranteed", href: "mailto:tejaswinireddy157@gmail.com" },
              { icon: MapPin, t: "Marketed By", d: "M/s. Brunda Traders", sub: "Reddy Street, B.D. Halli – 583 117, Ballari (Tq.) & (Dist)" },
              { icon: Building2, t: "Processed By", d: "Padmavathi Rice Industries", sub: "Kunchan Road, Ballari – 583 102" },
            ].map((c) => (
              <a key={c.t} href={c.href ?? "#"} className="flex gap-4 p-4 rounded-2xl bg-background/5 border border-background/10 hover:bg-background/10 transition-smooth">
                <div className="h-11 w-11 rounded-xl bg-gold/15 text-gold flex items-center justify-center shrink-0">
                  <c.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-gold">{c.t}</div>
                  <div className="font-bold">{c.d}</div>
                  <div className="text-xs text-background/70">{c.sub}</div>
                </div>
              </a>
            ))}
          </div>

          <p className="mt-8 text-xs text-background/60">FSSAI Lic. No. 11220305000031 · Jai Jawan Jai Kissan — We support Indian farmers.</p>
        </div>

        <form onSubmit={submit} className="bg-background text-foreground rounded-3xl p-8 space-y-4 shadow-elegant">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
          <input required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
          <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
          <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm">
            {["Bullet Brand - Jeera Rice 26kg", "Brunda Bullet - Jeera Rice 25kg", "Life Line - Sona Masoori 26kg", "Brunda Gold - Sona Masoori 26kg", "Mixed / Multiple Varieties"].map((o) => <option key={o}>{o}</option>)}
          </select>
          <input required type="number" min={1} placeholder="Quantity (bags) *" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
          <textarea rows={3} placeholder="Additional Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm resize-none" />
          <button disabled={loading} className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-full hover:bg-primary-glow disabled:opacity-60 transition-smooth">
            {loading ? "Sending…" : "Send Enquiry"}
          </button>
          <p className="text-[11px] text-muted-foreground text-center">By submitting, you agree to be contacted by M/s. Brunda Traders representatives.</p>
        </form>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div className="bg-transparent">
      <NatureScene />
      <Hero3D />
      <Products3D />
      <ProcessSection />
      <AiRecommendSection />
      <BulkCalculatorSection />
      <WholesaleSection />

      <TrustSection />
      <StorySection />
      <WhySection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  );
}


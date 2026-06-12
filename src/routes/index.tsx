import { createFileRoute, Link } from "@tanstack/react-router";
import { Sprout, Factory, ShieldCheck, Truck, Package, Users, ArrowRight, Plus } from "lucide-react";
import hero from "@/assets/hero-rice-field.jpg";
import grains from "@/assets/rice-grains.jpg";
import mill from "@/assets/rice-mill.jpg";
import { fallbackProducts, productImages } from "@/lib/products";
import { inr, useCart } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "M/s Brunda Traders — Farm Fresh Rice from Our Fields" },
      { name: "description", content: "Trusted wholesale & retail rice suppliers with our own rice milling infrastructure. Premium Sona Masuri, Basmati, Steam, Raw rice." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

const stats = [
  { n: "20+", l: "Years of Legacy" },
  { n: "10K+", l: "Tons Processed" },
  { n: "5000+", l: "Happy Customers" },
  { n: "150+", l: "Wholesale Partners" },
];

function Home() {
  const { add } = useCart();
  const featured = fallbackProducts.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="bg-background">
      {/* HERO */}
      <section className="relative h-[92vh] min-h-[640px] overflow-hidden">
        <img src={hero} alt="Golden rice paddy field at sunset" className="absolute inset-0 w-full h-full object-cover animate-kenburns" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative container-page h-full flex flex-col justify-center max-w-4xl">
          <div className="inline-flex items-center gap-3 mb-7 animate-fade-in-up">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold">From Our Fields, To Your Family</span>
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold text-background text-balance leading-[1.02] animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Farm Fresh Rice<br /><span className="font-display text-secondary">Directly</span> From Our Fields
          </h1>
          <p className="mt-7 text-lg md:text-xl text-background/85 max-w-xl leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.25s" }}>
            Trusted wholesale & retail rice suppliers with our own rice milling infrastructure — the essence of purity in every grain.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            <Link to="/products" className="group inline-flex items-center gap-2 bg-background text-primary font-bold px-9 py-4 rounded-full shadow-elegant hover:bg-secondary hover:text-primary transition-smooth">
              Shop Our Collection <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-smooth" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-background/10 backdrop-blur border border-background/40 text-background font-semibold px-9 py-4 rounded-full hover:bg-background/20 transition-smooth">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* OVERLAPPING STATS */}
      <section className="container-page -mt-20 relative z-10">
        <div className="bg-card rounded-3xl shadow-elegant border border-border p-8 md:p-12 grid grid-cols-2 md:grid-cols-4 md:divide-x divide-border gap-6">
          {stats.map((s) => (
            <div key={s.l} className="text-center md:px-4">
              <div className="font-serif text-4xl md:text-5xl font-bold text-primary">
                {s.n.replace("+", "")}<span className="text-accent">+</span>
              </div>
              <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURE BENTO */}
      <section className="container-page pt-28 pb-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Why Brunda Traders</p>
            <h2 className="text-4xl md:text-6xl font-bold leading-[1.05] text-balance">
              Quality you can trust,<br />from <span className="font-display text-accent">seed to sack</span>
            </h2>
          </div>
          <p className="max-w-sm text-muted-foreground text-lg leading-relaxed">
            We control the entire supply chain so every grain meets our standards for taste, aroma, and texture.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Hero bento tile */}
          <div className="md:col-span-3 md:row-span-2 bg-gradient-forest text-primary-foreground rounded-3xl p-10 flex flex-col justify-between overflow-hidden relative group">
            <div className="relative z-10">
              <div className="h-14 w-14 rounded-2xl bg-background/10 backdrop-blur flex items-center justify-center mb-8 border border-background/15">
                <Sprout className="h-7 w-7 text-secondary" />
              </div>
              <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4 leading-tight">Direct Farm Procurement</h3>
              <p className="text-background/75 text-base leading-relaxed max-w-md">
                We work side-by-side with local farmers — ethical sourcing, peak-harvest quality, and full traceability in every batch.
              </p>
            </div>
            <div className="mt-10 h-44 rounded-2xl overflow-hidden border border-background/10">
              <img src={grains} alt="" loading="lazy" className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-smooth" />
            </div>
          </div>

          {/* small tiles */}
          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FeatureTile icon={Factory} title="Our Own Rice Mill" text="End-to-end milling, polishing, and grading in our modern facility." />
            <FeatureTile icon={ShieldCheck} title="Premium Quality" text="Every batch hand-inspected and quality-tested before packaging." tone="accent" />
            <FeatureTile icon={Truck} title="Fast Delivery" text="Reliable dispatch across Karnataka and pan-India for bulk orders." />
            <FeatureTile icon={Package} title="Bulk & Retail" text="Wholesale partnerships and home-friendly retail packs." tone="gold" />
          </div>

          {/* wide tile */}
          <div className="md:col-span-6 bg-card border border-border rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="shrink-0 h-16 w-16 rounded-2xl bg-secondary/40 flex items-center justify-center">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif text-2xl font-bold mb-1">Trusted by 5000+ families & 150+ wholesale partners</h3>
              <p className="text-muted-foreground">Long-standing relationships built on quality, transparency, and on-time delivery.</p>
            </div>
            <Link to="/about" className="inline-flex items-center gap-2 text-primary font-semibold whitespace-nowrap hover:gap-3 transition-all">
              Our Story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS BENTO */}
      <section className="bg-cream/60 border-y border-border">
        <div className="container-page py-24">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Curated Selection</p>
              <h2 className="text-4xl md:text-5xl font-bold">Premium rice <span className="font-display text-accent">varieties</span></h2>
            </div>
            <Link to="/products" className="group inline-flex items-center gap-3 text-primary font-bold">
              View all collection
              <span className="h-9 w-9 rounded-full border border-border bg-card flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-smooth">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          {featured.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Hero product */}
              <article className="md:col-span-7 group bg-card rounded-3xl overflow-hidden border border-border shadow-soft hover:shadow-elegant transition-smooth">
                <div className="flex flex-col lg:flex-row h-full">
                  <div className="lg:w-1/2 p-10 flex flex-col justify-center">
                    <div className="flex gap-2 mb-5">
                      <span className="px-3 py-1 bg-secondary/40 text-primary text-[10px] font-bold uppercase tracking-widest rounded-full">Bestseller</span>
                      <span className="px-3 py-1 bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest rounded-full">{featured[0].weight_kg} kg</span>
                    </div>
                    <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4 leading-tight">{featured[0].name}</h3>
                    <p className="text-muted-foreground leading-relaxed mb-8">Exceptional aroma and texture. A staple of every South Indian kitchen, milled in our own facility.</p>
                    <div className="flex items-center gap-5">
                      <span className="font-serif text-3xl font-bold text-primary">{inr(featured[0].price_inr)}</span>
                      <button
                        onClick={() => { add({ slug: featured[0].slug, name: featured[0].name, weight_kg: featured[0].weight_kg, price_inr: featured[0].price_inr, image: productImages[featured[0].slug] }); toast.success(`${featured[0].name} added to cart`); }}
                        className="px-7 py-3.5 bg-primary text-primary-foreground font-bold rounded-full hover:bg-primary-glow transition-smooth"
                      >Quick Add</button>
                    </div>
                  </div>
                  <div className="lg:w-1/2 bg-cream relative flex items-center justify-center overflow-hidden min-h-[280px]">
                    <img src={productImages[featured[0].slug]} alt={featured[0].name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                  </div>
                </div>
              </article>

              {/* Side card */}
              {featured[1] && (
                <article className="md:col-span-5 group bg-card rounded-3xl overflow-hidden border border-border shadow-soft hover:shadow-elegant transition-smooth flex flex-col">
                  <div className="aspect-[4/3] overflow-hidden bg-cream">
                    <img src={productImages[featured[1].slug]} alt={featured[1].name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                  </div>
                  <div className="p-7 flex-1 flex flex-col">
                    <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-muted-foreground mb-2">{featured[1].weight_kg} kg • {featured[1].category}</div>
                    <h3 className="font-serif text-2xl font-bold mb-5 leading-snug">{featured[1].name}</h3>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="font-serif text-2xl font-bold text-primary">{inr(featured[1].price_inr)}</span>
                      <button
                        onClick={() => { add({ slug: featured[1].slug, name: featured[1].name, weight_kg: featured[1].weight_kg, price_inr: featured[1].price_inr, image: productImages[featured[1].slug] }); toast.success(`${featured[1].name} added to cart`); }}
                        className="h-11 w-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary-glow transition-smooth"
                        aria-label="Add to cart"
                      ><Plus className="h-5 w-5" /></button>
                    </div>
                  </div>
                </article>
              )}

              {/* Small product cards */}
              {featured.slice(2, 4).map((p) => (
                <article key={p.slug} className="md:col-span-3 group bg-card rounded-3xl overflow-hidden border border-border shadow-soft hover:shadow-elegant transition-smooth flex flex-col">
                  <div className="aspect-[5/4] overflow-hidden bg-cream">
                    <img src={productImages[p.slug]} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-muted-foreground mb-1">{p.weight_kg} kg • {p.category}</div>
                    <h3 className="font-serif text-lg font-bold leading-snug mb-4">{p.name}</h3>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="font-serif text-xl font-bold text-primary">{inr(p.price_inr)}</span>
                      <button
                        onClick={() => { add({ slug: p.slug, name: p.name, weight_kg: p.weight_kg, price_inr: p.price_inr, image: productImages[p.slug] }); toast.success(`${p.name} added to cart`); }}
                        className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary-glow transition-smooth"
                        aria-label="Add to cart"
                      ><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              ))}

              {/* Featured 5 wide if exists */}
              {featured[4] && (
                <article className="md:col-span-6 group bg-card rounded-3xl overflow-hidden border border-border shadow-soft hover:shadow-elegant transition-smooth flex">
                  <div className="w-2/5 overflow-hidden bg-cream">
                    <img src={productImages[featured[4].slug]} alt={featured[4].name} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-center">
                    <h3 className="font-serif text-xl font-bold mb-2">{featured[4].name}</h3>
                    <span className="font-serif text-xl font-bold text-primary">{inr(featured[4].price_inr)}</span>
                  </div>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      {/* MILL EDITORIAL */}
      <section className="container-page py-28 grid lg:grid-cols-12 gap-16 lg:gap-20 items-center">
        <div className="lg:col-span-6 relative">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-elegant">
            <img src={mill} alt="Modern rice mill interior" loading="lazy" width={1280} height={1600} className="w-full h-full object-cover" />
          </div>
          <div className="hidden md:block absolute -bottom-10 -right-10 w-2/3 p-3 bg-card rounded-3xl shadow-elegant border border-border">
            <div className="aspect-video rounded-2xl overflow-hidden">
              <img src={grains} alt="" loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-8">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-5">The Process</p>
          <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-[1.05] text-balance">
            Modern milling,<br /><span className="font-display text-accent">traditional</span> values
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl">
            From procurement to packaging, every step happens under one roof. Cleaning, drying, milling, grading, polishing, and quality inspection — controlled by us, trusted by you.
          </p>

          <div className="grid grid-cols-2 gap-8 mb-10 max-w-md">
            <div>
              <div className="font-serif text-4xl font-bold text-primary mb-1">99.8<span className="text-accent">%</span></div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Purity Rate</div>
            </div>
            <div>
              <div className="font-serif text-4xl font-bold text-primary mb-1">Zero</div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Added Preservatives</div>
            </div>
          </div>

          <Link to="/processing" className="group inline-flex items-center gap-4">
            <span className="font-bold text-primary border-b-2 border-primary pb-1">Explore our infrastructure</span>
            <span className="h-11 w-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center group-hover:bg-accent transition-smooth">
              <ArrowRight className="h-5 w-5" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

function FeatureTile({ icon: Icon, title, text, tone = "default" }: { icon: typeof Sprout; title: string; text: string; tone?: "default" | "accent" | "gold" }) {
  const styles =
    tone === "accent"
      ? "bg-accent text-accent-foreground border-transparent"
      : tone === "gold"
      ? "bg-gradient-gold text-gold-foreground border-transparent"
      : "bg-card text-foreground border-border";
  const iconWrap =
    tone === "default" ? "bg-secondary/40 text-primary" : "bg-background/15 text-current backdrop-blur";
  return (
    <div className={`p-7 rounded-3xl border ${styles} flex flex-col justify-between min-h-[200px] hover-lift`}>
      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-6 ${iconWrap}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h4 className="font-serif text-xl font-bold mb-2">{title}</h4>
        <p className={`text-sm leading-relaxed ${tone === "default" ? "text-muted-foreground" : "opacity-85"}`}>{text}</p>
      </div>
    </div>
  );
}

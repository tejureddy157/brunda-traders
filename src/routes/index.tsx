import { createFileRoute, Link } from "@tanstack/react-router";
import { Sprout, Factory, ShieldCheck, Truck, Package, Users, ArrowRight } from "lucide-react";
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

const features = [
  { icon: Sprout, title: "Direct Farm Procurement", text: "We source paddy directly from trusted farmers — no middlemen, fresher harvest." },
  { icon: Factory, title: "Our Own Rice Mill", text: "End-to-end milling, polishing, and grading in our modern facility." },
  { icon: ShieldCheck, title: "Premium Quality", text: "Every batch hand-inspected and quality-tested before packaging." },
  { icon: Truck, title: "Fast Delivery", text: "Reliable dispatch across Karnataka and pan-India for bulk orders." },
  { icon: Package, title: "Bulk & Retail", text: "Wholesale partnerships and home-friendly retail packs." },
  { icon: Users, title: "Trusted Customers", text: "Long-standing relationships built on quality and transparency." },
];

const stats = [
  { n: "20+", l: "Years of Experience" },
  { n: "10K+", l: "Tons Processed" },
  { n: "5000+", l: "Happy Customers" },
  { n: "150+", l: "Wholesale Partners" },
];

function Home() {
  const { add } = useCart();
  const featured = fallbackProducts.filter((p) => p.featured).slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[88vh] min-h-[600px] overflow-hidden">
        <img src={hero} alt="Golden rice paddy field at sunset" className="absolute inset-0 w-full h-full object-cover animate-kenburns" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative container-page h-full flex flex-col justify-center max-w-3xl">
          <span className="inline-block w-fit bg-gold/95 text-gold-foreground px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-5 animate-fade-in-up">From Our Fields, To Your Family</span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-background text-balance leading-[1.05] animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Farm Fresh Rice<br />Directly From Our Fields
          </h1>
          <p className="mt-6 text-lg md:text-xl text-background/90 max-w-2xl text-balance animate-fade-in-up" style={{ animationDelay: "0.25s" }}>
            Trusted wholesale & retail rice suppliers with our own rice milling infrastructure.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            <Link to="/products" className="inline-flex items-center gap-2 bg-gradient-gold text-gold-foreground font-semibold px-8 py-4 rounded-md shadow-gold hover:scale-105 transition-smooth">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-background/10 backdrop-blur border border-background/30 text-background font-semibold px-8 py-4 rounded-md hover:bg-background/20 transition-smooth">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-gradient-cream border-y border-border">
        <div className="container-page py-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.l} className="text-center">
              <div className="font-serif text-4xl md:text-5xl font-bold text-primary">{s.n}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="container-page py-24">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Why Brunda Traders</p>
          <h2 className="text-3xl md:text-5xl font-bold text-balance">Quality you can trust, from seed to sack</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="p-8 rounded-2xl border border-border bg-card hover-lift">
              <div className="h-12 w-12 rounded-xl bg-gradient-gold flex items-center justify-center mb-5 shadow-gold">
                <f.icon className="h-6 w-6 text-gold-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-gradient-cream">
        <div className="container-page py-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Featured Products</p>
              <h2 className="text-3xl md:text-5xl font-bold">Premium rice varieties</h2>
            </div>
            <Link to="/products" className="text-primary font-semibold inline-flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <div key={p.slug} className="bg-card rounded-2xl overflow-hidden border border-border hover-lift group">
                <div className="aspect-square overflow-hidden bg-cream">
                  <img src={productImages[p.slug]} alt={p.name} loading="lazy" width={400} height={400} className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                </div>
                <div className="p-5">
                  <div className="text-xs text-muted-foreground mb-1">{p.weight_kg} kg • {p.category}</div>
                  <h3 className="font-semibold text-lg leading-snug mb-2">{p.name}</h3>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-serif text-2xl font-bold text-primary">{inr(p.price_inr)}</span>
                    <button onClick={() => { add({ slug: p.slug, name: p.name, weight_kg: p.weight_kg, price_inr: p.price_inr, image: productImages[p.slug] }); toast.success(`${p.name} added to cart`); }} className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-smooth">Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MILL CTA */}
      <section className="container-page py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative">
          <img src={mill} alt="Modern rice mill interior" loading="lazy" width={1280} height={896} className="rounded-2xl shadow-elegant" />
          <img src={grains} alt="" loading="lazy" width={300} height={200} className="hidden md:block absolute -bottom-8 -right-8 w-56 rounded-xl shadow-elegant border-4 border-background" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Our Rice Mill</p>
          <h2 className="text-3xl md:text-5xl font-bold mb-5 text-balance">Modern milling, traditional values</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-6">
            From procurement to packaging, every step happens under one roof. Cleaning, drying, milling, grading, polishing, and quality inspection — controlled by us, trusted by you.
          </p>
          <Link to="/processing" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-md hover:bg-primary/90 transition-smooth">
            See Our Process <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

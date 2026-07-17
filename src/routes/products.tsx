import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ShoppingCart, Star } from "lucide-react";
import { fallbackProducts, productImages } from "@/lib/products";
import { inr, useCart } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Rice Products — M/s Brunda Traders" },
      { name: "description", content: "Bullet Brand, Brunda Bullet, Life Line, Brunda Gold — premium Sona Masoori and Kolam Jeera rice packs." },
      { property: "og:title", content: "Rice Products — M/s Brunda Traders" },
      { property: "og:description", content: "Browse our premium rice brands. Wholesale and retail packs from 5 kg to 50 kg." },
    ],
  }),
  component: Products,
});

const categories = ["All", "Sona Masoori Rice", "Kolam Jeera Rice"] as const;

function Products() {
  const { add } = useCart();
  const [cat, setCat] = useState<(typeof categories)[number]>("All");
  const [q, setQ] = useState("");
  const items = useMemo(() => fallbackProducts.filter((p) =>
    (cat === "All" || p.category === cat) &&
    (q === "" || p.name.toLowerCase().includes(q.toLowerCase()) || p.tagline.toLowerCase().includes(q.toLowerCase()))
  ), [cat, q]);

  return (
    <div>
      <section className="bg-gradient-forest text-primary-foreground py-20">
        <div className="container-page">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-3">Our Catalog</p>
          <h1 className="font-serif text-4xl md:text-6xl font-bold">Premium Rice Brands</h1>
          <p className="mt-4 text-lg text-background/80 max-w-2xl">Farm-fresh Sona Masoori and Kolam Jeera rice — milled in our own facility, packed with care.</p>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rice…" className="w-full pl-10 pr-4 py-2.5 rounded-full border border-input bg-background text-sm" />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-sm font-medium transition-smooth ${cat === c ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent hover:text-accent-foreground"}`}>{c}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => {
            const save = p.mrp_inr - p.price_inr;
            const off = Math.round((save / p.mrp_inr) * 100);
            return (
              <article key={p.slug} className="bg-card rounded-3xl overflow-hidden border border-border hover-lift flex flex-col">
                <div className="relative aspect-square bg-cream overflow-hidden">
                  <img src={productImages[p.slug]} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 bg-gradient-gold text-gold-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">{p.badge}</span>
                  <span className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-[11px] font-bold px-2.5 py-1 rounded-full">-{off}%</span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-serif text-xl font-bold">{p.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.tagline}</p>
                  <div className="flex items-center gap-1 mt-2 text-gold">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                    <span className="text-xs text-muted-foreground ml-1">({p.rating})</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.features.map((f) => <span key={f} className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary/50 text-primary">{f}</span>)}
                  </div>
                  <div className="mt-4 text-xs text-muted-foreground">Net Weight: <b className="text-foreground">{p.weight_kg} kg</b></div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-serif text-2xl font-bold text-primary">{inr(p.price_inr)}</span>
                    <span className="text-sm text-muted-foreground line-through">{inr(p.mrp_inr)}</span>
                  </div>
                  <button onClick={() => { add({ slug: p.slug, name: p.name, weight_kg: p.weight_kg, price_inr: p.price_inr, image: productImages[p.slug] }); toast.success(`${p.name} added`); }} className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3 rounded-full hover:bg-primary-glow transition-smooth">
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {items.length === 0 && <p className="text-center text-muted-foreground py-20">No products match your search.</p>}
      </section>
    </div>
  );
}

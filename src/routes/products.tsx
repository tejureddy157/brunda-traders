import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ShoppingCart, Star } from "lucide-react";
import type { YprProduct } from "@/lib/products";
import { useCatalog, imageFor } from "@/lib/catalog";
import { variantsFor, perKg } from "@/lib/variants";
import { inr, useCart } from "@/lib/cart";
import { ProductShot } from "@/components/site/ProductShot";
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
  const { products, variants } = useCatalog();
  const items = useMemo(() => products.filter((p) =>
    (cat === "All" || p.category === cat) &&
    (q === "" || p.name.toLowerCase().includes(q.toLowerCase()) || p.tagline.toLowerCase().includes(q.toLowerCase()))
  ), [products, cat, q]);

  return (
    <div>
      <section className="relative bg-gradient-forest text-primary-foreground py-8 md:py-10 overflow-hidden">
        <div aria-hidden className="absolute inset-0 rice-pattern opacity-60 pointer-events-none" />

        <div className="container-page">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-3">Our Catalog</p>
          <h1 className="font-serif text-3xl md:text-5xl font-bold">Premium Rice Brands</h1>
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
          {items.map((p) => <ProductCard key={p.slug} p={p} variants={variants} />)}
        </div>

        {items.length === 0 && <p className="text-center text-muted-foreground py-20">No products match your search.</p>}
      </section>
    </div>
  );
}

function ProductCard({ p, variants }: { p: YprProduct; variants: Record<string, import("@/lib/variants").PackVariant[]> }) {
  const { add } = useCart();
  const options = variantsFor(variants, p);
  const [kg, setKg] = useState<number>(26);
  const variant = options.find((o) => o.weight_kg === kg) ?? options[options.length - 1];
  const save = variant.mrp_inr - variant.price_inr;
  const off = Math.round((save / variant.mrp_inr) * 100);
  const cartSlug = `${p.slug}-${variant.weight_kg}kg`;
  return (
    <article className="card-luxe bg-card rounded-3xl overflow-hidden border border-border flex flex-col group">
      <div className="relative aspect-square overflow-hidden">
        <ProductShot src={imageFor(p)} alt={p.name} className="absolute inset-0" />
        <span className="absolute top-3 left-3 z-10 bg-gradient-gold text-gold-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">{p.badge}</span>
        <span className="absolute top-3 right-3 z-10 bg-destructive text-destructive-foreground text-[11px] font-bold px-2.5 py-1 rounded-full">-{off}%</span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-xl font-bold">{p.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.tagline}</p>
        <div className="flex items-center gap-1 mt-2 text-gold">
          {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          <span className="text-xs text-muted-foreground ml-1">({p.rating})</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.features.slice(0, 3).map((f) => <span key={f} className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary/50 text-primary">{f}</span>)}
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
        </div>
        <div className="text-[11px] text-muted-foreground">≈ ₹{perKg(variant)}/kg</div>
        <button
          onClick={() => {
            add({ slug: cartSlug, name: `${p.name} (${variant.weight_kg} kg)`, weight_kg: variant.weight_kg, price_inr: variant.price_inr, image: imageFor(p) });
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


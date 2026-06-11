import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Heart, Search } from "lucide-react";
import { fallbackProducts, productImages } from "@/lib/products";
import { inr, useCart } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Rice Products — M/s Brunda Traders" },
      { name: "description", content: "Browse premium Sona Masuri, Basmati, Steam, Raw, Idli and Broken rice. Wholesale and retail packs." },
      { property: "og:url", content: "/products" },
    ],
    links: [{ rel: "canonical", href: "/products" }],
  }),
  component: Products,
});

const categories = ["All", "Sona Masuri", "Basmati", "Steam Rice", "Raw Rice", "Broken Rice"];

function Products() {
  const { add, wishlist, toggleWish } = useCart();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  const items = useMemo(() => fallbackProducts.filter((p) =>
    (cat === "All" || p.category === cat) &&
    (q === "" || p.name.toLowerCase().includes(q.toLowerCase()))
  ), [cat, q]);

  return (
    <div>
      <section className="bg-gradient-cream border-b border-border">
        <div className="container-page py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Our Catalog</p>
          <h1 className="text-4xl md:text-6xl font-bold">Premium Rice Products</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl">From wholesale bags to family packs — milled in our own facility, packed with care.</p>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rice..." className="w-full pl-10 pr-4 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-sm font-medium transition-smooth ${cat === c ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"}`}>{c}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => {
            const wished = wishlist.includes(p.slug);
            return (
              <div key={p.slug} className="bg-card rounded-2xl overflow-hidden border border-border hover-lift group flex flex-col">
                <div className="relative aspect-square overflow-hidden bg-cream">
                  <img src={productImages[p.slug]} alt={p.name} loading="lazy" width={400} height={400} className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                  <button onClick={() => toggleWish(p.slug)} aria-label="Wishlist" className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow-soft hover:scale-110 transition-smooth">
                    <Heart className={`h-4 w-4 ${wished ? "fill-destructive text-destructive" : "text-foreground"}`} />
                  </button>
                  {p.featured && <span className="absolute top-3 left-3 bg-gold text-gold-foreground text-xs font-bold px-2 py-1 rounded">Featured</span>}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="text-xs text-muted-foreground mb-1">{p.weight_kg} kg • {p.category}</div>
                  <h3 className="font-semibold text-lg leading-snug mb-2">{p.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{p.description}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="font-serif text-2xl font-bold text-primary">{inr(p.price_inr)}</span>
                    <button onClick={() => { add({ slug: p.slug, name: p.name, weight_kg: p.weight_kg, price_inr: p.price_inr, image: productImages[p.slug] }); toast.success(`${p.name} added`); }} className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-smooth">Add to Cart</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {items.length === 0 && <p className="text-center text-muted-foreground py-20">No products match your search.</p>}
      </section>
    </div>
  );
}

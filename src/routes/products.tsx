import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ShoppingCart, Star } from "lucide-react";
import { fallbackProducts, productImages, WEIGHT_OPTIONS, getVariantPrice, type WeightOption } from "@/lib/products";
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
          {items.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>

        {items.length === 0 && <p className="text-center text-muted-foreground py-20">No products match your search.</p>}
      </section>
    </div>
  );
}

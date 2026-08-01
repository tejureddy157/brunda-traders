import { useState } from "react";
import { Star, ShoppingCart, MessageCircle } from "lucide-react";
import { fallbackProducts, productImages, type YprProduct } from "@/lib/products";
import { useVariantMap, variantsFor, perKg } from "@/lib/variants";
import { inr, useCart } from "@/lib/cart";
import { toast } from "sonner";

const VARIETY: Record<string, string> = {
  "bullet-brand-26kg": "Kolam Jeera · Steam Rice",
  "brunda-bullet-25kg": "Kolam Jeera · Raw Rice",
  "life-line-26kg": "Sona Masoori · Steam Rice",
  "brunda-gold-26kg": "Sona Masoori · Boiled Rice",
};

function Display3D({ p }: { p: YprProduct }) {
  const { add } = useCart();
  const map = useVariantMap();
  const options = variantsFor(map, p);
  const [kg, setKg] = useState<number>(26);
  const variant = options.find((o) => o.weight_kg === kg) ?? options[options.length - 1];
  const off = Math.round(((variant.mrp_inr - variant.price_inr) / variant.mrp_inr) * 100);
  const wa = `https://wa.me/919071108591?text=${encodeURIComponent(`Hello Brunda Traders, I would like an enquiry for ${p.name} (${variant.weight_kg} kg) — ${inr(variant.price_inr)}.`)}`;

  return (
    <article className="product-3d group">
      <div className="product-3d-inner glass-card rounded-[2rem] p-6 flex flex-col h-full">
        <div className="relative flex items-center justify-center h-56 mb-4" style={{ perspective: "900px" }}>
          <div className="absolute w-40 h-40 rounded-full bg-gold/25 blur-2xl" />
          <img
            src={productImages[p.slug]}
            alt={`${p.name} rice bag`}
            loading="lazy"
            className="product-3d-bag relative max-h-56 object-contain drop-shadow-[0_28px_36px_rgba(20,60,30,0.4)]"
          />
          <span className="absolute top-0 left-0 bg-gradient-gold text-gold-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">{p.badge}</span>
          <span className="absolute top-0 right-0 bg-destructive text-destructive-foreground text-[11px] font-bold px-2.5 py-1 rounded-full">-{off}%</span>
          <div className="absolute bottom-0 w-32 h-4 rounded-[50%] bg-primary/20 blur-md" />
        </div>

        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">{VARIETY[p.slug] ?? p.category}</p>
        <h3 className="font-serif text-xl font-bold mt-1">{p.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.description}</p>

        <div className="flex items-center gap-1 mt-2 text-gold">
          {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          <span className="text-xs text-muted-foreground ml-1">({p.rating})</span>
        </div>

        <div className="mt-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Weight</div>
          <div className="grid grid-cols-3 gap-1.5">
            {options.map((o) => (
              <button
                key={o.weight_kg}
                onClick={() => setKg(o.weight_kg)}
                className={`py-2 rounded-xl text-xs font-bold border transition-smooth ${variant.weight_kg === o.weight_kg ? "bg-primary text-primary-foreground border-primary shadow-soft" : "bg-background/70 border-border hover:border-primary/60 text-foreground"}`}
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

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              add({ slug: `${p.slug}-${variant.weight_kg}kg`, name: `${p.name} (${variant.weight_kg} kg)`, weight_kg: variant.weight_kg, price_inr: variant.price_inr, image: productImages[p.slug] });
              toast.success(`${p.name} ${variant.weight_kg}kg added to cart`);
            }}
            className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3 rounded-full hover:bg-primary-glow transition-smooth text-sm"
          >
            <ShoppingCart className="h-4 w-4" /> Add
          </button>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-gold text-gold-foreground font-bold py-3 rounded-full hover:scale-[1.03] transition-smooth text-sm"
          >
            <MessageCircle className="h-4 w-4" /> Enquiry
          </a>
        </div>
      </div>
    </article>
  );
}

export function Products3D() {
  return (
    <section id="products" className="relative container-page py-24 md:py-32">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-accent mb-4">Our Products</p>
        <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Premium Rice Varieties</h2>
        <p className="mt-5 text-lg text-foreground/70">
          Sona Masoori, Kolam Jeera, Steam, Raw and Boiled rice — milled at <b>Padmavathi Rice Industries, Ballari</b> and packed fresh.
        </p>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {fallbackProducts.map((p) => <Display3D key={p.slug} p={p} />)}
      </div>
    </section>
  );
}

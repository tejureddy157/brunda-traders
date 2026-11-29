import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { YprProduct } from "@/lib/products";
import type { PackVariant } from "@/lib/variants";
import { imageFor } from "@/lib/catalog";
import { inr, useCart } from "@/lib/cart";
import { discountPercent, perKgPrice } from "@/lib/product-listing";
import { ProductShot } from "@/components/site/ProductShot";

export function addVariantToCart(add: ReturnType<typeof useCart>["add"], p: YprProduct, v: PackVariant, qty = 1) {
  for (let i = 0; i < qty; i++) {
    add({ product_slug: p.slug, slug: `${p.slug}-${v.weight_kg}kg`, name: `${p.name} (${v.weight_kg} kg)`, weight_kg: v.weight_kg, price_inr: v.price_inr, image: imageFor(p) });
  }
  toast.success(`${p.name} ${v.weight_kg} kg added to cart`);
}

export function ProductCard({ p, options, onOpen, index }: { p: YprProduct; options: PackVariant[]; onOpen: () => void; index: number }) {
  const { add } = useCart();
  const v = [...options].sort((a, b) => b.weight_kg - a.weight_kg)[0];
  const off = discountPercent(v);
  const kg = perKgPrice(v);
  const out = !p.in_stock;
  return (
    <article
      className="product-card group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-gold/30 bg-card shadow-soft"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <button type="button" onClick={onOpen} aria-label={`View ${p.name}`} className="absolute inset-0 z-0 rounded-[20px] focus-visible:outline-2 focus-visible:outline-ring" />
      <div className="pointer-events-none relative aspect-square bg-gradient-to-b from-secondary/30 to-card">
        <ProductShot src={imageFor(p)} alt={p.name} className="absolute inset-0 product-card-img" />
        <div className="absolute left-3 top-3 z-20 flex flex-col gap-1.5">
          {p.featured && <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">Featured</span>}
          {out && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Out of stock</span>}
        </div>
        {off && <span className="absolute right-3 top-3 z-20 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-gold-foreground">-{off}%</span>}
      </div>
      <div className="pointer-events-none relative flex flex-1 flex-col p-4">
        <h3 className="font-serif text-lg font-semibold leading-snug text-foreground line-clamp-2 min-h-[2.8rem]">{p.name}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{p.category}</p>
        <p className="mt-2 text-[11px] font-medium text-muted-foreground line-clamp-1">
          {options.map((o) => `${o.weight_kg} kg`).join(" · ")}
        </p>
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-primary">{inr(v.price_inr)}</span>
            {off && <span className="text-sm text-muted-foreground line-through">{inr(v.mrp_inr)}</span>}
          </div>
          <div className="h-4 text-[11px] text-muted-foreground">{kg ? `${inr(kg)}/kg · ${v.weight_kg} kg pack` : ""}</div>
          <button
            type="button"
            disabled={out}
            onClick={() => addVariantToCart(add, p, v)}
            className="pointer-events-auto relative z-10 mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition hover:bg-primary-glow active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ShoppingCart className="h-4 w-4" /> {out ? "Out of stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[20px] border border-gold/20 bg-card">
      <div className="aspect-square animate-pulse bg-secondary/60" />
      <div className="space-y-2 p-4">
        <div className="h-5 w-3/4 animate-pulse rounded bg-secondary" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-secondary" />
        <div className="h-10 animate-pulse rounded-full bg-secondary" />
      </div>
    </div>
  );
}

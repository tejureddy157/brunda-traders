import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { YprProduct } from "@/lib/products";
import type { PackVariant } from "@/lib/variants";
import { imageFor } from "@/lib/catalog";
import { inr, useCart } from "@/lib/cart";
import { discountPercent, perKgPrice } from "@/lib/product-listing";
import { ProductShot } from "@/components/site/ProductShot";
import { addVariantToCart } from "./ProductCard";

export function ProductDetails({ p, options, onClose }: { p: YprProduct | null; options: PackVariant[]; onClose: () => void }) {
  const { add } = useCart();
  const sorted = [...options].sort((a, b) => a.weight_kg - b.weight_kg);
  const [kg, setKg] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  useEffect(() => { setKg(sorted.length ? sorted[sorted.length - 1].weight_kg : null); setQty(1); }, [p?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const v = sorted.find((o) => o.weight_kg === kg) ?? sorted[sorted.length - 1];
  const off = v ? discountPercent(v) : null;
  const perKg = v ? perKgPrice(v) : null;

  return (
    <Dialog open={!!p} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden rounded-[22px] border-gold/30 bg-card p-0 max-h-[92vh] overflow-y-auto">
        {p && v && (
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[4/5] bg-secondary/40"><ProductShot src={imageFor(p)} alt={p.name} className="absolute inset-0" /></div>
            <div className="flex flex-col p-6">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">{p.category}</p>
              <DialogTitle className="mt-1 font-serif text-2xl font-semibold text-foreground">{p.name}</DialogTitle>
              <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description || p.tagline}</DialogDescription>
              <div className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Pack size</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {sorted.map((o) => (
                  <button key={o.weight_kg} type="button" onClick={() => setKg(o.weight_kg)} aria-pressed={o.weight_kg === v.weight_kg}
                    className={`h-10 min-w-16 rounded-full border px-4 text-sm font-semibold transition ${o.weight_kg === v.weight_kg ? "border-primary bg-primary text-primary-foreground" : "border-gold/30 bg-secondary/60 text-foreground hover:border-primary/50"}`}>
                    {o.weight_kg} kg
                  </button>
                ))}
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary">{inr(v.price_inr)}</span>
                {off && <><span className="text-muted-foreground line-through">{inr(v.mrp_inr)}</span><span className="text-sm font-semibold text-gold">-{off}%</span></>}
              </div>
              {perKg && <p className="text-xs text-muted-foreground">{inr(perKg)} per kg</p>}
              <p className={`mt-2 text-sm font-medium ${p.in_stock ? "text-primary" : "text-destructive"}`}>{p.in_stock ? "In stock" : "Currently out of stock"}</p>
              <div className="mt-auto flex items-center gap-3 pt-6">
                <div className="flex h-11 items-center rounded-full border border-gold/30">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center"><Minus className="h-4 w-4" /></button>
                  <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))} className="grid h-11 w-11 place-items-center"><Plus className="h-4 w-4" /></button>
                </div>
                <button type="button" disabled={!p.in_stock} onClick={() => { addVariantToCart(add, p, v, qty); onClose(); }}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground transition hover:bg-primary-glow active:scale-[0.98] disabled:opacity-50">
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

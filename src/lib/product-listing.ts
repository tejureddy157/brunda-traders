import type { YprProduct } from "@/lib/products";
import type { PackVariant } from "@/lib/variants";

export type SortKey = "featured" | "price-asc" | "price-desc" | "name";

/** Real discount percent, or null when there is no genuine higher original price. */
export function discountPercent(v: Pick<PackVariant, "price_inr" | "mrp_inr">): number | null {
  if (!(v.mrp_inr > v.price_inr) || v.price_inr <= 0) return null;
  const pct = Math.round(((v.mrp_inr - v.price_inr) / v.mrp_inr) * 100);
  return pct >= 1 ? pct : null;
}

export function perKgPrice(v: Pick<PackVariant, "price_inr" | "weight_kg">): number | null {
  return v.weight_kg > 0 ? Math.round(v.price_inr / v.weight_kg) : null;
}

export function categoriesOf(products: YprProduct[]): string[] {
  return Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort();
}

export function fromPrice(variants: PackVariant[]): number {
  return variants.length ? Math.min(...variants.map((v) => v.price_inr)) : 0;
}

export function filterAndSort(
  products: YprProduct[],
  variants: (p: YprProduct) => PackVariant[],
  opts: { query: string; category: string; sort: SortKey },
): YprProduct[] {
  const q = opts.query.trim().toLowerCase();
  const list = products.filter((p) => {
    if (opts.category !== "All" && p.category !== opts.category) return false;
    if (!q) return true;
    const hay = [p.name, p.category, p.tagline, p.description, ...variants(p).map((v) => `${v.weight_kg}kg ${v.weight_kg} kg`)]
      .join(" ").toLowerCase();
    return hay.includes(q);
  });
  const price = (p: YprProduct) => fromPrice(variants(p));
  return [...list].sort((a, b) => {
    switch (opts.sort) {
      case "price-asc": return price(a) - price(b);
      case "price-desc": return price(b) - price(a);
      case "name": return a.name.localeCompare(b.name);
      default: return Number(!!b.featured) - Number(!!a.featured);
    }
  });
}

import { WEIGHT_OPTIONS, getVariantPrice, type YprProduct } from "@/lib/products";

export type PackVariant = {
  id?: string;
  product_slug: string;
  weight_kg: number;
  price_inr: number;
  mrp_inr: number;
  active?: boolean;
  sort_order?: number;
};

export function fallbackVariants(p: YprProduct): PackVariant[] {
  return WEIGHT_OPTIONS.map((w, i) => {
    const v = getVariantPrice(p, w);
    return { product_slug: p.slug, weight_kg: w, price_inr: v.price, mrp_inr: v.mrp, sort_order: i };
  });
}

export function variantsFor(map: Record<string, PackVariant[]>, p: YprProduct): PackVariant[] {
  const rows = map[p.slug];
  return rows && rows.length ? rows : fallbackVariants(p);
}

export const perKg = (v: PackVariant) => Math.round(v.price_inr / v.weight_kg);

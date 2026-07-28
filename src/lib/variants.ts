import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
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

/** Loads admin-managed pack sizes for all products, grouped by slug. */
export function useVariantMap() {
  const [map, setMap] = useState<Record<string, PackVariant[]>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("product_variants")
        .select("id, product_slug, weight_kg, price_inr, mrp_inr, active, sort_order")
        .eq("active", true)
        .order("sort_order")
        .order("weight_kg");
      if (cancelled || !data) return;
      const grouped: Record<string, PackVariant[]> = {};
      for (const r of data as PackVariant[]) {
        (grouped[r.product_slug] ??= []).push({
          ...r,
          weight_kg: Number(r.weight_kg),
          price_inr: Number(r.price_inr),
          mrp_inr: Number(r.mrp_inr),
        });
      }
      setMap(grouped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return map;
}

export function variantsFor(map: Record<string, PackVariant[]>, p: YprProduct): PackVariant[] {
  const rows = map[p.slug];
  return rows && rows.length ? rows : fallbackVariants(p);
}

export const perKg = (v: PackVariant) => Math.round(v.price_inr / v.weight_kg);

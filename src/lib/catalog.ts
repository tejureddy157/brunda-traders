import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fallbackProducts, productImages, type YprProduct } from "@/lib/products";
import { fallbackVariants, type PackVariant } from "@/lib/variants";
import cutoutLifeOrange from "@/assets/cutout-life-line-orange.png";
import cutoutLifeGreen from "@/assets/cutout-life-line-green.png";
import cutoutGold from "@/assets/cutout-brunda-gold.png";
import cutoutOutlook from "@/assets/cutout-ypr-outlook.png";

/**
 * Single shared catalog store for the whole storefront.
 *
 * - one network round-trip per page load (not one per product card)
 * - realtime subscriptions on `products` + `product_variants`, so anything the
 *   owner changes in the admin portal (price, photo, new product, stock) shows
 *   up on the website immediately without a refresh.
 */
export type Catalog = {
  products: YprProduct[];
  variants: Record<string, PackVariant[]>;
  loaded: boolean;
  /** Human-readable load failure message, shown with a retry button. */
  error?: string;
};

type DbProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  weight_kg: number;
  price_inr: number;
  featured: boolean;
  in_stock: boolean;
  status: string;
  sort_order: number;
  original_image_url: string | null;
  image_processing_status: string;
};

const seed: Catalog = { products: fallbackProducts, variants: {}, loaded: false };
let snapshot: Catalog = seed;
const listeners = new Set<(c: Catalog) => void>();
let started = false;
let reloadTimer: ReturnType<typeof setTimeout> | undefined;

/** Background-free cutouts for the original catalog photos (which were stored with backdrops). */
const cutouts: Record<string, string> = {
  "life-line-sona-masoori-rice": cutoutLifeOrange,
  "life-line": cutoutLifeGreen,
  "brunda-gold-sona-masoori-rice": cutoutGold,
  "ypr-out-look-sona-masoori-rice": cutoutOutlook,
};

export function imageFor(p: YprProduct): string {
  const uploaded = p.image_url && /^https?:\/\//.test(p.image_url) ? p.image_url : undefined;
  // Approved uploads have a separate source image; prefer their transparent output over legacy cutouts.
  if (uploaded && p.original_image_url && p.image_processing_status === "approved") return uploaded;
  // Preserve earlier converted bags while falling back to bundled cutouts for older opaque photos.
  if (cutouts[p.slug] && !(uploaded && uploaded.includes("/products/3d-"))) return cutouts[p.slug];
  return uploaded ?? productImages[p.slug] ?? p.image_url ?? "";
}

function emit(next: Catalog) {
  snapshot = next;
  listeners.forEach((l) => l(next));
}

function toYpr(row: DbProduct): YprProduct {
  const base = fallbackProducts.find((f) => f.slug === row.slug);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: base?.tagline ?? row.category,
    category: (row.category as YprProduct["category"]) ?? "Sona Masoori Rice",
    description: row.description,
    weight_kg: Number(row.weight_kg) || base?.weight_kg || 26,
    price_inr: Number(row.price_inr) || base?.price_inr || 0,
    mrp_inr: Number(row.price_inr),
    rating: base?.rating ?? 4.8,
    badge: base?.badge ?? (row.featured ? "Featured" : "Premium Quality"),
    features: base?.features ?? ["Fine Quality", "100% Pure", "FSSAI Certified"],
    featured: row.featured,
    in_stock: row.in_stock,
    image_url: row.image_url || base?.image_url,
    original_image_url: row.original_image_url,
    image_processing_status: row.image_processing_status,
  };
}

async function load() {
  const [{ data: prods, error: pErr }, { data: vars }] = await Promise.all([
    supabase
      .from("products")
      .select("id,slug,name,category,description,image_url,weight_kg,price_inr,featured,in_stock,status,sort_order,original_image_url,image_processing_status")
      .eq("status", "active")
      .order("sort_order")
      .order("name"),
    supabase
      .from("product_variants")
      .select("id, product_slug, weight_kg, price_inr, mrp_inr, active, sort_order")
      .eq("active", true)
      .order("sort_order")
      .order("weight_kg"),
  ]);

  if (pErr || !prods) {
    emit({ ...snapshot, loaded: true, error: "We couldn't load the latest products. Please check your connection." });
    return;
  }
  const products = (prods as DbProduct[]).map(toYpr);

  const variants: Record<string, PackVariant[]> = {};
  for (const r of (vars ?? []) as PackVariant[]) {
    (variants[r.product_slug] ??= []).push({
      ...r,
      weight_kg: Number(r.weight_kg),
      price_inr: Number(r.price_inr),
      mrp_inr: Number(r.mrp_inr),
    });
  }

  emit({ products, variants, loaded: true });
}

const OFFLINE = "We couldn't load the latest products. Please check your connection.";
function safeLoad() { return load().catch(() => emit({ ...snapshot, loaded: true, error: OFFLINE })); }

/** Manual retry for a failed load (used by the storefront error banner). */
export async function reloadCatalog() {
  await safeLoad();
}

function scheduleReload() {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => { void safeLoad(); }, 250);
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  void safeLoad();
  supabase
    .channel("catalog-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "products" }, scheduleReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "product_variants" }, scheduleReload)
    .subscribe();
}

/** Shared catalog — safe to call from every card, only fetches once. */
export function useCatalog(): Catalog {
  const [state, setState] = useState<Catalog>(snapshot);

  useEffect(() => {
    listeners.add(setState);
    start();
    setState(snapshot);
    return () => { listeners.delete(setState); };
  }, []);

  return state;
}

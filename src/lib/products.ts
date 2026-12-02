import bulletBrand from "@/assets/bag-bullet-brand.webp";
import brundaBullet from "@/assets/bag-brunda-bullet.webp";
import lifeLine from "@/assets/bag-life-line.webp";
import brundaGold from "@/assets/bag-brunda-gold.webp";

export const productImages: Record<string, string> = {
  "bullet-brand-26kg": bulletBrand,
  "brunda-bullet-25kg": brundaBullet,
  "life-line-26kg": lifeLine,
  "brunda-gold-26kg": brundaGold,
};


export type YprProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: "Kolam Jeera Rice" | "Sona Masoori Rice";
  description: string;
  weight_kg: number;
  price_inr: number;
  mrp_inr: number;
  rating: number;
  badge: string;
  features: string[];
  featured: boolean;
  in_stock: boolean;
  image_url?: string;
  original_image_url?: string | null;
  image_processing_status?: string;
};

export const fallbackProducts: YprProduct[] = [
  {
    id: "p1",
    slug: "bullet-brand-26kg",
    name: "Bullet Brand Premium",
    tagline: "Jai Shree Ram Gold Lachkari Wada Kolam Jeera Rice",
    category: "Kolam Jeera Rice",
    description: "Extra-long grain aged Kolam Jeera rice in the flagship Silver 4D coated pack — the choice of premium households.",
    weight_kg: 26,
    price_inr: 1849,
    mrp_inr: 2100,
    rating: 4.8,
    badge: "New Silver Coated 4D Pack",
    features: ["Rich Aroma", "Fine Quality", "FSSAI Certified", "Silver 4D Pack"],
    featured: true,
    in_stock: true,
  },
  {
    id: "p2",
    slug: "brunda-bullet-25kg",
    name: "Brunda Bullet",
    tagline: "Lachkari Kolam Rice — Jeera Rice",
    category: "Kolam Jeera Rice",
    description: "Value-for-money Lachkari Kolam Jeera rice — perfect grain, everyday price, trusted quality.",
    weight_kg: 25,
    price_inr: 1749,
    mrp_inr: 1999,
    rating: 4.8,
    badge: "Value For Money",
    features: ["Value For Money", "Fine Quality", "Ready To Cook", "Healthy Choice"],
    featured: true,
    in_stock: true,
  },
  {
    id: "p3",
    slug: "life-line-26kg",
    name: "Life Line",
    tagline: "Sona Masoori Rice",
    category: "Sona Masoori Rice",
    description: "Our bestselling Sona Masoori — soft, aromatic, and consistent. A staple in 50,000+ homes across Karnataka.",
    weight_kg: 26,
    price_inr: 1649,
    mrp_inr: 1850,
    rating: 4.8,
    badge: "Bestseller",
    features: ["Rich Aroma", "Original Taste", "100% Pure", "FSSAI Certified"],
    featured: true,
    in_stock: true,
  },
  {
    id: "p4",
    slug: "brunda-gold-26kg",
    name: "Brunda Gold",
    tagline: "Sona Masoori Rice",
    category: "Sona Masoori Rice",
    description: "Premium Sona Masoori with a fine grain and delicate aroma — star-rated for daily meals and celebrations alike.",
    weight_kg: 26,
    price_inr: 1699,
    mrp_inr: 1950,
    rating: 4.8,
    badge: "Premium Quality",
    features: ["Value For Money", "Fine Quality", "Ready To Cook", "Star Rated"],
    featured: true,
    in_stock: true,
  },
];

export type Product = YprProduct;

export const WEIGHT_OPTIONS = [5, 10, 26] as const;
export type WeightOption = (typeof WEIGHT_OPTIONS)[number];

// Bulk gets cheaper per kg — smaller packs carry a small premium.
const WEIGHT_MULTIPLIER: Record<WeightOption, number> = { 5: 1.10, 10: 1.04, 26: 1.00 };

export function getVariantPrice(p: YprProduct, kg: WeightOption) {
  const perKg = p.price_inr / p.weight_kg;
  const mrpPerKg = p.mrp_inr / p.weight_kg;
  const mult = WEIGHT_MULTIPLIER[kg];
  const price = Math.round((perKg * kg * mult) / 5) * 5;
  const mrp = Math.round((mrpPerKg * kg * mult) / 5) * 5;
  return { kg, price, mrp, perKg: Math.round(perKg * mult) };
}


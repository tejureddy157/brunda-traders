import sonaMasuri from "@/assets/product-sona-masuri.jpg";
import basmati from "@/assets/product-basmati.jpg";
import steam from "@/assets/product-steam.jpg";
import raw from "@/assets/product-raw.jpg";
import broken from "@/assets/product-broken.jpg";
import idli from "@/assets/product-idli.jpg";

export const productImages: Record<string, string> = {
  "sona-masuri-25kg": sonaMasuri,
  "sona-masuri-10kg": sonaMasuri,
  "basmati-25kg": basmati,
  "basmati-5kg": basmati,
  "steam-25kg": steam,
  "raw-25kg": raw,
  "broken-25kg": broken,
  "idli-25kg": idli,
};

export const fallbackProducts = [
  { id: "p1", slug: "sona-masuri-25kg", name: "Premium Sona Masuri Rice", category: "Sona Masuri", description: "Aromatic medium-grain rice, soft and perfect for daily meals.", weight_kg: 25, price_inr: 1650, in_stock: true, featured: true },
  { id: "p2", slug: "basmati-25kg", name: "Aged Basmati Long Grain Rice", category: "Basmati", description: "Premium aged long-grain basmati. Ideal for biryani and pulao.", weight_kg: 25, price_inr: 2950, in_stock: true, featured: true },
  { id: "p3", slug: "steam-25kg", name: "Steam Rice (Parboiled)", category: "Steam Rice", description: "Traditional parboiled steam rice — a South Indian staple.", weight_kg: 25, price_inr: 1490, in_stock: true, featured: true },
  { id: "p4", slug: "raw-25kg", name: "Raw Rice (Unboiled)", category: "Raw Rice", description: "Pure unboiled raw rice, clean and polished.", weight_kg: 25, price_inr: 1450, in_stock: true, featured: false },
  { id: "p5", slug: "idli-25kg", name: "Idli Rice", category: "Sona Masuri", description: "Soft, fluffy idlis and crispy dosas.", weight_kg: 25, price_inr: 1550, in_stock: true, featured: true },
  { id: "p6", slug: "broken-25kg", name: "Broken Rice", category: "Broken Rice", description: "Economical broken rice — daily cooking and kanji.", weight_kg: 25, price_inr: 1190, in_stock: true, featured: false },
  { id: "p7", slug: "sona-masuri-10kg", name: "Sona Masuri Rice (10 kg)", category: "Sona Masuri", description: "Family pack of premium Sona Masuri.", weight_kg: 10, price_inr: 690, in_stock: true, featured: false },
  { id: "p8", slug: "basmati-5kg", name: "Basmati Rice (5 kg)", category: "Basmati", description: "Convenient retail pack of aged basmati.", weight_kg: 5, price_inr: 650, in_stock: true, featured: false },
];

export type Product = (typeof fallbackProducts)[number];

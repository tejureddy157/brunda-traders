import { describe, expect, it } from "vitest";
import { discountPercent, filterAndSort, perKgPrice } from "./product-listing";
import type { YprProduct } from "./products";

const p = (slug: string, name: string, category: string, price: number, featured = false) =>
  ({ slug, name, category, price_inr: price, weight_kg: 26, tagline: "", description: "", featured } as unknown as YprProduct);
const items = [p("a", "Brunda Gold", "Sona Masoori Rice", 1800), p("b", "Life Line", "Kolam Jeera Rice", 1500, true)];
const v = (x: YprProduct) => [{ product_slug: x.slug, weight_kg: 26, price_inr: x.price_inr, mrp_inr: x.price_inr }];

describe("product listing", () => {
  it("shows no discount without a genuine higher original price", () => {
    expect(discountPercent({ price_inr: 1800, mrp_inr: 1800 })).toBeNull();
    expect(discountPercent({ price_inr: 1800, mrp_inr: 2000 })).toBe(10);
  });
  it("computes per-kg price from real price and weight", () => {
    expect(perKgPrice({ price_inr: 1300, weight_kg: 26 })).toBe(50);
  });
  it("filters by category and search", () => {
    expect(filterAndSort(items, v, { query: "", category: "Kolam Jeera Rice", sort: "featured" }).map((x) => x.slug)).toEqual(["b"]);
    expect(filterAndSort(items, v, { query: "gold", category: "All", sort: "featured" }).map((x) => x.slug)).toEqual(["a"]);
  });
  it("sorts by price low to high", () => {
    expect(filterAndSort(items, v, { query: "", category: "All", sort: "price-asc" }).map((x) => x.slug)).toEqual(["b", "a"]);
  });
});

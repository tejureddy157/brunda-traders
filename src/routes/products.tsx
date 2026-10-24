import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import type { YprProduct } from "@/lib/products";
import { useCatalog, reloadCatalog } from "@/lib/catalog";
import { variantsFor } from "@/lib/variants";
import { categoriesOf, filterAndSort, type SortKey } from "@/lib/product-listing";
import { ProductCard, ProductCardSkeleton } from "@/components/products/ProductCard";
import { ProductDetails } from "@/components/products/ProductDetails";

export const Route = createFileRoute("/products")({
  head: () => pageHead("Our Rice Collection — M/s Brunda Traders", "Shop premium Sona Masoori and Kolam Jeera rice from Brunda Traders in 5, 10 and 26 kg packs."),
  component: Products,
});

function Products() {
  const { products, variants, loaded, error } = useCatalog();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [open, setOpen] = useState<YprProduct | null>(null);
  const query = useDeferredValue(q);
  const opts = (p: YprProduct) => variantsFor(variants, p);
  const cats = useMemo(() => ["All", ...categoriesOf(products)], [products]);
  const items = useMemo(() => filterAndSort(products, opts, { query, category: cat, sort }), [products, variants, query, cat, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="container-page pt-6 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">Our Rice Collection</h1>
          <p className="mt-1 text-sm text-muted-foreground">Exceptional rice for every table.</p>
        </div>
        {loaded && <span className="rounded-full border border-gold/30 bg-card px-3 py-1 text-xs font-medium text-muted-foreground">{products.length} {products.length === 1 ? "variety" : "varieties"}</span>}
      </header>

      <div className="sticky top-14 z-20 -mx-1 mt-4 flex flex-col gap-3 rounded-2xl border border-gold/25 bg-card/90 p-2.5 backdrop-blur md:flex-row md:items-center">
        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rice, brand or pack…" aria-label="Search products"
            className="h-10 w-full rounded-full border border-input bg-background pl-9 pr-9 text-sm focus-visible:outline-2 focus-visible:outline-ring" />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>}
        </div>
        <div className="flex flex-1 gap-2 overflow-x-auto no-scrollbar">
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-200 ${cat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"}`}>
              {c === "All" ? "All Products" : c}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort products"
          className="h-10 rounded-full border border-input bg-background px-4 text-sm">
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
          <span>{error}</span>
          <button type="button" onClick={reloadCatalog} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" /> Try again</button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-5">
        {!loaded
          ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
          : items.map((p, i) => <ProductCard key={p.slug} p={p} options={opts(p)} index={i} onOpen={() => setOpen(p)} />)}
      </div>

      {loaded && !error && items.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-serif text-lg text-foreground">{q ? `No rice matches “${q}”.` : "No products in this category yet."}</p>
          <button type="button" onClick={() => { setQ(""); setCat("All"); }} className="mt-3 rounded-full border border-gold/40 px-4 py-2 text-sm font-medium">Show all products</button>
        </div>
      )}

      <ProductDetails p={open} options={open ? opts(open) : []} onClose={() => setOpen(null)} />
    </div>
  );
}

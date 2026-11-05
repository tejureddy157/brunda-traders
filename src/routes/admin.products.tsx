import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Plus, Pencil, Trash2, Search, Package, X, Upload, Sparkles, Layers } from "lucide-react";
import { inr } from "@/lib/cart";
import { toast } from "sonner";
import { describeProductImage } from "@/lib/ai-vision.functions";
import { optimizeProductImage } from "@/lib/product-image";
import { streamImage } from "@/lib/stream-image";

export const Route = createFileRoute("/admin/products")({
  head: () => pageHead('Products — Brunda Traders Admin', 'Manage products for Brunda Traders through the secure owner portal.', true),
  component: ProductsPage,
});

type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  weight_kg: number;
  price_inr: number;
  wholesale_price_inr: number | null;
  stock_qty: number;
  min_stock_threshold: number;
  in_stock: boolean;
  featured: boolean;
  status: string;
  sort_order: number;
};

type Pack = { id?: string; weight_kg: number; price_inr: number; mrp_inr: number; active: boolean; _delete?: boolean };

type Draft = Partial<Product> & { packs: Pack[]; sourceImage?: string; imagePending?: boolean; imageError?: string };

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const emptyDraft = (): Draft => ({
  slug: "", name: "", category: "Sona Masoori Rice", description: "", image_url: "",
  wholesale_price_inr: null, stock_qty: 0, min_stock_threshold: 10,
  in_stock: true, featured: false, status: "active", sort_order: 0,
  packs: [
    { weight_kg: 5, price_inr: 0, mrp_inr: 0, active: true },
    { weight_kg: 10, price_inr: 0, mrp_inr: 0, active: true },
    { weight_kg: 26, price_inr: 0, mrp_inr: 0, active: true },
  ],
});

function ProductsPage() {
  const { admin, loading } = useRequireAdmin();
  const [items, setItems] = useState<Product[]>([]);
  const [packCounts, setPackCounts] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);

  const refresh = async () => {
    const { data, error } = await supabase
      .from("products").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) { toast.error(error.message); return; }
    const products = (data ?? []) as Omit<Product, "wholesale_price_inr">[];
    const ids = products.map((p) => p.id);
    let wholesaleMap: Record<string, number | null> = {};
    if (ids.length) {
      const { data: ws } = await supabase.from("product_wholesale").select("product_id, wholesale_price_inr").in("product_id", ids);
      wholesaleMap = Object.fromEntries((ws ?? []).map((r: { product_id: string; wholesale_price_inr: number | null }) => [r.product_id, r.wholesale_price_inr]));
    }
    setItems(products.map((p) => ({ ...p, wholesale_price_inr: wholesaleMap[p.id] ?? null })));

    const { data: variants } = await supabase.from("product_variants").select("product_slug");
    const counts: Record<string, number> = {};
    for (const v of variants ?? []) counts[(v as { product_slug: string }).product_slug] = (counts[(v as { product_slug: string }).product_slug] ?? 0) + 1;
    setPackCounts(counts);
  };

  useEffect(() => { if (admin) refresh(); }, [admin]);

  const filtered = items.filter((p) =>
    !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase()),
  );

  const openEdit = async (p: Product) => {
    const { data } = await supabase
      .from("product_variants")
      .select("id, weight_kg, price_inr, mrp_inr, active")
      .eq("product_slug", p.slug)
      .order("weight_kg");
    const packs: Pack[] = (data ?? []).map((r) => ({
      id: (r as { id: string }).id,
      weight_kg: Number((r as { weight_kg: number }).weight_kg),
      price_inr: Number((r as { price_inr: number }).price_inr),
      mrp_inr: Number((r as { mrp_inr: number }).mrp_inr),
      active: Boolean((r as { active: boolean }).active),
    }));
    setEditing({ ...p, packs: packs.length ? packs : [{ weight_kg: Number(p.weight_kg) || 26, price_inr: Number(p.price_inr) || 0, mrp_inr: Number(p.price_inr) || 0, active: true }] });
  };

  const patchPack = (i: number, patch: Partial<Pack>) =>
    setEditing((d) => (d ? { ...d, packs: d.packs.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) } : d));

  /* ---------- image upload + AI autofill ---------- */

  const onPickFile = async (file: File) => {
    if (!editing) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 8 * 1024 * 1024) return toast.error("Image must be under 8 MB");
    setUploading(true);
    let optimized: Blob;
    try { optimized = await optimizeProductImage(file); }
    catch { setUploading(false); return toast.error("Could not read this image. Choose a JPG, PNG or WebP photo."); }
    const path = `products/${crypto.randomUUID()}.webp`;
    const { error } = await supabase.storage.from("product-images").upload(path, optimized, { contentType: "image/webp", upsert: false });
    if (error) { setUploading(false); return toast.error(error.message); }
    const { data: signed, error: sErr } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
    setUploading(false);
    if (sErr || !signed) return toast.error(sErr?.message ?? "Could not read uploaded image");
    setEditing((d) => (d ? { ...d, sourceImage: signed.signedUrl, imagePending: true, imageError: undefined } : d));
    toast.success("Image uploaded — creating realistic 3D bag…");
    autoFill(signed.signedUrl);
    void render3d(new File([optimized], "bag.webp", { type: "image/webp" }));
  };

  const [rendering, setRendering] = useState(false);
  const [renderPreview, setRenderPreview] = useState<string | null>(null);
  const render3d = async (file: File) => {
    setRendering(true);
    setRenderPreview(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const fd = new FormData();
      fd.append("image", file);
      let finalImage: string | undefined;
      await streamImage("/api/render-bag", fd, (src, isFinal) => {
        setRenderPreview(src);
        if (isFinal) finalImage = src;
      }, undefined, { Authorization: `Bearer ${session?.access_token ?? ""}` });
      if (!finalImage) throw new Error("No finished bag image returned");
      const source = await (await fetch(finalImage)).blob();
      const optimized = await optimizeProductImage(source, true);
      const path = `products/3d-${crypto.randomUUID()}.webp`;
      const { error } = await supabase.storage.from("product-images").upload(path, optimized, { contentType: "image/webp" });
      if (error) throw error;
      const { data: signed } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
      if (!signed) throw new Error("Could not save the 3D image");
      setEditing((d) => (d ? { ...d, image_url: signed.signedUrl, sourceImage: undefined, imagePending: false, imageError: undefined } : d));
      toast.success("3D bag ready — save the product to publish it");
    } catch (e) {
      const message = e instanceof Error ? e.message : "3D conversion failed";
      setEditing((d) => d ? { ...d, imagePending: true, imageError: message } : d);
      toast.error(message);
    } finally {
      setRendering(false);
      setRenderPreview(null);
    }
  };

  const autoFill = async (url?: string) => {
    const imageUrl = url ?? editing?.image_url;
    if (!imageUrl) return toast.error("Add an image first");
    setAiBusy(true);
    try {
      const r = await describeProductImage({ data: { imageUrl } });
      setEditing((d) =>
        d
          ? {
              ...d,
              name: r.name || d.name,
              category: r.category || d.category,
              description: [r.description, r.tagline].filter(Boolean).join(" ") || d.description,
            }
          : d,
      );
      toast.success("Details generated from the image");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not read the image");
    } finally {
      setAiBusy(false);
    }
  };

  /* ---------- save ---------- */

  const onSave = async (target: "draft" | "active" = "active") => {
    if (!editing) return;
    if (rendering || uploading) return toast.error("Please wait for the image to finish processing");
    if (target === "active" && editing.imagePending) return toast.error("A finished background-free bag image is required before publishing");
    if (target === "draft" && editing.imagePending && editing.sourceImage) editing.image_url = editing.image_url || editing.sourceImage;
    const packs = editing.packs.filter((p) => !p._delete && p.weight_kg > 0);
    if (!editing.name?.trim()) return toast.error("Product name is required");
    if (!editing.image_url) return toast.error("Please add a product image");
    if (packs.length === 0) return toast.error("Add at least one bag size");

    setSaving(true);
    const slug = editing.slug || slugify(editing.name);
    const base = [...packs].sort((a, b) => b.weight_kg - a.weight_kg)[0];
    const wholesaleVal = editing.wholesale_price_inr == null || (editing.wholesale_price_inr as unknown) === "" ? null : Number(editing.wholesale_price_inr);

    const payload = {
      slug,
      name: editing.name.trim(),
      category: editing.category ?? "Rice",
      description: editing.description ?? "",
      image_url: editing.image_url,
      weight_kg: base.weight_kg,
      price_inr: base.price_inr,
      stock_qty: Number(editing.stock_qty ?? 0),
      min_stock_threshold: Number(editing.min_stock_threshold ?? 10),
      in_stock: Boolean(editing.in_stock),
      featured: Boolean(editing.featured),
      status: target,
      sort_order: Number(editing.sort_order ?? 0),
    };

    let productId = editing.id;
    let error;
    if (editing.id) {
      ({ error } = await supabase.from("products").update(payload).eq("id", editing.id));
    } else {
      const { data: inserted, error: insErr } = await supabase.from("products").insert(payload).select("id").single();
      error = insErr;
      productId = inserted?.id;
    }
    if (error) { setSaving(false); return toast.error(error.message); }

    if (productId) {
      await supabase.from("product_wholesale").upsert(
        { product_id: productId, wholesale_price_inr: wholesaleVal, updated_at: new Date().toISOString() },
        { onConflict: "product_id" },
      );
    }

    // Bag sizes — all managed here, in one place.
    const toDelete = editing.packs.flatMap((p) => p._delete && p.id ? [p.id] : []);
    if (toDelete.length) await supabase.from("product_variants").delete().in("id", toDelete);

    for (const [i, p] of packs.entries()) {
      const row = {
        product_slug: slug,
        weight_kg: p.weight_kg,
        price_inr: p.price_inr,
        mrp_inr: p.mrp_inr || p.price_inr,
        active: p.active,
        sort_order: i,
      };
      const { error: vErr } = p.id
        ? await supabase.from("product_variants").update(row).eq("id", p.id)
        : await supabase.from("product_variants").insert(row);
      if (vErr) { setSaving(false); return toast.error(vErr.message); }
    }

    setSaving(false);
    toast.success(target === "draft" ? "Saved as draft — hidden from the shop" : "Published to the shop");
    setEditing(null);
    refresh();
  };

  const onDelete = async (id: string, name: string, slug: string) => {
    if (!confirm(`Delete "${name}" and all its bag sizes? This cannot be undone.`)) return;
    await supabase.from("product_variants").delete().eq("product_slug", slug);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); refresh(); }
  };

  if (loading || !admin) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">Loading…</div>;

  return (
    <AdminShell admin={admin}>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Package className="h-7 w-7 text-emerald-400" /> Products</h1>
          <p className="text-zinc-400 text-sm mt-1">{items.length} products · image, details and all bag sizes in one place</p>
        </div>
        <button onClick={() => setEditing(emptyDraft())} className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold px-4 py-2.5 rounded-lg">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="mb-4 relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -tranzinc-y-1/2 text-zinc-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or category"
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500" />
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-950/50 text-zinc-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">Product</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-center px-4 py-3">Bag sizes</th>
                <th className="text-right px-4 py-3">From</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filtered.map((p) => {
                const low = p.stock_qty <= p.min_stock_threshold;
                return (
                  <tr key={p.id} className="hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url} alt={p.name} className="h-10 w-10 rounded-lg object-cover bg-zinc-800" />
                        <div className="min-w-0">
                          <div className="font-medium text-white truncate">{p.name}</div>
                          <div className="text-xs text-zinc-500">{p.weight_kg} kg base pack</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{p.category}</td>
                    <td className="px-4 py-3 text-center text-zinc-300">{packCounts[p.slug] ?? 0}</td>
                    <td className="px-4 py-3 text-right text-white font-medium">{inr(Number(p.price_inr))}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${low ? "text-rose-400" : "text-emerald-400"}`}>{p.stock_qty}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${
                        p.status === "active" && p.in_stock ? "bg-emerald-500/10 text-emerald-400" :
                        p.status === "draft" ? "bg-zinc-500/10 text-zinc-400" :
                        "bg-rose-500/10 text-rose-400"
                      }`}>
                        {p.status === "active" && p.in_stock ? "Live" : p.status === "draft" ? "Draft" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(p)} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => onDelete(p.id, p.name, p.slug)} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-zinc-500">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto" onClick={() => setEditing(null)}>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-2xl my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-zinc-800">
              <h2 className="text-xl font-bold text-white">{editing.id ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="p-5 space-y-5 max-h-[72vh] overflow-y-auto">
              {/* Image from files */}
              <Field label="Product photo *">
                <div className="flex items-start gap-4">
                  <div className="h-28 w-28 shrink-0 rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden flex items-center justify-center">
                    {renderPreview || editing.sourceImage || editing.image_url
                      ? <img src={renderPreview ?? editing.sourceImage ?? editing.image_url} alt="Product preview" className={`h-full w-full object-contain transition-[filter] ${renderPreview ? "blur-xl" : "blur-0"}`} />
                      : <Package className="h-7 w-7 text-zinc-700" />}
                  </div>
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium px-3 py-2 rounded-lg cursor-pointer">
                      <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Choose from files"}
                      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={rendering || uploading || aiBusy} className="hidden"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) onPickFile(f); e.target.value = ""; }} />
                    </label>
                    <button type="button" onClick={() => autoFill()} disabled={aiBusy || !editing.image_url}
                      className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium px-3 py-2 rounded-lg disabled:opacity-40">
                      <Sparkles className="h-4 w-4" /> {aiBusy ? "Reading image…" : "Generate name & description"}
                    </button>
                    {rendering && <p className="text-xs text-amber-300 animate-pulse">Creating realistic 3D bag (about 30–60s)…</p>}
                    {editing.imageError && <p role="alert" className="text-xs text-destructive">{editing.imageError}</p>}
                    <p className="text-xs text-zinc-500 max-w-xs">Upload a flat bag photo — it is turned into a realistic 3D bag automatically, and the name, category and description are filled in automatically from the pack.</p>
                  </div>
                </div>
              </Field>

              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Name *"><Input value={editing.name ?? ""} onChange={(v) => setEditing({ ...editing, name: v })} /></Field>
                <Field label="Category"><Input value={editing.category ?? ""} onChange={(v) => setEditing({ ...editing, category: v })} /></Field>
              </div>

              <Field label="Description">
                <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500" />
              </Field>

              {/* All bag sizes in one product */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2"><Layers className="h-4 w-4 text-emerald-400" /> Bag sizes & prices</span>
                  <button type="button"
                    onClick={() => setEditing({ ...editing, packs: [...editing.packs, { weight_kg: 0, price_inr: 0, mrp_inr: 0, active: true }] })}
                    className="inline-flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-lg px-3 py-1.5">
                    <Plus className="h-3.5 w-3.5" /> Add size
                  </button>
                </div>
                <div className="space-y-2">
                  {editing.packs.map((p, i) => p._delete ? null : (
                    <div key={p.id ?? `new-${i}`} className="grid grid-cols-2 sm:grid-cols-[90px_110px_110px_1fr_auto_auto] gap-2 items-end rounded-lg border border-zinc-800 p-2">
                      <Num label="Weight kg" value={p.weight_kg} onChange={(v) => patchPack(i, { weight_kg: v })} />
                      <Num label="Price ₹" value={p.price_inr} onChange={(v) => patchPack(i, { price_inr: v })} />
                      <Num label="MRP ₹" value={p.mrp_inr} onChange={(v) => patchPack(i, { mrp_inr: v })} />
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Per kg</div>
                        <div className="h-9 flex items-center text-sm text-zinc-300">{p.weight_kg > 0 ? inr(Math.round(p.price_inr / p.weight_kg)) : "—"}</div>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-zinc-300 h-9">
                        <input type="checkbox" checked={p.active} onChange={(e) => patchPack(i, { active: e.target.checked })} /> Visible
                      </label>
                      <button type="button"
                        onClick={() => setEditing({ ...editing, packs: p.id ? editing.packs.map((x, idx) => idx === i ? { ...x, _delete: true } : x) : editing.packs.filter((_, idx) => idx !== i) })}
                        className="h-9 inline-flex items-center justify-center bg-zinc-800 hover:bg-rose-600 text-zinc-300 hover:text-white rounded-lg px-3">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <Field label="Wholesale Price (₹)"><Input type="number" value={editing.wholesale_price_inr == null ? "" : String(editing.wholesale_price_inr)} onChange={(v) => setEditing({ ...editing, wholesale_price_inr: v === "" ? null : Number(v) })} /></Field>
                <Field label="Stock Qty"><Input type="number" value={String(editing.stock_qty ?? 0)} onChange={(v) => setEditing({ ...editing, stock_qty: Number(v) })} /></Field>
                <Field label="Min Stock Alert"><Input type="number" value={String(editing.min_stock_threshold ?? 10)} onChange={(v) => setEditing({ ...editing, min_stock_threshold: Number(v) })} /></Field>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Field label="Status">
                  <select value={editing.status ?? "active"} onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </Field>
                <Field label="In stock"><Toggle on={!!editing.in_stock} onChange={(v) => setEditing({ ...editing, in_stock: v })} /></Field>
                <Field label="Featured"><Toggle on={!!editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} /></Field>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 p-5 border-t border-zinc-800">
              <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg text-zinc-300 hover:bg-zinc-800">Cancel</button>
              <button onClick={() => onSave("draft")} disabled={saving || rendering || uploading || aiBusy} className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-200 hover:bg-zinc-800 font-semibold disabled:opacity-50">
                Save as Draft
              </button>
              <button onClick={() => onSave("active")} disabled={saving || rendering || uploading || aiBusy || editing.imagePending} className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold disabled:opacity-50">
                {saving ? "Saving…" : "Publish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Input({ value, onChange, type = "text", placeholder }: { value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500" />
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-9 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-emerald-500 focus:outline-none" />
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${on ? "bg-emerald-500" : "bg-zinc-700"}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white transition ${on ? "tranzinc-x-6" : "tranzinc-x-1"}`} />
    </button>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Plus, Pencil, Trash2, Search, Package, X } from "lucide-react";
import { inr } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/products")({
  head: () => ({ meta: [{ title: "Products — Admin" }] }),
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
  sku: string | null;
  stock_qty: number;
  min_stock_threshold: number;
  in_stock: boolean;
  featured: boolean;
  status: string;
  sort_order: number;
};

const empty: Partial<Product> = {
  slug: "", name: "", category: "Rice", description: "", image_url: "",
  weight_kg: 1, price_inr: 0, wholesale_price_inr: null, sku: "",
  stock_qty: 0, min_stock_threshold: 10, in_stock: true, featured: false,
  status: "active", sort_order: 0,
};

function ProductsPage() {
  const { admin, loading } = useRequireAdmin();
  const [items, setItems] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);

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
  };


  useEffect(() => { if (admin) refresh(); }, [admin]);

  const filtered = items.filter((p) =>
    !q || p.name.toLowerCase().includes(q.toLowerCase()) ||
    (p.sku ?? "").toLowerCase().includes(q.toLowerCase()) ||
    p.category.toLowerCase().includes(q.toLowerCase()),
  );

  const onSave = async () => {
    if (!editing) return;
    setSaving(true);
    const wholesaleVal = editing.wholesale_price_inr === null || editing.wholesale_price_inr === undefined || editing.wholesale_price_inr === ("" as unknown as number) ? null : Number(editing.wholesale_price_inr);
    const payload = {
      slug: (editing.slug || editing.name || "").toString().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      name: editing.name ?? "",
      category: editing.category ?? "Rice",
      description: editing.description ?? "",
      image_url: editing.image_url ?? "",
      weight_kg: Number(editing.weight_kg ?? 0),
      price_inr: Number(editing.price_inr ?? 0),
      sku: editing.sku || null,
      stock_qty: Number(editing.stock_qty ?? 0),
      min_stock_threshold: Number(editing.min_stock_threshold ?? 10),
      in_stock: Boolean(editing.in_stock),
      featured: Boolean(editing.featured),
      status: editing.status ?? "active",
      sort_order: Number(editing.sort_order ?? 0),
    };
    if (!payload.name || !payload.image_url || !payload.slug) {
      toast.error("Name, slug & image URL are required");
      setSaving(false); return;
    }
    let error;
    let productId = editing.id;
    if (editing.id) {
      ({ error } = await supabase.from("products").update(payload).eq("id", editing.id));
    } else {
      const { data: inserted, error: insErr } = await supabase.from("products").insert(payload).select("id").single();
      error = insErr;
      productId = inserted?.id;
    }
    if (!error && productId) {
      const { error: wsErr } = await supabase
        .from("product_wholesale")
        .upsert({ product_id: productId, wholesale_price_inr: wholesaleVal, updated_at: new Date().toISOString() }, { onConflict: "product_id" });
      if (wsErr) error = wsErr;
    }
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editing.id ? "Product updated" : "Product created");
    setEditing(null);
    refresh();
  };


  const onDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); refresh(); }
  };

  if (loading || !admin) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading…</div>;

  return (
    <AdminShell admin={admin}>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Package className="h-7 w-7 text-amber-400" /> Products</h1>
          <p className="text-slate-400 text-sm mt-1">{items.length} total · changes reflect on site instantly</p>
        </div>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-4 py-2.5 rounded-lg">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="mb-4 relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, SKU, category"
          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500" />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">Product</th>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-right px-4 py-3">Price</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((p) => {
                const low = p.stock_qty <= p.min_stock_threshold;
                return (
                  <tr key={p.id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url} alt={p.name} className="h-10 w-10 rounded-lg object-cover bg-slate-800" />
                        <div>
                          <div className="font-medium text-white">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.weight_kg} kg · /{p.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 font-mono text-xs">{p.sku || "—"}</td>
                    <td className="px-4 py-3 text-slate-300">{p.category}</td>
                    <td className="px-4 py-3 text-right text-white font-medium">{inr(Number(p.price_inr))}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${low ? "text-rose-400" : "text-emerald-400"}`}>{p.stock_qty}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${
                        p.status === "active" && p.in_stock ? "bg-emerald-500/10 text-emerald-400" :
                        p.status === "draft" ? "bg-slate-500/10 text-slate-400" :
                        "bg-rose-500/10 text-rose-400"
                      }`}>
                        {p.status === "active" && p.in_stock ? "Live" : p.status === "draft" ? "Draft" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setEditing(p)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-amber-400"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => onDelete(p.id, p.name)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => setEditing(null)}>
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white">{editing.id ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name *"><Input value={editing.name ?? ""} onChange={(v) => setEditing({ ...editing, name: v })} /></Field>
                <Field label="Slug"><Input value={editing.slug ?? ""} onChange={(v) => setEditing({ ...editing, slug: v })} placeholder="auto from name" /></Field>
                <Field label="Category"><Input value={editing.category ?? ""} onChange={(v) => setEditing({ ...editing, category: v })} /></Field>
                <Field label="SKU"><Input value={editing.sku ?? ""} onChange={(v) => setEditing({ ...editing, sku: v })} /></Field>
                <Field label="Retail Price (₹) *"><Input type="number" value={String(editing.price_inr ?? 0)} onChange={(v) => setEditing({ ...editing, price_inr: Number(v) })} /></Field>
                <Field label="Wholesale Price (₹)"><Input type="number" value={editing.wholesale_price_inr == null ? "" : String(editing.wholesale_price_inr)} onChange={(v) => setEditing({ ...editing, wholesale_price_inr: v === "" ? null : Number(v) })} /></Field>
                <Field label="Weight (kg) *"><Input type="number" value={String(editing.weight_kg ?? 0)} onChange={(v) => setEditing({ ...editing, weight_kg: Number(v) })} /></Field>
                <Field label="Sort order"><Input type="number" value={String(editing.sort_order ?? 0)} onChange={(v) => setEditing({ ...editing, sort_order: Number(v) })} /></Field>
                <Field label="Stock Qty"><Input type="number" value={String(editing.stock_qty ?? 0)} onChange={(v) => setEditing({ ...editing, stock_qty: Number(v) })} /></Field>
                <Field label="Min Stock Alert"><Input type="number" value={String(editing.min_stock_threshold ?? 10)} onChange={(v) => setEditing({ ...editing, min_stock_threshold: Number(v) })} /></Field>
              </div>
              <Field label="Image URL *">
                <Input value={editing.image_url ?? ""} onChange={(v) => setEditing({ ...editing, image_url: v })} placeholder="https://..." />
                {editing.image_url && <img src={editing.image_url} alt="" className="mt-2 h-24 rounded-lg object-cover bg-slate-800" />}
              </Field>
              <Field label="Description">
                <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  rows={3} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500" />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Status">
                  <select value={editing.status ?? "active"} onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </Field>
                <Field label="In stock">
                  <Toggle on={!!editing.in_stock} onChange={(v) => setEditing({ ...editing, in_stock: v })} />
                </Field>
                <Field label="Featured">
                  <Toggle on={!!editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} />
                </Field>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-slate-800">
              <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800">Cancel</button>
              <button onClick={onSave} disabled={saving} className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold disabled:opacity-50">
                {saving ? "Saving…" : editing.id ? "Save Changes" : "Create Product"}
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
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Input({ value, onChange, type = "text", placeholder }: { value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500" />
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${on ? "bg-amber-500" : "bg-slate-700"}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white transition ${on ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

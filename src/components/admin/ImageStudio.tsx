import { useEffect, useRef, useState } from "react";
import { Check, Upload, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { blobHasTransparentPixels, defaultEnhance, enhanceBagPhoto, type EnhanceOptions } from "@/lib/bag-enhance";
import { Button } from "@/components/ui/button";

export type ImageDecision = {
  image_url: string;
  original_image_url: string | null;
  image_processing_status: "approved" | "pending" | "failed";
  image_processing_error: string | null;
  image_last_processed_at: string | null;
};

const MAX = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

async function store(blob: Blob, prefix: string) {
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/jpeg" ? "jpg" : "webp";
  const path = `products/${prefix}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("product-images").upload(path, blob, { contentType: blob.type || "image/webp" });
  if (error) throw error;
  const { data, error: e } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
  if (e || !data) throw e ?? new Error("Could not read stored image");
  return data.signedUrl;
}

/** Upload → automatic non-generative enhancement → compare → approve or keep original. */
export function ImageStudio({ current, original, onChange, onFile }: {
  current?: string; original?: string | null;
  onChange: (d: ImageDecision) => void; onFile?: (url: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState<string | null>(original ?? null);
  const [preview, setPreview] = useState<{ url: string; blob: Blob; warnings: string[] } | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [opts, setOpts] = useState<EnhanceOptions>(defaultEnhance);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sourcePreviewRef = useRef<string | null>(null);
  const enhancedPreviewRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (sourcePreviewRef.current) URL.revokeObjectURL(sourcePreviewRef.current);
    if (enhancedPreviewRef.current) URL.revokeObjectURL(enhancedPreviewRef.current);
  }, []);

  const clearSourcePreview = () => {
    if (sourcePreviewRef.current) URL.revokeObjectURL(sourcePreviewRef.current);
    sourcePreviewRef.current = null;
    setSourcePreviewUrl(null);
  };

  const clearEnhancedPreview = () => {
    if (enhancedPreviewRef.current) URL.revokeObjectURL(enhancedPreviewRef.current);
    enhancedPreviewRef.current = null;
    setPreview(null);
  };

  const run = async (f: File, o: EnhanceOptions, sourceUrl = origUrl) => {
    setBusy("Enhancing photo…"); setError(null);
    try {
      const r = await enhanceBagPhoto(f, o);
      clearEnhancedPreview();
      enhancedPreviewRef.current = r.url;
      setPreview(r);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Enhancement failed";
      setError(msg); clearEnhancedPreview();
      onChange({ image_url: current ?? "", original_image_url: sourceUrl, image_processing_status: "failed", image_processing_error: msg, image_last_processed_at: null });
    } finally { setBusy(null); }
  };

  useEffect(() => {
    if (!file) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(file, opts), 250);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [opts]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async (f: File) => {
    if (!TYPES.includes(f.type)) return toast.error("Please choose a JPG, PNG or WebP photo");
    if (f.size > MAX) return toast.error("Photo must be under 10 MB");
    clearSourcePreview();
    sourcePreviewRef.current = URL.createObjectURL(f);
    setSourcePreviewUrl(sourcePreviewRef.current);
    setFile(f); setOpts(defaultEnhance);
    setBusy("Saving original photo…");
    setError(null);
    onChange({ image_url: current ?? "", original_image_url: origUrl, image_processing_status: "pending", image_processing_error: null, image_last_processed_at: null });
    let sourceUrl = origUrl;
    try {
      const url = await store(f, "original");
      sourceUrl = url;
      setOrigUrl(url); onFile?.(url);
      onChange({ image_url: current ?? "", original_image_url: url, image_processing_status: "pending", image_processing_error: null, image_last_processed_at: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      setError(msg);
      onChange({ image_url: current ?? "", original_image_url: sourceUrl, image_processing_status: "failed", image_processing_error: msg, image_last_processed_at: null });
      setBusy(null); return toast.error(msg);
    }
    await run(f, defaultEnhance, sourceUrl);
  };

  const approve = async () => {
    if (!preview || !origUrl) return;
    setBusy("Saving enhanced image…");
    try {
      if (!(await blobHasTransparentPixels(preview.blob))) throw new Error("This photo still has a background. Adjust the removal setting before approving.");
      const url = await store(preview.blob, "enhanced");
      onChange({ image_url: url, original_image_url: origUrl, image_processing_status: "approved", image_processing_error: null, image_last_processed_at: new Date().toISOString() });
      toast.success("Enhanced image approved");
      setFile(null);
      clearSourcePreview();
      clearEnhancedPreview();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save image"); }
    finally { setBusy(null); }
  };

  const box = "transparency-grid relative aspect-[4/5] overflow-hidden rounded-xl border border-border";
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <figure>
          <figcaption className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Original</figcaption>
          <div className={box}>{file && sourcePreviewUrl ? <img src={sourcePreviewUrl} alt="Original upload" className="h-full w-full object-contain" /> : origUrl ? <img src={origUrl} alt="Original upload" className="h-full w-full object-contain" /> : <Empty />}</div>
        </figure>
        <figure>
          <figcaption className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{file ? "Enhanced preview" : "On website"}</figcaption>
          <div className={box}>
            {file ? (preview ? <img src={preview.url} alt="Enhanced preview" className="h-full w-full object-contain" /> : <Empty text={busy ?? error ?? ""} />)
              : current ? <img src={current} alt="Current product" className="h-full w-full object-contain" /> : <Empty />}
            {busy && <div className="absolute inset-x-0 bottom-0 bg-card/90 px-2 py-1 text-center text-xs text-foreground animate-pulse">{busy}</div>}
          </div>
        </figure>
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground hover:opacity-90">
        <Upload className="h-4 w-4" /> {origUrl ? "Upload a new photo" : "Upload product photo"}
        <input type="file" accept={TYPES.join(",")} className="hidden" disabled={!!busy}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
      </label>

      {file && (
        <div className="space-y-3 rounded-xl border border-border p-3">
          <Slider label="Background removal" min={0} max={90} value={opts.tolerance} onChange={(v) => setOpts({ ...opts, tolerance: v })} hint={opts.tolerance === 0 ? "Keeping original background" : undefined} />
          <Slider label="Padding" min={0} max={25} value={opts.padding} onChange={(v) => setOpts({ ...opts, padding: v })} />
          <Slider label="Move up / down" min={-15} max={15} value={opts.offsetY} onChange={(v) => setOpts({ ...opts, offsetY: v })} />
          {preview?.warnings.map((w) => <p key={w} className="text-xs text-destructive">⚠ {w}</p>)}
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={approve} disabled={!preview || !!busy || !origUrl} size="sm"><Check className="h-4 w-4" /> Approve background-free image</Button>
            <Button type="button" onClick={() => file && run(file, opts)} disabled={!!busy} variant="outline" size="sm"><Wand2 className="h-4 w-4" /> Re-run</Button>
          </div>
          <p className="text-[11px] text-muted-foreground">Only photos with verified transparent pixels can be approved.</p>
        </div>
      )}
    </div>
  );
}

function Empty({ text }: { text?: string }) {
  return <div className="flex h-full items-center justify-center p-3 text-center text-xs text-muted-foreground">{text || "No image yet"}</div>;
}

function Slider({ label, min, max, value, onChange, hint }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <label className="block text-xs">
      <span className="flex justify-between text-muted-foreground"><span>{label}</span><span>{hint ?? value}</span></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-primary" />
    </label>
  );
}

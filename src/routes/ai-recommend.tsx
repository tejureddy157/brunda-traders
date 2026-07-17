import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { recommendRice } from "@/lib/ai-recommend.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/ai-recommend")({
  head: () => ({
    meta: [
      { title: "AI Rice Recommender — M/s Brunda Traders" },
      { name: "description", content: "Tell us what you're cooking and our AI picks the perfect rice from Bullet Brand, Brunda Bullet, Life Line and Brunda Gold." },
      { property: "og:title", content: "AI Rice Recommender — M/s Brunda Traders" },
      { property: "og:description", content: "Pick the perfect rice for your dish with our AI-powered sommelier." },
    ],
  }),
  component: Page,
});

const dishes = [
  { icon: "🍚", label: "Daily Meals" }, { icon: "🥢", label: "Idli / Dosa" },
  { icon: "🍛", label: "Biryani" }, { icon: "🥣", label: "Pongal / Khichdi" },
  { icon: "🏨", label: "Hotel / Restaurant" }, { icon: "🍳", label: "Pulao / Fried Rice" },
];

function Page() {
  const call = useServerFn(recommendRice);
  const [dish, setDish] = useState("");
  const [people, setPeople] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof recommendRice>> | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dish.trim()) return toast.error("Please tell us the dish.");
    setLoading(true); setResult(null);
    try {
      const r = await call({ data: { dish, peopleCount: typeof people === "number" ? people : undefined, notes } });
      setResult(r);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "AI unavailable — please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <section className="bg-gradient-forest text-primary-foreground py-20">
        <div className="container-page text-center max-w-3xl mx-auto">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-4">AI Recommendation</p>
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-gold" /> What Are You Cooking?
          </h1>
          <p className="mt-5 text-lg text-background/80">Tell us your dish and we'll recommend the perfect rice for the best result.</p>
        </div>
      </section>

      <section className="container-page py-16 max-w-3xl mx-auto">
        <form onSubmit={submit} className="bg-card border border-border rounded-3xl p-8 shadow-soft space-y-5">
          <div>
            <label className="text-sm font-semibold">Dish you're cooking</label>
            <input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="e.g. Chicken Biryani, Pongal, Curd Rice…" className="mt-2 w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            <div className="mt-3 flex flex-wrap gap-2">
              {dishes.map((d) => (
                <button type="button" key={d.label} onClick={() => setDish(d.label)} className="text-xs px-3 py-1.5 rounded-full bg-secondary/50 hover:bg-secondary transition-smooth">
                  {d.icon} {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">People (optional)</label>
              <input type="number" min={1} value={people} onChange={(e) => setPeople(e.target.value ? Number(e.target.value) : "")} placeholder="e.g. 6" className="mt-2 w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-semibold">Notes (optional)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="soft grains / non-sticky…" className="mt-2 w-full px-4 py-3 rounded-lg border border-input bg-background text-sm" />
            </div>
          </div>
          <button disabled={loading} className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-full hover:bg-primary-glow disabled:opacity-60 transition-smooth inline-flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4" /> {loading ? "Consulting our rice sommelier…" : "Get Recommendation"}
          </button>
        </form>

        {result && (
          <div className="mt-8 p-8 rounded-3xl bg-gradient-forest text-primary-foreground shadow-elegant">
            <div className="flex items-center gap-2 text-gold text-xs font-bold uppercase tracking-widest mb-3">
              <Sparkles className="h-4 w-4" /> Recommended for you
            </div>
            <h3 className="font-serif text-3xl font-bold mb-3">{result.brand}</h3>
            <p className="text-background/85 leading-relaxed mb-4">{result.why}</p>
            {result.cookingTip && (
              <div className="p-4 rounded-2xl bg-background/10 border border-background/15">
                <div className="text-xs font-bold text-gold uppercase tracking-wider mb-1">Cooking Tip</div>
                <p className="text-sm text-background/85">{result.cookingTip}</p>
              </div>
            )}
            {result.estimatedKg != null && (
              <p className="mt-3 text-sm text-background/70">Estimated rice needed: <b className="text-gold">{result.estimatedKg} kg</b></p>
            )}
            <a href="/#products" className="mt-6 inline-flex items-center gap-2 bg-gold text-gold-foreground font-bold px-6 py-3 rounded-full hover:scale-105 transition-smooth">
              Shop {result.brand} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </section>
    </div>
  );
}

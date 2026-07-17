import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Calculator, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/bulk-calculator")({
  head: () => ({
    meta: [
      { title: "Bulk Rice Calculator — M/s Brunda Traders" },
      { name: "description", content: "Calculate your monthly wholesale rice requirement and get an instant estimated cost + WhatsApp quote." },
      { property: "og:title", content: "Bulk Rice Calculator — M/s Brunda Traders" },
      { property: "og:description", content: "Wholesale made simple. Get an instant estimate for your restaurant, hotel, or catering." },
    ],
  }),
  component: Page,
});

const establishments = [
  { icon: "🍽️", label: "Small Eatery", meals: 50 },
  { icon: "🍴", label: "Restaurant", meals: 125 },
  { icon: "🏨", label: "Banquet Hall", meals: 400 },
  { icon: "🥘", label: "Catering", meals: 200 },
  { icon: "🏫", label: "Institution / Hostel", meals: 300 },
  { icon: "🏢", label: "Corporate Canteen", meals: 250 },
];

function Page() {
  const [type, setType] = useState(establishments[1]);
  const [days, setDays] = useState(30);
  const [gramsPerMeal, setGpm] = useState(150);
  const monthlyKg = Math.round((type.meals * gramsPerMeal * days) / 1000);
  const estCost = monthlyKg * 65;
  const waHref = `https://wa.me/918123273979?text=${encodeURIComponent(`Hello, I need bulk rice for a ${type.label} (~${type.meals} meals/day, ${gramsPerMeal}g per meal, ${days} days). Estimated monthly requirement: ${monthlyKg} kg. Please share wholesale pricing.`)}`;

  return (
    <div>
      <section className="bg-gradient-forest text-primary-foreground py-20">
        <div className="container-page text-center max-w-3xl mx-auto">
          <p className="text-[11px] font-bold tracking-[0.32em] uppercase text-gold mb-4">Bulk Order Calculator</p>
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight flex items-center justify-center gap-3">
            <Calculator className="h-8 w-8 text-gold" /> Wholesale Made Simple
          </h1>
          <p className="mt-5 text-lg text-background/80">Calculate your monthly rice requirements and get instant bulk pricing for your business.</p>
        </div>
      </section>

      <section className="container-page py-16 grid lg:grid-cols-2 gap-8 items-start max-w-5xl mx-auto">
        <div className="bg-card border border-border rounded-3xl p-8 shadow-soft">
          <h3 className="font-serif text-xl font-bold mb-6">What type of establishment?</h3>
          <div className="grid grid-cols-2 gap-3">
            {establishments.map((e) => (
              <button key={e.label} onClick={() => setType(e)}
                className={`p-4 rounded-2xl border-2 text-left transition-smooth ${type.label === e.label ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                <div className="text-2xl">{e.icon}</div>
                <div className="font-bold mt-1 text-sm">{e.label}</div>
                <div className="text-xs text-muted-foreground">~{e.meals} meals/day</div>
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <label className="text-sm font-semibold flex items-center justify-between">
                <span>Days per month</span><span className="text-primary">{days} days</span>
              </label>
              <input type="range" min={15} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full mt-2 accent-primary" />
            </div>
            <div>
              <label className="text-sm font-semibold flex items-center justify-between">
                <span>Rice per meal (grams, dry)</span><span className="text-primary">{gramsPerMeal} g</span>
              </label>
              <input type="range" min={80} max={250} step={10} value={gramsPerMeal} onChange={(e) => setGpm(Number(e.target.value))} className="w-full mt-2 accent-primary" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-forest text-primary-foreground rounded-3xl p-8 shadow-elegant">
          <div className="text-xs font-bold text-gold uppercase tracking-widest mb-2">Your Monthly Estimate</div>
          <div className="font-serif text-6xl font-bold mb-1">{monthlyKg.toLocaleString("en-IN")} kg</div>
          <div className="text-background/70">of rice per month</div>

          <div className="mt-6 p-5 rounded-2xl bg-background/10 border border-background/15">
            <div className="text-sm text-background/70">Estimated wholesale cost</div>
            <div className="font-serif text-3xl font-bold text-gold mt-1">₹{estCost.toLocaleString("en-IN")}</div>
            <div className="text-xs text-background/60 mt-1">*Indicative — final quote depends on brand &amp; volume.</div>
          </div>

          <ul className="mt-6 space-y-2 text-sm">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> 500+ businesses served</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> Free delivery across Karnataka</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /> Credit for regular customers</li>
          </ul>

          <a href={waHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center justify-center gap-2 w-full bg-gold text-gold-foreground font-bold py-3.5 rounded-full hover:scale-[1.02] transition-smooth">
            Get Wholesale Quote on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

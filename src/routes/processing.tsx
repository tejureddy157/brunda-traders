import { createFileRoute } from "@tanstack/react-router";
import cleaning from "@/assets/process-cleaning.jpg";
import drying from "@/assets/process-drying.jpg";
import quality from "@/assets/process-quality.jpg";

export const Route = createFileRoute("/processing")({
  head: () => ({
    meta: [
      { title: "Rice Processing — From Paddy to Pack | Brunda Traders" },
      { name: "description", content: "See how we transform farm-fresh paddy into premium rice — cleaning, drying, milling, grading, quality check, and packaging." },
      { property: "og:url", content: "/processing" },
    ],
    links: [{ rel: "canonical", href: "/processing" }],
  }),
  component: Processing,
});

const steps = [
  { n: "01", title: "Paddy Procurement", text: "Direct sourcing from trusted farmers — finest harvest at fair prices." },
  { n: "02", title: "Cleaning", text: "Multi-stage cleaning removes stones, husk, and impurities." },
  { n: "03", title: "Drying", text: "Sun-drying yards bring moisture to ideal levels for milling." },
  { n: "04", title: "Milling", text: "De-husking and rice extraction with modern machinery." },
  { n: "05", title: "Sorting", text: "Grain sorting and grading by size and quality." },
  { n: "06", title: "Quality Inspection", text: "Hand inspection and lab tests guarantee premium grade." },
  { n: "07", title: "Packaging", text: "Hygienic packing into wholesale and retail sizes." },
  { n: "08", title: "Delivery", text: "Reliable dispatch from our warehouse to your doorstep." },
];

function Processing() {
  return (
    <div>
      <section className="bg-gradient-cream border-b border-border">
        <div className="container-page py-16 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Our Process</p>
          <h1 className="text-4xl md:text-6xl font-bold">From paddy to your plate — every step in-house</h1>
        </div>
      </section>

      <section className="container-page py-16 grid md:grid-cols-3 gap-6">
        {[cleaning, drying, quality].map((src, i) => (
          <img key={i} src={src} alt={["Cleaning","Drying","Quality"][i]} loading="lazy" width={1024} height={768} className="rounded-2xl shadow-soft aspect-[4/3] object-cover w-full" />
        ))}
      </section>

      <section className="container-page pb-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="relative p-8 rounded-2xl border border-border bg-card hover-lift">
              <div className="font-serif text-5xl font-bold text-gold/60 mb-3">{s.n}</div>
              <h3 className="font-semibold text-xl mb-2">{s.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

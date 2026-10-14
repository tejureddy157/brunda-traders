import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import farmers from "@/assets/about-farmers.webp";
import mill from "@/assets/rice-mill.webp";
import { Sprout, Factory, ShieldCheck, Package, Truck } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => pageHead('Our Family Story — M/s Brunda Traders', 'From two young brothers’ determination to rice milling and family-run shops in JP Nagar and Hongasandra, serving South India.'),
  component: About,
});

const timeline = [
  { icon: Sprout, title: "Procurement", text: "Paddy sourced directly from trusted local farmers." },
  { icon: Factory, title: "Processing", text: "Cleaning, drying, and milling in our modern facility." },
  { icon: ShieldCheck, title: "Quality Check", text: "Hand-inspected and graded for premium quality." },
  { icon: Package, title: "Packaging", text: "Hygienically packed in wholesale and retail sizes." },
  { icon: Truck, title: "Delivery", text: "Reliable dispatch across India for bulk orders." },
];

function About() {
  return (
    <div>
      <section className="bg-cream/35 border-b border-border">
        <div className="container-page py-8 md:py-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Our Story</p>
          <h1 className="text-3xl md:text-4xl font-bold text-balance">Two brothers. One shared dream.</h1>
        </div>
      </section>

      <section className="container-page py-8 md:py-10 grid lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)] gap-8 items-start">
        <figure className="w-full max-w-sm mx-auto lg:mx-0">
          <img src={farmers} alt="Farmers tending a rice field" loading="lazy" width={1280} height={896} className="rounded-lg shadow-soft w-full aspect-[4/3] object-cover" />
          <figcaption className="text-xs text-muted-foreground mt-3">Rooted in hard work. Growing together.</figcaption>
        </figure>
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-4">A beginning shaped by hunger and hope</h2>
          <p className="text-base text-muted-foreground leading-relaxed mb-4">
            Our story began with two brothers who started working towards a better future while they were still young. Having experienced hunger themselves, they understood the value of a meal and the effort it takes to earn one. That hardship sparked an idea: to build a business that could support their family and grow into something lasting.
          </p>
          <p className="text-base text-muted-foreground leading-relaxed mb-4">
            The path was not easy. There were many ups and downs, but the brothers kept moving forward together. In time, they opened a fertilizer shop in their hometown, building their business through persistence and hard work.
          </p>
          <p className="text-base text-muted-foreground leading-relaxed">
            Their next chapter took them into rice milling, in partnership with other members. What began as a young family’s dream grew into a successful business supplying rice across South India.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40 border-y border-border">
        <div className="container-page py-8 md:py-10 grid md:grid-cols-2 gap-8">
          <div>
            <p className="text-sm font-semibold text-primary mb-2">The next generation</p>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Our family’s journey continues in Bengaluru</h2>
            <p className="text-muted-foreground leading-relaxed">Today, our two retail and wholesale shops in Bengaluru are running successfully under the care of the eldest son of our family. He carries forward the brothers’ dedication, serving customers and continuing the business they worked so hard to build.</p>
          </div>
          <div className="divide-y divide-border">
            <div className="py-4"><h3 className="text-xl font-semibold text-primary">JP Nagar</h3><p className="text-sm text-muted-foreground mt-1">Retail & wholesale rice · Bengaluru</p></div>
            <div className="py-4"><h3 className="text-xl font-semibold text-primary">Hongasandra</h3><p className="text-sm text-muted-foreground mt-1">Retail & wholesale rice · Bengaluru</p></div>
            <p className="pt-4 text-sm text-muted-foreground">From our hometown to homes and businesses across South India.</p>
          </div>
        </div>
      </section>

      <section className="bg-cream/35">
        <div className="container-page py-10 md:py-16 grid md:grid-cols-3 gap-8">
          {[
            { title: "Mission", text: "To deliver pure, farm-fresh rice with complete transparency from field to family." },
            { title: "Vision", text: "To be South India's most trusted rice brand, known for quality and reliability." },
            { title: "Values", text: "Honesty, quality, partnership with farmers, and respect for every customer." },
          ].map((b) => (
            <div key={b.title} className="bg-background rounded-2xl p-8 shadow-soft">
              <h3 className="font-serif text-2xl text-primary mb-3">{b.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-10 md:py-16">
        <h2 className="text-3xl md:text-5xl font-bold mb-12 text-center">Our journey, from paddy to plate</h2>
        <div className="grid gap-6 md:grid-cols-5">
          {timeline.map((t, i) => (
            <div key={t.title} className="relative p-6 rounded-2xl bg-card border border-border hover-lift">
              <div className="text-xs font-bold text-gold mb-2">STEP {i + 1}</div>
              <t.icon className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-semibold text-lg mb-1">{t.title}</h3>
              <p className="text-sm text-muted-foreground">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-10">
        <img src={mill} alt="Rice milling facility" loading="lazy" width={1280} height={896} className="rounded-lg shadow-soft w-full max-w-2xl max-h-72 object-cover mx-auto" />
      </section>
    </div>
  );
}

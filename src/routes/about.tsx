import { createFileRoute } from "@tanstack/react-router";
import farmers from "@/assets/about-farmers.jpg";
import mill from "@/assets/rice-mill.jpg";
import { Sprout, Factory, ShieldCheck, Package, Truck } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — M/s Brunda Traders" },
      { name: "description", content: "Trusted rice trading and milling. Direct farm procurement, modern facility, transparent quality." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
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
      <section className="bg-gradient-cream border-b border-border">
        <div className="container-page py-20 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Our Story</p>
          <h1 className="text-4xl md:text-6xl font-bold text-balance">Two decades of trust, one grain at a time</h1>
        </div>
      </section>

      <section className="container-page py-20 grid lg:grid-cols-2 gap-12 items-center">
        <img src={farmers} alt="Farmers in rice field" loading="lazy" width={1280} height={896} className="rounded-2xl shadow-elegant" />
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-5">Who we are</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">
            M/s Brunda Traders directly procures high-quality paddy from farmers and processes it in our own modern rice mill. From procurement, cleaning, milling, grading, polishing, packaging to delivery — every step is handled with strict quality standards.
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We serve both wholesale and retail customers and have built long-term trust through quality products and transparent business practices.
          </p>
        </div>
      </section>

      <section className="bg-gradient-cream">
        <div className="container-page py-20 grid md:grid-cols-3 gap-8">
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

      <section className="container-page py-20">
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

      <section className="container-page pb-20">
        <img src={mill} alt="Modern rice mill" loading="lazy" width={1280} height={896} className="rounded-2xl shadow-elegant w-full" />
      </section>
    </div>
  );
}

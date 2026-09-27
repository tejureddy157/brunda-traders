import { createFileRoute } from "@tanstack/react-router";
import farmers from "@/assets/about-farmers.webp";
import mill from "@/assets/rice-mill.webp";
import warehouse from "@/assets/gallery-warehouse.webp";
import cleaning from "@/assets/process-cleaning.webp";
import drying from "@/assets/process-drying.webp";
import quality from "@/assets/process-quality.webp";
import grains from "@/assets/rice-grains.webp";
import field from "@/assets/hero-rice-field.webp";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Brunda Traders Farms, Mill & Facility" },
      { name: "description", content: "Photo gallery of our rice fields, milling facility, warehouse, and packaging unit." },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: Gallery,
});

const images = [
  { src: field, label: "Our Fields", h: "tall" },
  { src: farmers, label: "Our Farmers" },
  { src: mill, label: "Rice Mill" },
  { src: cleaning, label: "Cleaning" },
  { src: drying, label: "Drying Yard", h: "tall" },
  { src: warehouse, label: "Warehouse" },
  { src: quality, label: "Quality Lab" },
  { src: grains, label: "Premium Grains" },
];

function Gallery() {
  return (
    <div>
      <section className="bg-cream/35 border-b border-border">
        <div className="container-page py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Gallery</p>
          <h1 className="text-4xl md:text-6xl font-bold">Inside our world</h1>
        </div>
      </section>
      <section className="container-page py-16">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
          {images.map((img, i) => (
            <figure key={i} className="break-inside-avoid mb-4 relative group overflow-hidden rounded-2xl shadow-soft">
              <img src={img.src} alt={img.label} loading="lazy" className={`w-full object-cover transition-smooth group-hover:scale-105 ${img.h === "tall" ? "aspect-[3/4]" : "aspect-[4/3]"}`} />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-foreground/80 to-transparent text-background font-medium text-sm opacity-0 group-hover:opacity-100 transition-smooth">{img.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

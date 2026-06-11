import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — M/s Brunda Traders" },
      { name: "description", content: "Get in touch for wholesale rice orders, bulk inquiries, or retail purchases. Bellary, Karnataka." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(20),
  business_type: z.string().trim().max(50).optional(),
  requirement: z.string().trim().min(5).max(2000),
});

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", business_type: "", requirement: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const { error } = await supabase.from("leads").insert({ ...parsed.data, source: "contact" });
    setLoading(false);
    if (error) { toast.error("Failed to send. Try WhatsApp or call us."); return; }
    toast.success("Thanks! We'll be in touch shortly.");
    setForm({ name: "", email: "", phone: "", business_type: "", requirement: "" });
  };

  return (
    <div>
      <section className="bg-gradient-cream border-b border-border">
        <div className="container-page py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Get in touch</p>
          <h1 className="text-4xl md:text-6xl font-bold">Let's talk rice</h1>
        </div>
      </section>

      <section className="container-page py-16 grid lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold mb-6">Send us an inquiry</h2>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <select value={form.business_type} onChange={(e) => setForm({ ...form, business_type: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm">
                <option value="">Business type (optional)</option>
                <option>Wholesale</option><option>Retail</option><option>Distributor</option><option>Restaurant/Hotel</option><option>Individual</option>
              </select>
            </div>
            <textarea required placeholder="Tell us your requirement..." rows={5} value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <button disabled={loading} className="w-full sm:w-auto bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-md hover:bg-primary/90 transition-smooth disabled:opacity-50">{loading ? "Sending..." : "Send Inquiry"}</button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="p-6 bg-card border border-border rounded-2xl">
            <h3 className="font-semibold text-lg mb-4">Reach us directly</h3>
            <ul className="space-y-4">
              <li className="flex gap-3"><Phone className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-medium">Call</div><a href="tel:+918123273979" className="text-muted-foreground hover:text-primary">+91 81232 73979</a></div></li>
              <li className="flex gap-3"><MessageCircle className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-medium">WhatsApp</div><a href="https://wa.me/918123273979" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">+91 81232 73979</a></div></li>
              <li className="flex gap-3"><Mail className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-medium">Email</div><a href="mailto:tejaswinireddy157@gmail.com" className="text-muted-foreground hover:text-primary break-all">tejaswinireddy157@gmail.com</a></div></li>
              <li className="flex gap-3"><MapPin className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-medium">Address</div><p className="text-muted-foreground">M/s Brunda Traders, Reddy Street, B.D. Halli, Bellary, Karnataka, India</p></div></li>
            </ul>
          </div>
          <iframe title="Location" src="https://maps.google.com/maps?q=Bellary,Karnataka&t=&z=11&ie=UTF8&iwloc=&output=embed" className="w-full h-72 rounded-2xl border border-border" />
        </div>
      </section>
    </div>
  );
}

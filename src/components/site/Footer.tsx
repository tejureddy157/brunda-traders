import { Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative bg-foreground text-background mt-24 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, hsl(var(--gold, 45 90% 55%)) 0, transparent 40%), radial-gradient(circle at 80% 80%, hsl(var(--primary)) 0, transparent 45%)" }} />
      <div className="container-page py-16 grid gap-10 md:grid-cols-4 relative">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <Logo className="h-12 w-12" />
            <h3 className="font-serif text-2xl text-gold">M/s Brunda Traders</h3>
          </div>
          <p className="text-sm text-background/70 max-w-md leading-relaxed">
            Farm-fresh rice directly from our fields, milled in our own facility, and delivered to wholesalers and families across India.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-gold">Quick Links</h4>
          <ul className="space-y-2 text-sm text-background/80">
            <li><Link to="/products" className="hover:text-gold">Products</Link></li>
            <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
            <li><Link to="/processing" className="hover:text-gold">Our Process</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-gold">Contact</h4>
          <ul className="space-y-3 text-sm text-background/80">
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 mt-0.5" /><a href="tel:+919071108591">+91 90711 08591</a></li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 mt-0.5" /><a href="mailto:tejaswinireddy157@gmail.com" className="break-all">tejaswinireddy157@gmail.com</a></li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5" /><span>Reddy Street, B.D. Halli, Bellary, Karnataka, India</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/10 py-6 text-center text-xs text-background/60">
        © {new Date().getFullYear()} M/s Brunda Traders. All rights reserved.
      </div>
    </footer>
  );
}

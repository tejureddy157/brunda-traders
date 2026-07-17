import { Link } from "@tanstack/react-router";
import { ShoppingCart, Menu, X, User, Phone, Mail } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";

const nav = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/about", label: "About Us" },
  { to: "/bulk-calculator", label: "Bulk Calculator" },
  { to: "/ai-recommend", label: "AI Recommend" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-xs md:text-sm">
        <div className="container-page py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">M/s. Brunda Traders — A Quality Product from YPR Products</span>
          <div className="flex items-center gap-4 text-gold">
            <a href="tel:+918123273979" className="inline-flex items-center gap-1.5 hover:text-background transition-smooth">
              <Phone className="h-3.5 w-3.5" /> +91 81232 73979
            </a>
            <a href="mailto:tejaswinireddy157@gmail.com" className="hidden sm:inline-flex items-center gap-1.5 hover:text-background transition-smooth">
              <Mail className="h-3.5 w-3.5" /> tejaswinireddy157@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div className="bg-background/90 backdrop-blur-md border-b border-border">
        <div className="container-page flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="h-11 w-11 rounded-full bg-primary text-gold font-serif font-bold flex items-center justify-center border-2 border-gold">
              YPR
            </div>
            <div className="leading-tight">
              <div className="font-serif font-bold text-lg">Brunda Traders</div>
              <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-muted-foreground">Premium Rice Products</div>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-7">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-sm font-medium text-foreground/80 hover:text-primary transition-smooth"
                activeProps={{ className: "text-primary border-b-2 border-gold pb-1" }} activeOptions={{ exact: n.to === "/" }}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden md:inline-flex items-center gap-1 text-sm font-medium px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-smooth">
              <User className="h-4 w-4" /> Account
            </Link>
            <Link to="/cart" className="relative inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-primary-foreground hover:bg-primary-glow transition-smooth shadow-soft">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-sm font-semibold">Cart</span>
              {count > 0 && <span className="absolute -top-1 -right-1 bg-gold text-gold-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{count}</span>}
            </Link>
            <button onClick={() => setOpen(!open)} className="xl:hidden p-2" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="xl:hidden border-t border-border bg-background">
            <nav className="container-page py-4 flex flex-col gap-1">
              {nav.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2.5 text-base font-medium">{n.label}</Link>
              ))}
              <Link to="/login" onClick={() => setOpen(false)} className="py-2.5 text-base font-medium">Account</Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

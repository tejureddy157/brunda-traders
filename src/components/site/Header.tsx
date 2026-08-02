import { Link } from "@tanstack/react-router";
import { ShoppingCart, Menu, X, Phone, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Logo } from "./Logo";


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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-gradient-forest text-primary-foreground text-xs md:text-sm">
        <div className="container-page py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tracking-wide">M/s. Brunda Traders — A Quality Product from YPR Products</span>
          <div className="flex items-center gap-4 text-gold">
            <a href="tel:+919071108591" className="inline-flex items-center gap-1.5 hover:text-background transition-smooth">
              <Phone className="h-3.5 w-3.5" /> +91 90711 08591
            </a>
            <a href="mailto:tejaswinireddy157@gmail.com" className="hidden sm:inline-flex items-center gap-1.5 hover:text-background transition-smooth">
              <Mail className="h-3.5 w-3.5" /> tejaswinireddy157@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div
        className={`transition-smooth ${
          scrolled
            ? "glass-card rounded-none border-x-0 border-t-0 shadow-soft"
            : "bg-transparent border-b border-border/40"
        }`}
      >
        <div className={`container-page flex items-center justify-between gap-4 transition-smooth ${scrolled ? "h-16" : "h-20"}`}>
          <Link to="/" className="group flex items-center gap-3 shrink-0">
            <Logo className={`transition-smooth drop-shadow-[0_4px_16px_color-mix(in_oklab,var(--primary)_35%,transparent)] group-hover:rotate-[8deg] ${scrolled ? "h-10 w-10" : "h-12 w-12"}`} />
            <div className="leading-tight">
              <div className="font-serif font-bold text-lg tracking-tight bg-gradient-to-r from-primary via-primary to-[color:var(--gold)] bg-clip-text text-transparent">Brunda Traders</div>
              <div className="text-[9px] font-bold tracking-luxe text-muted-foreground">Premium YPR Rice</div>
            </div>
          </Link>


          <nav className="hidden xl:flex items-center gap-8">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="relative text-sm font-medium text-foreground/75 hover:text-primary transition-smooth after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-full after:origin-right after:scale-x-0 after:bg-gradient-gold after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100"
                activeProps={{ className: "text-primary after:scale-x-100 after:origin-left" }} activeOptions={{ exact: n.to === "/" }}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/cart" className="btn-luxe relative inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-forest text-primary-foreground shadow-soft">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-sm font-semibold">Cart</span>
              {count > 0 && <span className="absolute -top-1 -right-1 bg-gradient-gold text-gold-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-gold">{count}</span>}
            </Link>
            <button onClick={() => setOpen(!open)} className="xl:hidden p-2 rounded-full hover:bg-secondary transition-smooth" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="xl:hidden border-t border-border/60 glass-card rounded-none">
            <nav className="container-page py-4 flex flex-col gap-1">
              {nav.map((n, i) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                  className="py-2.5 text-base font-medium hover:text-primary transition-smooth animate-fade-in-up"
                  style={{ animationDelay: `${i * 45}ms` }}>
                  {n.label}
                </Link>
              ))}
              
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

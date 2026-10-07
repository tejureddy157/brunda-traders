import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { inr, useCart } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => pageHead('Your Cart — Brunda Traders', 'Review your selected Brunda Traders rice bags, quantities and prices.'),
  component: Cart,
});

function Cart() {
  const { items, remove, setQty, subtotal } = useCart();
  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-3xl font-bold mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-6">Browse our premium rice catalog.</p>
        <Link to="/products" className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-md font-semibold hover:bg-primary/90">Shop Products</Link>
      </div>
    );
  }
  return (
    <div className="container-page py-16">
      <h1 className="text-4xl font-bold mb-8">Your Cart</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-10">
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i.slug} className="flex gap-4 p-4 bg-card border border-border rounded-2xl">
              <img src={i.image} alt={i.name} className="h-24 w-24 rounded-lg object-cover bg-cream" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{i.name}</h3>
                <p className="text-sm text-muted-foreground">{i.weight_kg} kg • {inr(i.price_inr)}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center border border-border rounded-md">
                    <button onClick={() => setQty(i.slug, i.qty - 1)} className="p-2"><Minus className="h-3 w-3" /></button>
                    <span className="w-8 text-center text-sm font-medium">{i.qty}</span>
                    <button onClick={() => setQty(i.slug, i.qty + 1)} className="p-2"><Plus className="h-3 w-3" /></button>
                  </div>
                  <button onClick={() => remove(i.slug)} className="text-destructive hover:underline text-sm inline-flex items-center gap-1"><Trash2 className="h-3 w-3" />Remove</button>
                </div>
              </div>
              <div className="text-right font-serif text-xl font-bold text-primary">{inr(i.price_inr * i.qty)}</div>
            </div>
          ))}
        </div>
        <aside className="bg-gradient-cream rounded-2xl p-6 h-fit sticky top-24">
          <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
          <div className="flex justify-between mb-2 text-sm"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="flex justify-between mb-4 text-sm text-muted-foreground"><span>Shipping</span><span>Calculated at checkout</span></div>
          <div className="flex justify-between text-lg font-bold border-t border-border pt-4"><span>Total</span><span className="text-primary font-serif">{inr(subtotal)}</span></div>
          <Link to="/checkout" className="mt-6 block w-full text-center bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 transition-smooth">Proceed to Checkout</Link>
        </aside>
      </div>
    </div>
  );
}

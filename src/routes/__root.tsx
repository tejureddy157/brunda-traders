import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,

  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { Toaster } from "@/components/ui/sonner";
import { LuxeCursor } from "@/components/site/LuxeCursor";
import { BrandLoader } from "@/components/site/BrandLoader";
import { AmbientField } from "@/components/site/AmbientField";
import { ChatBot } from "@/components/site/ChatBot";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <Link to="/" className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Go home</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Try refreshing or head home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Try again</button>
          <a href="/" className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "M/s Brunda Traders — Premium Wholesale & Retail Rice" },
      { name: "description", content: "Farm-fresh Sona Masuri, Basmati, Steam & Raw rice. Directly procured from farmers, milled in our own facility. Wholesale and retail across India." },
      { name: "author", content: "M/s Brunda Traders" },
      { property: "og:title", content: "M/s Brunda Traders — Premium Wholesale & Retail Rice" },
      { property: "og:description", content: "Farm-fresh Sona Masuri, Basmati, Steam & Raw rice. Directly procured from farmers, milled in our own facility. Wholesale and retail across India." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Brunda Traders" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "M/s Brunda Traders — Premium Wholesale & Retail Rice" },
      { name: "twitter:description", content: "Farm-fresh Sona Masuri, Basmati, Steam & Raw rice. Directly procured from farmers, milled in our own facility. Wholesale and retail across India." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/a659f3b9-12c9-4215-910d-66f4c7259fe8" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/a659f3b9-12c9-4215-910d-66f4c7259fe8" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Nunito+Sans:wght@300;400;500;600;700;800&display=swap" },
    ],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "M/s Brunda Traders",
        description: "Wholesale and retail rice supplier with own rice mill",
        telephone: "+91-90711-08591",
        email: "tejaswinireddy157@gmail.com",
        address: { "@type": "PostalAddress", streetAddress: "Reddy Street, B.D. Halli", addressLocality: "Bellary", addressRegion: "Karnataka", addressCountry: "IN" },
      }),
    }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

/** Decorative layers are desktop-only — they cost far too much on phones. */
function useRichVisuals() {
  const [rich, setRich] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const apply = () => setRich(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return rich;
}

function useFirstVisit() {
  const [first, setFirst] = useState(false);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem("brunda-seen")) {
        sessionStorage.setItem("brunda-seen", "1");
        setFirst(true);
      }
    } catch { /* private mode */ }
  }, []);
  return first;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const rich = useRichVisuals();
  const firstVisit = useFirstVisit();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <Outlet />
          <Toaster />
        </CartProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {firstVisit && <BrandLoader />}
        {rich && <AmbientField />}
        {rich && <LuxeCursor />}
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1"><Outlet /></main>
          <Footer />
          <WhatsAppFab />
          <ChatBot />
        </div>
        <Toaster />
      </CartProvider>
    </QueryClientProvider>
  );
}


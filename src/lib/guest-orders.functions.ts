import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";

const orderInputSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(24).regex(/^[+\d()\s.-]+$/),
  email: z.string().trim().email().max(120).or(z.literal("")),
  business_name: z.string().trim().max(120),
  gst_number: z.string().trim().max(30),
  address_line1: z.string().trim().min(3).max(300),
  address_line2: z.string().trim().max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().min(4).max(10).regex(/^[\d\s-]+$/),
  notes: z.string().trim().max(500),
  website: z.string().max(0),
  items: z.array(z.object({
    product_slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    weight_kg: z.number().positive().max(1000),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(30),
});

const tokenSchema = z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) });

export type GuestOrderSnapshot = {
  product_name: string;
  weight_kg: number;
  quantity: number;
  unit_price_inr: number;
  line_total_inr: number;
};

export type GuestOrderLookup =
  | { found: false }
  | {
      found: true;
      reference: string;
      created_at: string;
      updated_at: string;
      status: string;
      items: GuestOrderSnapshot[];
      subtotal_inr: number;
      shipping_inr: number;
      total_inr: number;
    };

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return toHex(new Uint8Array(digest));
}

function makeTrackingToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export const createGuestOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => orderInputSchema.parse(input))
  .handler(async ({ data }) => {
    const origin = getRequestHeader("origin");
    const host = getRequestHeader("host");
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) throw new Error("Orders can only be placed from this website.");
      } catch {
        throw new Error("Orders can only be placed from this website.");
      }
    }
    if (data.website) throw new Error("We couldn't prepare this order request.");

    const supabaseUrl = process.env["SUPABASE_URL"];
    const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!supabaseUrl || !publishableKey) throw new Error("Order service is temporarily unavailable.");
    const publicClient = createClient<Database>(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (publishableKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${publishableKey}`) headers.delete("Authorization");
          headers.set("apikey", publishableKey);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const slugs = [...new Set(data.items.map((item) => item.product_slug))];
    const [{ data: products, error: productsError }, { data: variants, error: variantsError }] = await Promise.all([
      publicClient.from("products").select("slug,name,status,in_stock").in("slug", slugs).eq("status", "active"),
      publicClient.from("product_variants").select("product_slug,weight_kg,price_inr,active").in("product_slug", slugs).eq("active", true),
    ]);

    if (productsError || variantsError || !products || !variants) {
      throw new Error("We couldn't verify the selected rice packs. Please refresh and try again.");
    }

    const productBySlug = new Map(products.map((product) => [product.slug, product]));
    const variantByKey = new Map(variants.map((variant) => [`${variant.product_slug}:${Number(variant.weight_kg)}`, variant]));
    const items: GuestOrderSnapshot[] = [];

    for (const requested of data.items) {
      const product = productBySlug.get(requested.product_slug);
      const variant = variantByKey.get(`${requested.product_slug}:${requested.weight_kg}`);
      if (!product || !product.in_stock || !variant) {
        throw new Error("A selected rice pack is no longer available. Please review your cart.");
      }
      const unitPrice = Number(variant.price_inr);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error("A selected rice pack has an invalid price. Please contact Brunda Traders.");
      }
      items.push({
        product_name: product.name,
        weight_kg: Number(variant.weight_kg),
        quantity: requested.quantity,
        unit_price_inr: unitPrice,
        line_total_inr: unitPrice * requested.quantity,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.line_total_inr, 0);
    const token = makeTrackingToken();
    const trackingTokenHash = await hashToken(token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error: insertError } = await supabaseAdmin
      .from("guest_order_requests")
      .insert({
        tracking_token_hash: trackingTokenHash,
        full_name: data.full_name,
        phone: data.phone,
        email: data.email || null,
        business_name: data.business_name || null,
        gst_number: data.gst_number || null,
        address_line1: data.address_line1,
        address_line2: data.address_line2 || null,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        notes: data.notes || null,
        items,
        subtotal_inr: subtotal,
        shipping_inr: 0,
        total_inr: subtotal,
      })
      .select("id,created_at,status")
      .single();

    if (insertError || !order) {
      throw new Error("We couldn't save your order request. Please try again or contact us on WhatsApp.");
    }

    return {
      token,
      reference: `BT-${order.id.slice(0, 8).toUpperCase()}`,
      created_at: order.created_at,
      status: order.status,
      items,
      subtotal_inr: subtotal,
      total_inr: subtotal,
    };
  });

export const getGuestOrderByToken = createServerFn({ method: "POST" })
  .inputValidator((input) => tokenSchema.parse(input))
  .handler(async ({ data }): Promise<GuestOrderLookup> => {
    setResponseHeader("Cache-Control", "private, no-store");
    const trackingTokenHash = await hashToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("guest_order_requests")
      .select("id,created_at,updated_at,status,items,subtotal_inr,shipping_inr,total_inr")
      .eq("tracking_token_hash", trackingTokenHash)
      .maybeSingle();

    if (error || !order) return { found: false as const };

    return {
      found: true as const,
      reference: `BT-${order.id.slice(0, 8).toUpperCase()}`,
      created_at: order.created_at,
      updated_at: order.updated_at,
      status: order.status,
      items: order.items as GuestOrderSnapshot[],
      subtotal_inr: Number(order.subtotal_inr),
      shipping_inr: Number(order.shipping_inr),
      total_inr: Number(order.total_inr),
    };
  });
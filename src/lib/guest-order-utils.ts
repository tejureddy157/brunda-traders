export type CartLineIdentity = {
  slug: string;
  product_slug?: string;
};

/** Prefer the explicit catalog slug; recover it for carts saved before this field existed. */
export function productSlugForCartLine(item: CartLineIdentity): string {
  const explicit = item.product_slug?.trim();
  if (explicit) return explicit;
  return item.slug.replace(/-\d+(?:\.\d+)?kg$/i, "");
}

export type GuestOrderItem = {
  product_name: string;
  weight_kg: number;
  quantity: number;
  unit_price_inr: number;
  line_total_inr: number;
};

export type GuestOrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export const guestOrderStatuses: GuestOrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export function isGuestOrderStatus(value: string): value is GuestOrderStatus {
  return guestOrderStatuses.includes(value as GuestOrderStatus);
}
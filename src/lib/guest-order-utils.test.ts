import { describe, expect, it } from "vitest";
import { isGuestOrderStatus, productSlugForCartLine } from "./guest-order-utils";

describe("guest order helpers", () => {
  it("keeps the catalog slug separate from a selected pack size", () => {
    expect(productSlugForCartLine({ slug: "brunda-gold-26kg-5kg" })).toBe("brunda-gold-26kg");
    expect(productSlugForCartLine({ slug: "life-line-5kg", product_slug: "life-line" })).toBe("life-line");
  });

  it("accepts only statuses supported by the owner order workflow", () => {
    expect(isGuestOrderStatus("pending")).toBe(true);
    expect(isGuestOrderStatus("delivered")).toBe(true);
    expect(isGuestOrderStatus("refunded")).toBe(false);
  });
});
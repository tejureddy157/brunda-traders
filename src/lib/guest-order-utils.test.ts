import { describe, expect, it } from "vitest";
import { isGuestOrderStatus, productSlugForCartLine } from "./guest-order-utils";
import { hasTransparentEdges, hasTransparentPixels } from "./bag-enhance";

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

  it("rejects opaque image pixels before an owner can approve a product photo", () => {
    const opaque = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255]);
    const cutout = new Uint8ClampedArray([10, 20, 30, 0, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 0]);
    const transparentBorder = new Uint8ClampedArray(3 * 3 * 4);
    transparentBorder[4 * 4 + 3] = 255;
    expect(hasTransparentPixels(opaque)).toBe(false);
    expect(hasTransparentPixels(cutout)).toBe(true);
    expect(hasTransparentEdges(opaque, 2, 2)).toBe(false);
    expect(hasTransparentEdges(cutout, 2, 2)).toBe(false);
    expect(hasTransparentEdges(transparentBorder, 3, 3)).toBe(true);
  });
});
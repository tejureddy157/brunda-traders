import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  imageUrl: z.string().min(10).max(2_000_000),
  hint: z.string().max(200).optional(),
});

/**
 * Looks at a rice-bag photo and drafts a product name + marketing description.
 * imageUrl may be a public/signed https URL or a data:image/...;base64 URL.
 */
export const describeProductImage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You catalogue rice products for M/s Brunda Traders (Ballari, Karnataka).
Read the brand name and any text printed on the bag in the photo.
Return strict JSON with keys:
name (the product/brand name exactly as printed, title case, max 6 words),
category (one of "Kolam Jeera Rice", "Sona Masoori Rice", "Basmati Rice", "Other Rice"),
description (2 warm sentences describing grain, aroma and best use — no prices),
tagline (short line printed on the bag or a 6-10 word premium tagline).`,
          },
          {
            role: "user",
            content: [
              { type: "text", text: data.hint ? `Extra context: ${data.hint}` : "Describe this rice bag." },
              { type: "image_url", image_url: { url: data.imageUrl } },
            ],
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) throw new Error("Rate limit — try again in a moment.");
      if (res.status === 402) throw new Error("AI credits exhausted.");
      throw new Error(`AI error [${res.status}]: ${text.slice(0, 200)}`);
    }

    const json = await res.json();
    const content = json.choices?.[0]?.message?.content ?? "{}";
    try {
      const p = JSON.parse(content);
      return {
        name: String(p.name ?? ""),
        category: String(p.category ?? "Sona Masoori Rice"),
        description: String(p.description ?? ""),
        tagline: String(p.tagline ?? ""),
      };
    } catch {
      return { name: "", category: "Sona Masoori Rice", description: String(content), tagline: "" };
    }
  });

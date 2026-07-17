import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  dish: z.string().min(2).max(80),
  peopleCount: z.number().int().min(1).max(500).optional(),
  notes: z.string().max(500).optional(),
});

export const recommendRice = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const systemPrompt = `You are the rice sommelier for M/s Brunda Traders (Ballari, Karnataka).
Available brands:
- "Bullet Brand" (26kg) — premium Lachkari Wada Kolam Jeera rice; extra-long grain, silver 4D pack. Best for biryani, pulao, hotels.
- "Brunda Bullet" (25kg) — value Lachkari Kolam Jeera rice; long grain. Best for biryani, fried rice, catering.
- "Life Line" (26kg) — Sona Masoori. Best for daily meals, idli, dosa, pongal, khichdi.
- "Brunda Gold" (26kg) — premium Sona Masoori. Best for daily premium meals, festive cooking, restaurants.

Respond in strict JSON only with keys: brand (one of the 4 exact names), why (one short paragraph, warm, human), cookingTip (one actionable line with water ratio and timing), estimatedKg (kg needed if peopleCount provided, else null).`;

    const userPrompt = `Dish: ${data.dish}${data.peopleCount ? `\nPeople: ${data.peopleCount}` : ""}${data.notes ? `\nNotes: ${data.notes}` : ""}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) throw new Error("Rate limit — please try again in a moment.");
      if (res.status === 402) throw new Error("AI credits exhausted. Please contact support.");
      throw new Error(`AI error: ${text.slice(0, 200)}`);
    }

    const json = await res.json();
    const content = json.choices?.[0]?.message?.content ?? "{}";
    try {
      const parsed = JSON.parse(content);
      return {
        brand: String(parsed.brand ?? "Life Line"),
        why: String(parsed.why ?? ""),
        cookingTip: String(parsed.cookingTip ?? ""),
        estimatedKg: parsed.estimatedKg ?? null,
      };
    } catch {
      return { brand: "Life Line", why: content, cookingTip: "", estimatedKg: null };
    }
  });

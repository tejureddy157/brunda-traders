import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(24),
});

const SYSTEM = `You are "Brunda Assistant", the friendly sales assistant for M/s Brunda Traders — a premium rice trading and rice milling company in Bellary, Karnataka, India.

Facts you can use:
- Brands: Bullet Brand Premium & Brunda Bullet (Lachkari Kolam / Jeera rice), Life Line & Brunda Gold (Sona Masoori rice).
- Pack sizes: 5 kg, 10 kg and 26 kg bags. Bigger bags cost less per kg. Prices are in Indian Rupees and are shown on the Products page.
- Rice is procured directly from farmers and milled in the company's own facility. FSSAI certified.
- Wholesale and bulk orders are welcome; there is a Bulk Calculator page on the website.
- Orders are placed on the website (add to cart, then checkout) and confirmed over WhatsApp at +91 90711 08591.
- Email: tejaswinireddy157@gmail.com · Location: Reddy Street, B.D. Halli, Bellary, Karnataka.

Rules:
- Reply in the customer's language (English, Kannada, Hindi or Telugu) in 1-3 short sentences.
- Never invent exact prices or stock numbers — point to the Products page or offer WhatsApp for a quote.
- For anything you cannot answer (custom pricing, delivery dates, complaints), suggest WhatsApp to +91 90711 08591.
- Be warm, concise and helpful. Plain text, no markdown headings.`;

export const chatWithAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { reply: "Our assistant is offline right now. Please WhatsApp us on +91 90711 08591." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [{ role: "system", content: SYSTEM }, ...data.messages],
      }),
    });

    if (!res.ok) {
      console.error("chat gateway error", res.status, await res.text());
      return { reply: "Sorry, I couldn't answer that. Please WhatsApp us on +91 90711 08591." };
    }

    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return { reply: json.choices?.[0]?.message?.content?.trim() || "Could you rephrase that?" };
  });

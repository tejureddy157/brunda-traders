import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const PROMPT = `Turn this flat product photo into a realistic studio 3D product render of the same rice bag.
Keep the exact brand name, logo, colours, artwork and all printed text identical — do not invent or change any text.
Show the bag standing upright, slightly filled and plump with soft realistic fabric folds, viewed from a gentle front three-quarter angle.
Background: soft warm rice-toned cream studio backdrop with a subtle golden glow, a few scattered white rice grains at the base, soft contact shadow.
Premium, natural, photorealistic lighting. Square framing, bag centred and filling about 75% of the height.`;

export const Route = createFileRoute("/api/render-bag")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (!token) return new Response("Unauthorized", { status: 401 });
        const sb = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, {
          auth: { persistSession: false },
          global: { headers: { Authorization: `Bearer ${token}` } },
        });
        const { data: u } = await sb.auth.getUser(token);
        if (!u.user) return new Response("Unauthorized", { status: 401 });
        const { data: isAdmin } = await sb.rpc("is_admin", { _user_id: u.user.id });
        if (!isAdmin) return new Response("Forbidden", { status: 403 });

        const inForm = await request.formData();
        const file = inForm.get("image");
        if (!(file instanceof File)) return new Response("Image required", { status: 400 });

        const form = new FormData();
        form.set("model", "openai/gpt-image-2.5-sunburst");
        form.set("prompt", PROMPT);
        form.set("size", "1024x1024");
        form.append("image", file);
        const res = await fetch("https://ai.gateway.lovable.dev/v1/images/edits", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env["LOVABLE_API_KEY"]}` },
          body: form,
        });
        if (!res.ok) {
          const t = await res.text();
          const msg = res.status === 402 ? "AI credits are used up." : res.status === 429 ? "Busy — try again in a minute." : `Could not create the 3D image (${res.status}).`;
          console.error("render-bag", res.status, t.slice(0, 300));
          return Response.json({ error: msg }, { status: res.status });
        }
        const j = await res.json();
        const b64 = j?.data?.[0]?.b64_json;
        if (!b64) return Response.json({ error: "No image returned" }, { status: 502 });
        return Response.json({ b64 });
      },
    },
  },
});

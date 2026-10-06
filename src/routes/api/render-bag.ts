import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { editImage } from "@/lib/image-gateway.server";

const PROMPT = `Turn this flat product photo into a realistic studio 3D product render of the same rice bag.
Keep the exact brand name, logo, colours, artwork and all printed text identical — do not invent or change any text.
Show the whole bag standing upright, filled and plump with realistic fabric folds and visible depth, facing forward without rotation.
Isolate only the bag on a transparent background. No backdrop, floor, props, loose rice, pedestal, or cast shadow outside the bag.
Premium natural photorealistic studio lighting. Square framing, bag centered, filling 92% of the height, all edges fully visible.`;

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
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
          return Response.json({ error: "Choose a JPG, PNG or WebP image under 8 MB" }, { status: 400 });
        }
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return Response.json({ error: "Image conversion is not configured" }, { status: 401 });

        const form = new FormData();
        form.set("model", "openai/gpt-image-2.5-sunburst");
        form.set("prompt", PROMPT);
        form.set("size", "1024x1024");
        form.set("background", "transparent");
        form.set("output_format", "png");
        form.set("quality", "high");
        form.set("stream", inForm.get("stream") === "false" ? "false" : "true");
        form.append("image", file);
        const res = await editImage({ baseURL: "https://ai.gateway.lovable.dev", apiKey, model: "openai/gpt-image-2.5-sunburst", format: "openai" }, form);
        const headers = new Headers({ "Content-Type": res.headers.get("Content-Type") ?? "application/json", "Cache-Control": "no-cache, no-transform" });
        res.headers.forEach((value, name) => { if (name.toLowerCase().startsWith("x-lovable-aig-")) headers.set(name, value); });
        return new Response(res.body, { status: res.status, headers });
      },
    },
  },
});

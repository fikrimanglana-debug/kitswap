export const maxDuration = 120;
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => Response.json({ error }, { status });
export function GET() { return Response.json({ configured: !!process.env.GEMINI_API_KEY }); }

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail("AI is not configured. Set GEMINI_API_KEY on the server.", 503);
  const form = await req.formData().catch(() => null);
  const files = [form?.get("player"), form?.get("jersey")];
  if (!files.every((f): f is File => f instanceof File && ["image/jpeg", "image/png", "image/webp"].includes(f.type) && f.size < 2_000_000))
    return fail("Two valid images are required.", 400);
  const [player, jersey] = await Promise.all((files as File[]).map(async f => ({ inline_data: { mime_type: f.type, data: Buffer.from(await f.arrayBuffer()).toString("base64") } })));
  const view = form!.get("view") === "back" ? "back" : "front";
  const prompt = `Edit IMAGE 1 (the base photo). Replace only the player's jersey with the exact kit design in IMAGE 2, a ${view}-view reference.
Reproduce colors, patterns, collar, sleeves, sponsor, crest, logos and fabric detail. Do not just recolor the old shirt. Fit it to the body, pose and perspective with realistic folds, light and shadows.
Keep face, identity, hair, skin, pose, hands, background, framing and aspect ratio unchanged. Do not create a new person. Use only the kit from IMAGE 2, not any person or background in it.
If the person in IMAGE 1 appears to be under 18, or the edit would involve nudity or sexual content, do not edit.`;
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { text: "IMAGE 1:" }, player, { text: "IMAGE 2:" }, jersey] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { imageSize: "2K" } },
      }),
      signal: AbortSignal.timeout(110_000),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error("Gemini error", res.status, data?.error?.message);
      return fail(res.status === 429 ? "AI quota or rate limit reached. Wait a moment and retry." : `The AI service returned an error (${res.status}). Check the server log.`, 502);
    }
    const image = data.candidates?.[0]?.content?.parts?.filter((p: any) => p.inlineData && !p.thought).pop()?.inlineData;
    if (!image) return fail("The AI didn’t return an image. It may have declined this photo; try different images.", 422);
    // Streamed so large 2K images are not cut off by hosting response limits
    return new Response(new Blob([Buffer.from(image.data, "base64")]).stream(), { headers: { "content-type": image.mimeType, "cache-control": "no-store" } });
  } catch (e) {
    console.error(e);
    return fail("The AI request failed or timed out. Please retry.", 504);
  }
}

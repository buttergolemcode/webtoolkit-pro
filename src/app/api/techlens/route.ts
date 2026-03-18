import { crawl, detectTech } from "@/lib/crawl";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return Response.json({ error: "URL required" }, { status: 400 });

    const result = await crawl(url);
    const tech = detectTech(result.$, result.html, result.headers);

    const totalDetected = Object.values(tech).flat().length;

    return Response.json({
      url: result.url,
      tech,
      totalDetected,
      meta: {
        title: result.$("title").first().text().trim(),
        generator: result.$('meta[name="generator"]').attr("content") ?? null,
        server: result.headers["server"] ?? null,
        poweredBy: result.headers["x-powered-by"] ?? null,
      },
      responseTime: result.loadTimeMs,
      pageSize: result.bodyBytes,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Detection failed" },
      { status: 500 }
    );
  }
}

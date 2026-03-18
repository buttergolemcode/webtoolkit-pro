import { crawl, privacyChecks } from "@/lib/crawl";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return Response.json({ error: "URL required" }, { status: 400 });

    const result = await crawl(url);
    const checks = privacyChecks(result.$, result.html, result.headers, result.url);

    const passed = checks.filter((c) => c.status === "pass").length;
    const total = checks.length;
    const score = Math.round((passed / total) * 100);

    return Response.json({
      url: result.url,
      score,
      grade: score >= 80 ? "A" : score >= 60 ? "B" : score >= 40 ? "C" : score >= 20 ? "D" : "F",
      checks,
      summary: {
        passed,
        warnings: checks.filter((c) => c.status === "warn").length,
        failures: checks.filter((c) => c.status === "fail").length,
      },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Scan failed" },
      { status: 500 }
    );
  }
}

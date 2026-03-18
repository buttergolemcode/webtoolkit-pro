import { fetchPsi, type PsiResult } from "@/lib/crawl";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { url1, url2 } = await req.json();
    if (!url1 || !url2) {
      return Response.json({ error: "Two URLs required" }, { status: 400 });
    }

    const norm = (u: string) => (u.startsWith("http") ? u : `https://${u}`);

    const [r1, r2] = await Promise.all([
      fetchPsi(norm(url1)).catch((): PsiResult => fallback()),
      fetchPsi(norm(url2)).catch((): PsiResult => fallback()),
    ]);

    return Response.json({
      site1: { url: norm(url1), ...r1 },
      site2: { url: norm(url2), ...r2 },
      winner:
        r1.performance > r2.performance
          ? norm(url1)
          : r2.performance > r1.performance
            ? norm(url2)
            : "tie",
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Analysis failed" },
      { status: 500 }
    );
  }
}

function fallback(): PsiResult {
  return {
    performance: 0,
    seo: 0,
    accessibility: 0,
    bestPractices: 0,
    fcp: "–",
    lcp: "–",
    cls: "–",
    tbt: "–",
    si: "–",
    totalBytes: 0,
    screenshotData: null,
  };
}

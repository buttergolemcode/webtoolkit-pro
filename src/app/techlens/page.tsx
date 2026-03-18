"use client";

import { useState } from "react";

interface TechResult {
  url: string;
  tech: Record<string, string[]>;
  totalDetected: number;
  meta: {
    title: string;
    generator: string | null;
    server: string | null;
    poweredBy: string | null;
  };
  responseTime: number;
  pageSize: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  frameworks: "Frameworks",
  cms: "CMS / Platform",
  analytics: "Analytics & Tracking",
  cdn: "CDN",
  hosting: "Hosting & Server",
  javascript: "JavaScript Libraries",
  css: "CSS Frameworks",
  fonts: "Fonts",
  security: "Security Headers",
  other: "Other",
};

const CATEGORY_COLORS: Record<string, string> = {
  frameworks: "bg-violet-500/20 text-violet-400",
  cms: "bg-blue-500/20 text-blue-400",
  analytics: "bg-orange-500/20 text-orange-400",
  cdn: "bg-cyan-500/20 text-cyan-400",
  hosting: "bg-emerald-500/20 text-emerald-400",
  javascript: "bg-yellow-500/20 text-yellow-400",
  css: "bg-pink-500/20 text-pink-400",
  fonts: "bg-rose-500/20 text-rose-400",
  security: "bg-green-500/20 text-green-400",
  other: "bg-zinc-500/20 text-zinc-400",
};

export default function TechLensPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TechResult | null>(null);
  const [error, setError] = useState("");

  const handleDetect = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/techlens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold">
          <span className="text-violet-400">TechLens</span>
        </h1>
        <p className="mt-2 text-muted">
          See what powers any website — frameworks, CMS, analytics, hosting &
          more
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleDetect()}
            className="flex-1 rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-muted/50 focus:border-violet-400 focus:outline-none"
          />
          <button
            onClick={handleDetect}
            disabled={loading || !url.trim()}
            className="rounded-lg bg-violet-600 px-6 py-3 font-bold text-white transition-colors hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? "Detecting..." : "Detect"}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      </div>

      {result && (
        <div className="mt-8 space-y-6">
          {/* Summary */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg truncate max-w-xs">
                  {result.meta.title || (() => {
                    try { return new URL(result.url).hostname; } catch { return result.url; }
                  })()}
                </h2>
                <p className="text-xs text-muted truncate">{result.url}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold font-mono text-violet-400">
                  {result.totalDetected}
                </p>
                <p className="text-xs text-muted">technologies</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-bg p-2">
                <p className="text-xs text-muted">Response</p>
                <p className="font-mono font-bold text-sm">
                  {result.responseTime}ms
                </p>
              </div>
              <div className="rounded-lg bg-bg p-2">
                <p className="text-xs text-muted">Size</p>
                <p className="font-mono font-bold text-sm">
                  {(result.pageSize / 1024).toFixed(0)} KB
                </p>
              </div>
              <div className="rounded-lg bg-bg p-2">
                <p className="text-xs text-muted">Server</p>
                <p className="font-mono font-bold text-sm truncate">
                  {result.meta.server ?? "hidden"}
                </p>
              </div>
            </div>
          </div>

          {/* Tech categories */}
          {Object.entries(result.tech).map(([cat, items]) => (
            <div key={cat} className="rounded-xl border border-border bg-surface p-5">
              <h3 className="font-semibold text-sm text-muted mb-3">
                {CATEGORY_LABELS[cat] ?? cat}
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <span
                    key={item}
                    className={`rounded-full px-3 py-1 text-sm font-medium ${CATEGORY_COLORS[cat] ?? "bg-zinc-500/20 text-zinc-400"}`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}

          {/* Share */}
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <p className="text-muted text-sm mb-3">Share this detection</p>
            <button
              onClick={() => {
                const host = (() => {
                  try { return new URL(result.url).hostname; } catch { return result.url; }
                })();
                const topTech = Object.values(result.tech).flat().slice(0, 5).join(", ");
                const text = `${host} is built with: ${topTech} — detected ${result.totalDetected} technologies using TechLens by WebToolkit`;
                navigator.clipboard.writeText(text);
              }}
              className="rounded-lg border border-violet-400/30 px-4 py-2 text-sm text-violet-400 hover:bg-violet-400/10 transition-colors"
            >
              Copy result to clipboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

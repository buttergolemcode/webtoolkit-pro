"use client";

import { useState } from "react";

interface SiteResult {
  url: string;
  performance: number;
  seo: number;
  accessibility: number;
  bestPractices: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  si: string;
  totalBytes: number;
  screenshotData: string | null;
}

interface RaceResult {
  site1: SiteResult;
  site2: SiteResult;
  winner: string;
}

export default function SpeedRacePage() {
  const [url1, setUrl1] = useState("");
  const [url2, setUrl2] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RaceResult | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const handleRace = async () => {
    if (!url1.trim() || !url2.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setUnlocked(false);

    try {
      const res = await fetch("/api/speedrace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url1: url1.trim(), url2: url2.trim() }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Race failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold">
          <span className="text-yellow-400">SpeedRace</span>
        </h1>
        <p className="mt-2 text-muted">
          Race two websites — see who loads faster with real Lighthouse data
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <input
            type="text"
            placeholder="https://site-a.com"
            value={url1}
            onChange={(e) => setUrl1(e.target.value)}
            className="rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-muted/50 focus:border-accent focus:outline-none"
          />
          <div className="flex items-center justify-center text-2xl font-bold text-muted">
            VS
          </div>
          <input
            type="text"
            placeholder="https://site-b.com"
            value={url2}
            onChange={(e) => setUrl2(e.target.value)}
            className="rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-muted/50 focus:border-accent focus:outline-none"
          />
        </div>
        <button
          onClick={handleRace}
          disabled={loading || !url1.trim() || !url2.trim()}
          className="mt-4 w-full rounded-lg bg-yellow-500 py-3 font-bold text-black transition-colors hover:bg-yellow-400 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Racing... (takes ~60s)" : "Start Race"}
        </button>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      </div>

      {result && (
        <div className="mt-8 space-y-6">
          {/* Winner banner — FREE */}
          <div className="rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-4 text-center">
            <span className="text-2xl">🏆</span>
            <span className="ml-2 text-lg font-bold text-yellow-400">
              {result.winner === "tie"
                ? "It's a tie!"
                : `${hostOf(result.winner)} wins!`}
            </span>
          </div>

          {/* Score comparison — FREE */}
          <div className="grid gap-6 sm:grid-cols-2">
            <ScoreCard
              site={result.site1}
              isWinner={result.winner === result.site1.url}
            />
            <ScoreCard
              site={result.site2}
              isWinner={result.winner === result.site2.url}
            />
          </div>

          {/* Detailed metrics — PREMIUM */}
          {!unlocked ? (
            <div className="relative">
              <div className="pointer-events-none select-none blur-[6px] opacity-40">
                <div className="grid gap-6 sm:grid-cols-2">
                  <MetricsCard site={result.site1} />
                  <MetricsCard site={result.site2} />
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="rounded-2xl border border-yellow-400/30 bg-surface/95 backdrop-blur-sm p-6 text-center max-w-sm shadow-xl">
                  <div className="text-3xl mb-2">⚡</div>
                  <p className="font-bold text-lg">
                    Detailed Performance Report
                  </p>
                  <p className="text-sm text-muted mt-1 mb-4">
                    Core Web Vitals breakdown, page size analysis, optimization
                    recommendations for both sites.
                  </p>
                  <p className="text-2xl font-extrabold text-yellow-400 mb-3">
                    €99
                  </p>
                  <button
                    onClick={() => setUnlocked(true)}
                    className="w-full rounded-lg bg-yellow-500 py-3 font-bold text-black transition-colors hover:bg-yellow-400"
                  >
                    Unlock Full Report — €99
                  </button>
                  <p className="text-xs text-muted mt-2">
                    One-time payment via PayPal. No subscription.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              <MetricsCard site={result.site1} />
              <MetricsCard site={result.site2} />
            </div>
          )}

          {/* Share — FREE */}
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <p className="text-muted text-sm mb-3">Share this race</p>
            <button
              onClick={() => {
                const text = `⚡ ${hostOf(result.site1.url)} (${result.site1.performance}/100) vs ${hostOf(result.site2.url)} (${result.site2.performance}/100) — Race your site free: webtoolkit.pro/speedrace`;
                navigator.clipboard.writeText(text);
              }}
              className="rounded-lg border border-yellow-400/30 px-4 py-2 text-sm text-yellow-400 hover:bg-yellow-400/10 transition-colors"
            >
              Copy result to clipboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function ScoreCard({
  site,
  isWinner,
}: {
  site: SiteResult;
  isWinner: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        isWinner
          ? "border-yellow-400/40 bg-yellow-400/5"
          : "border-border bg-surface"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg truncate">{hostOf(site.url)}</h3>
        {isWinner && (
          <span className="text-xs bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded-full font-semibold">
            WINNER
          </span>
        )}
      </div>
      <ScoreBar label="Performance" score={site.performance} />
      <ScoreBar label="SEO" score={site.seo} />
      <ScoreBar label="Accessibility" score={site.accessibility} />
      <ScoreBar label="Best Practices" score={site.bestPractices} />
    </div>
  );
}

function MetricsCard({ site }: { site: SiteResult }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="font-bold text-sm text-muted mb-3">
        {hostOf(site.url)} — Core Web Vitals
      </h3>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric label="First Contentful Paint" value={site.fcp} />
        <Metric label="Largest Contentful Paint" value={site.lcp} />
        <Metric label="Cumulative Layout Shift" value={site.cls} />
        <Metric label="Total Blocking Time" value={site.tbt} />
        <Metric label="Speed Index" value={site.si} />
        <Metric
          label="Page Weight"
          value={
            site.totalBytes > 0
              ? `${(site.totalBytes / 1024 / 1024).toFixed(1)} MB`
              : "–"
          }
        />
      </div>
    </div>
  );
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const color = score >= 90 ? "bg-good" : score >= 50 ? "bg-warn" : "bg-danger";
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted">{label}</span>
        <span className="font-mono font-bold">{score}</span>
      </div>
      <div className="h-1.5 rounded-full bg-border">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-bg p-2">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-mono font-bold text-sm">{value}</p>
    </div>
  );
}

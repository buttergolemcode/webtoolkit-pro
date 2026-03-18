"use client";

import { useState } from "react";

interface Check {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

interface ScanResult {
  url: string;
  score: number;
  grade: string;
  checks: Check[];
  summary: { passed: number; warnings: number; failures: number };
}

const FREE_CHECK_LIMIT = 3;

export default function PrivacyScorePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setUnlocked(false);

    try {
      const res = await fetch("/api/privacyscore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  const gradeColor = (grade: string) => {
    if (grade === "A") return "text-good";
    if (grade === "B") return "text-emerald-300";
    if (grade === "C") return "text-warn";
    return "text-danger";
  };

  const freeChecks = result?.checks.slice(0, FREE_CHECK_LIMIT) ?? [];
  const lockedChecks = result?.checks.slice(FREE_CHECK_LIMIT) ?? [];
  const visibleChecks = unlocked ? result?.checks ?? [] : freeChecks;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold">
          <span className="text-emerald-400">PrivacyScore</span>
        </h1>
        <p className="mt-2 text-muted">
          Instant GDPR &amp; privacy check — find tracking, missing consent,
          data leaks
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleScan()}
            className="flex-1 rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-muted/50 focus:border-emerald-400 focus:outline-none"
          />
          <button
            onClick={handleScan}
            disabled={loading || !url.trim()}
            className="rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? "Scanning..." : "Scan"}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      </div>

      {result && (
        <div className="mt-8 space-y-6">
          {/* Score card — always free */}
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <p className="text-sm text-muted mb-1">Privacy Score</p>
            <div className="flex items-center justify-center gap-4">
              <span
                className={`text-6xl font-extrabold font-mono ${gradeColor(result.grade)}`}
              >
                {result.grade}
              </span>
              <div className="text-left">
                <p className="text-3xl font-bold">{result.score}/100</p>
                <p className="text-sm text-muted">
                  {result.summary.failures} issues &middot;{" "}
                  {result.summary.warnings} warnings &middot;{" "}
                  {result.summary.passed} passed
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted truncate">{result.url}</p>
          </div>

          {/* Free checks */}
          <div>
            <p className="text-xs text-muted mb-2 uppercase tracking-wider font-semibold">
              Free preview — {FREE_CHECK_LIMIT} of {result.checks.length} checks
            </p>
            <div className="rounded-xl border border-border bg-surface divide-y divide-border">
              {visibleChecks.map((check) => (
                <CheckRow key={check.id} check={check} />
              ))}
            </div>
          </div>

          {/* Paywall for remaining checks */}
          {!unlocked && lockedChecks.length > 0 && (
            <div className="relative">
              {/* Blurred teaser of locked checks */}
              <div className="pointer-events-none select-none blur-[6px] opacity-40 rounded-xl border border-border bg-surface divide-y divide-border">
                {lockedChecks.map((check) => (
                  <CheckRow key={check.id} check={check} />
                ))}
              </div>

              {/* Unlock overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="rounded-2xl border border-emerald-400/30 bg-surface/95 backdrop-blur-sm p-6 text-center max-w-sm shadow-xl">
                  <div className="text-3xl mb-2">🔒</div>
                  <p className="font-bold text-lg">
                    +{lockedChecks.length} more checks hidden
                  </p>
                  <p className="text-sm text-muted mt-1 mb-4">
                    Full report with all {result.checks.length} checks, detailed
                    GDPR references, fix instructions, and PDF export.
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-400 mb-3">
                    €79
                  </p>
                  <button
                    onClick={() => {
                      // TODO: PayPal Checkout integration
                      // For now: demo unlock for testing
                      setUnlocked(true);
                    }}
                    className="w-full rounded-lg bg-emerald-600 py-3 font-bold text-white transition-colors hover:bg-emerald-500"
                  >
                    Unlock Full Report — €79
                  </button>
                  <p className="text-xs text-muted mt-2">
                    One-time payment via PayPal. No subscription.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Share — always free */}
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <p className="text-muted text-sm mb-3">Share your score</p>
            <button
              onClick={() => {
                const host = (() => {
                  try {
                    return new URL(result.url).hostname;
                  } catch {
                    return result.url;
                  }
                })();
                const text = `${host} scored ${result.grade} (${result.score}/100) on PrivacyScore — ${result.summary.failures} privacy issues found. Check yours free: webtoolkit.pro/privacyscore`;
                navigator.clipboard.writeText(text);
              }}
              className="rounded-lg border border-emerald-400/30 px-4 py-2 text-sm text-emerald-400 hover:bg-emerald-400/10 transition-colors"
            >
              Copy result to clipboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckRow({ check }: { check: Check }) {
  return (
    <div className="flex items-start gap-3 p-4">
      <div className="mt-0.5">
        {check.status === "pass" ? (
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-good/20 text-good text-xs">
            ✓
          </span>
        ) : check.status === "warn" ? (
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-warn/20 text-warn text-xs">
            !
          </span>
        ) : (
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-danger/20 text-danger text-xs">
            ✗
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{check.label}</p>
        <p className="text-sm text-muted mt-0.5">{check.detail}</p>
      </div>
    </div>
  );
}

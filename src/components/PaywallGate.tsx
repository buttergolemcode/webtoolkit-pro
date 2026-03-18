"use client";

import { useState } from "react";

interface Props {
  tool: "speedrace" | "privacyscore" | "techlens";
  children: React.ReactNode;
  freePreview: React.ReactNode;
}

const PRICES: Record<string, { amount: string; label: string }> = {
  speedrace: { amount: "99.00", label: "Full SpeedRace Report — €99" },
  privacyscore: { amount: "79.00", label: "Full Privacy Report — €79" },
  techlens: { amount: "69.00", label: "Full TechLens Analysis — €69" },
};

export function PaywallGate({ tool, children, freePreview }: Props) {
  const [unlocked, setUnlocked] = useState(false);

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <>
      {freePreview}

      {/* Blurred premium content teaser */}
      <div className="relative mt-6">
        <div className="pointer-events-none select-none blur-sm opacity-50 max-h-48 overflow-hidden">
          {children}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/80 to-bg flex flex-col items-center justify-end pb-8">
          <div className="rounded-2xl border border-accent/30 bg-surface p-6 text-center max-w-md mx-4 shadow-lg shadow-accent/5">
            <p className="font-bold text-lg mb-1">
              {PRICES[tool].label}
            </p>
            <p className="text-sm text-muted mb-4">
              Unlock the complete report with all checks, detailed
              recommendations, and PDF export.
            </p>

            {/* PayPal Button placeholder — replaced with real SDK on deploy */}
            <button
              onClick={() => {
                // In production: trigger PayPal Checkout
                // For now: demo unlock
                const paypalClientId =
                  typeof window !== "undefined"
                    ? (window as unknown as Record<string, unknown>).__PAYPAL_CLIENT_ID
                    : null;

                if (!paypalClientId) {
                  // Demo mode — no PayPal configured
                  setUnlocked(true);
                  return;
                }

                // Real PayPal flow will be handled by PayPalCheckout component
                alert("PayPal integration pending — configure PAYPAL_CLIENT_ID");
              }}
              className="w-full rounded-lg bg-accent py-3 font-bold text-bg transition-colors hover:bg-accent-dim"
            >
              Unlock Full Report
            </button>
            <p className="text-xs text-muted mt-2">
              Secure payment via PayPal. One-time purchase.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

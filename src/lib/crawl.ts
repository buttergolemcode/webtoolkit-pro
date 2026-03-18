import * as cheerio from "cheerio";

const UA =
  "Mozilla/5.0 (compatible; WebToolkitBot/1.0; +https://webtoolkit.pro)";

export interface CrawlResult {
  url: string;
  status: number;
  headers: Record<string, string>;
  html: string;
  $: cheerio.CheerioAPI;
  loadTimeMs: number;
  bodyBytes: number;
}

export async function crawl(url: string): Promise<CrawlResult> {
  const normalized = url.startsWith("http") ? url : `https://${url}`;
  const start = Date.now();

  const res = await fetch(normalized, {
    headers: { "User-Agent": UA },
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
  });

  const html = await res.text();
  const loadTimeMs = Date.now() - start;
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => {
    headers[k] = v;
  });

  return {
    url: normalized,
    status: res.status,
    headers,
    html,
    $: cheerio.load(html),
    loadTimeMs,
    bodyBytes: new TextEncoder().encode(html).byteLength,
  };
}

export interface PsiResult {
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

export async function fetchPsi(url: string): Promise<PsiResult> {
  const params = new URLSearchParams({ url, strategy: "mobile" });
  ["PERFORMANCE", "SEO", "ACCESSIBILITY", "BEST_PRACTICES"].forEach((c) =>
    params.append("category", c)
  );

  const key = process.env.GOOGLE_PSI_KEY;
  if (key) params.set("key", key);

  const res = await fetch(
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`,
    { signal: AbortSignal.timeout(90000) }
  );

  if (!res.ok) throw new Error(`PSI ${res.status}`);

  const d = await res.json();
  const c = d.lighthouseResult?.categories ?? {};
  const a = d.lighthouseResult?.audits ?? {};

  return {
    performance: Math.round((c.performance?.score ?? 0) * 100),
    seo: Math.round((c.seo?.score ?? 0) * 100),
    accessibility: Math.round((c.accessibility?.score ?? 0) * 100),
    bestPractices: Math.round((c["best-practices"]?.score ?? 0) * 100),
    fcp: a["first-contentful-paint"]?.displayValue ?? "–",
    lcp: a["largest-contentful-paint"]?.displayValue ?? "–",
    cls: a["cumulative-layout-shift"]?.displayValue ?? "–",
    tbt: a["total-blocking-time"]?.displayValue ?? "–",
    si: a["speed-index"]?.displayValue ?? "–",
    totalBytes: a["total-byte-weight"]?.numericValue ?? 0,
    screenshotData:
      a["final-screenshot"]?.details?.data ?? null,
  };
}

export function detectTech(
  $: cheerio.CheerioAPI,
  html: string,
  headers: Record<string, string>
): Record<string, string[]> {
  const tech: Record<string, string[]> = {
    frameworks: [],
    cms: [],
    analytics: [],
    cdn: [],
    hosting: [],
    javascript: [],
    css: [],
    fonts: [],
    security: [],
    other: [],
  };

  const lh = html.toLowerCase();

  // Frameworks
  if (lh.includes("__next") || lh.includes("_next/static")) tech.frameworks.push("Next.js");
  if (lh.includes("__nuxt")) tech.frameworks.push("Nuxt");
  if (lh.includes("ng-version") || lh.includes("ng-app")) tech.frameworks.push("Angular");
  if (lh.includes("data-reactroot") || lh.includes("__react")) tech.frameworks.push("React");
  if (lh.includes("data-v-") || lh.includes("vue.")) tech.frameworks.push("Vue.js");
  if (lh.includes("data-svelte") || lh.includes("svelte-") || lh.includes("__svelte")) tech.frameworks.push("Svelte");
  if (lh.includes("data-astro-") || lh.includes("astro-island")) tech.frameworks.push("Astro");
  if (lh.includes("gatsby-") || lh.includes("___gatsby")) tech.frameworks.push("Gatsby");
  if (lh.includes("__remix") || lh.includes("remix-run")) tech.frameworks.push("Remix");

  // CMS — use stricter patterns to avoid false positives from page content
  if (lh.includes("wp-content") || lh.includes("wp-includes")) tech.cms.push("WordPress");
  if (lh.includes("cdn.shopify.com") || lh.includes("shopify-section")) tech.cms.push("Shopify");
  if ($('meta[name="generator"][content*="Wix"]').length > 0 || lh.includes("wix-code-sdk")) tech.cms.push("Wix");
  if (lh.includes("squarespace.com/universal") || lh.includes("squarespace-cdn")) tech.cms.push("Squarespace");
  if (lh.includes("webflow.com") && lh.includes("w-webflow-badge")) tech.cms.push("Webflow");
  if ($('meta[name="generator"][content*="TYPO3"]').length > 0) tech.cms.push("TYPO3");
  if ($('meta[name="generator"][content*="Joomla"]').length > 0) tech.cms.push("Joomla");
  if ($('meta[name="generator"][content*="Drupal"]').length > 0 || lh.includes("drupal.js")) tech.cms.push("Drupal");
  if ($('meta[name="generator"][content*="Ghost"]').length > 0) tech.cms.push("Ghost");
  if (lh.includes("contentful.com/spaces/")) tech.cms.push("Contentful");
  if (lh.includes("/strapi/") || headers["x-powered-by"]?.includes("Strapi")) tech.cms.push("Strapi");

  // Analytics
  if (lh.includes("google-analytics") || lh.includes("gtag") || lh.includes("googletagmanager"))
    tech.analytics.push("Google Analytics");
  if (lh.includes("plausible")) tech.analytics.push("Plausible");
  if (lh.includes("matomo") || lh.includes("piwik")) tech.analytics.push("Matomo");
  if (lh.includes("hotjar")) tech.analytics.push("Hotjar");
  if (lh.includes("clarity.ms")) tech.analytics.push("Microsoft Clarity");
  if (lh.includes("fbq(") || lh.includes("facebook.net/en_US/fbevents"))
    tech.analytics.push("Facebook Pixel");
  if (lh.includes("segment.")) tech.analytics.push("Segment");

  // CDN
  if (lh.includes("cloudflare")) tech.cdn.push("Cloudflare");
  if (lh.includes("fastly")) tech.cdn.push("Fastly");
  if (lh.includes("akamai")) tech.cdn.push("Akamai");
  if (lh.includes("cdn.jsdelivr")) tech.cdn.push("jsDelivr");
  if (lh.includes("unpkg.com")) tech.cdn.push("unpkg");
  if (lh.includes("cdnjs")) tech.cdn.push("cdnjs");

  // Hosting (from headers)
  const server = headers["server"]?.toLowerCase() ?? "";
  if (server.includes("vercel") || lh.includes("vercel")) tech.hosting.push("Vercel");
  if (server.includes("netlify") || lh.includes("netlify")) tech.hosting.push("Netlify");
  if (server.includes("cloudflare")) tech.hosting.push("Cloudflare Pages");
  if (server.includes("nginx")) tech.hosting.push("Nginx");
  if (server.includes("apache")) tech.hosting.push("Apache");
  if (headers["x-powered-by"]?.includes("Express")) tech.hosting.push("Express.js");

  // JS Libraries
  if (lh.includes("jquery")) tech.javascript.push("jQuery");
  if (lh.includes("lodash")) tech.javascript.push("Lodash");
  if (lh.includes("bootstrap")) tech.javascript.push("Bootstrap");
  if (lh.includes("gsap") || lh.includes("greensock")) tech.javascript.push("GSAP");
  if (lh.includes("framer-motion")) tech.javascript.push("Framer Motion");
  if (lh.includes("alpine")) tech.javascript.push("Alpine.js");
  if (lh.includes("htmx")) tech.javascript.push("htmx");

  // CSS
  if (lh.includes("tailwind")) tech.css.push("Tailwind CSS");
  if (lh.includes("styled-components")) tech.css.push("Styled Components");
  if (lh.includes("emotion")) tech.css.push("Emotion");
  if (lh.includes("bulma")) tech.css.push("Bulma");
  if (lh.includes("material-ui") || lh.includes("mui")) tech.css.push("MUI");

  // Fonts
  if (lh.includes("fonts.googleapis.com")) tech.fonts.push("Google Fonts (external)");
  if (lh.includes("use.typekit.net")) tech.fonts.push("Adobe Fonts");
  if (lh.includes("fonts.bunny.net")) tech.fonts.push("Bunny Fonts");

  // Security
  if (headers["strict-transport-security"]) tech.security.push("HSTS");
  if (headers["content-security-policy"]) tech.security.push("CSP");
  if (headers["x-frame-options"]) tech.security.push("X-Frame-Options");
  if (headers["x-content-type-options"]) tech.security.push("X-Content-Type-Options");
  if (headers["referrer-policy"]) tech.security.push("Referrer-Policy");
  if (headers["permissions-policy"]) tech.security.push("Permissions-Policy");

  // Cookie consent
  if (
    lh.includes("cookiebot") ||
    lh.includes("onetrust") ||
    lh.includes("usercentrics") ||
    lh.includes("borlabs") ||
    lh.includes("complianz") ||
    lh.includes("cookieconsent")
  )
    tech.other.push("Cookie Consent Tool");

  // Remove empty categories
  for (const key of Object.keys(tech)) {
    if (tech[key].length === 0) delete tech[key];
  }

  return tech;
}

export function privacyChecks(
  $: cheerio.CheerioAPI,
  html: string,
  headers: Record<string, string>,
  url: string
): { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string }[] {
  const lh = html.toLowerCase();
  const checks = [];

  // HTTPS
  checks.push({
    id: "https",
    label: "HTTPS Encryption",
    status: url.startsWith("https") ? ("pass" as const) : ("fail" as const),
    detail: url.startsWith("https")
      ? "Site uses HTTPS"
      : "No HTTPS — data transmitted in plain text",
  });

  // Google Fonts
  const extFonts =
    lh.includes("fonts.googleapis.com") || lh.includes("fonts.gstatic.com");
  checks.push({
    id: "google-fonts",
    label: "Google Fonts (external)",
    status: extFonts ? ("fail" as const) : ("pass" as const),
    detail: extFonts
      ? "Google Fonts loaded externally — transfers visitor IPs to Google (US)"
      : "No external Google Fonts detected",
  });

  // Cookie banner
  const bannerKeywords = [
    "cookieconsent",
    "cookie-consent",
    "cookie-banner",
    "cookiebot",
    "onetrust",
    "usercentrics",
    "borlabs-cookie",
    "real-cookie-banner",
    "complianz",
    "tarteaucitron",
  ];
  const hasBanner = bannerKeywords.some((k) => lh.includes(k));
  checks.push({
    id: "cookie-consent",
    label: "Cookie Consent Banner",
    status: hasBanner ? ("pass" as const) : ("fail" as const),
    detail: hasBanner
      ? "Cookie consent mechanism detected"
      : "No cookie consent banner found",
  });

  // Tracking before consent
  const hasTracking =
    lh.includes("google-analytics") ||
    lh.includes("googletagmanager") ||
    lh.includes("gtag(") ||
    lh.includes("fbq(") ||
    lh.includes("hotjar");
  checks.push({
    id: "tracking",
    label: "Tracking Scripts",
    status: hasTracking && !hasBanner ? ("fail" as const) : hasTracking ? ("warn" as const) : ("pass" as const),
    detail: hasTracking
      ? hasBanner
        ? "Tracking detected — verify it loads only after consent"
        : "Tracking scripts load without consent mechanism"
      : "No problematic tracking scripts detected",
  });

  // Impressum
  const hasImpressum =
    $('a[href*="impressum"], a[href*="imprint"]').length > 0 ||
    lh.includes("/impressum");
  checks.push({
    id: "impressum",
    label: "Legal Notice (Impressum)",
    status: hasImpressum ? ("pass" as const) : ("warn" as const),
    detail: hasImpressum
      ? "Impressum link found"
      : "No Impressum found — required for German commercial websites",
  });

  // Privacy policy
  const hasPrivacy =
    $('a[href*="datenschutz"], a[href*="privacy"]').length > 0 ||
    lh.includes("/datenschutz") ||
    lh.includes("/privacy");
  checks.push({
    id: "privacy-policy",
    label: "Privacy Policy",
    status: hasPrivacy ? ("pass" as const) : ("fail" as const),
    detail: hasPrivacy
      ? "Privacy policy link found"
      : "No privacy policy found — required by GDPR",
  });

  // Security headers
  const secHeaders = [
    "strict-transport-security",
    "content-security-policy",
    "x-frame-options",
    "x-content-type-options",
  ];
  const missingHeaders = secHeaders.filter((h) => !headers[h]);
  checks.push({
    id: "sec-headers",
    label: "Security Headers",
    status:
      missingHeaders.length === 0
        ? ("pass" as const)
        : missingHeaders.length <= 2
          ? ("warn" as const)
          : ("fail" as const),
    detail:
      missingHeaders.length === 0
        ? "All critical security headers present"
        : `Missing: ${missingHeaders.join(", ")}`,
  });

  // Third-party data transfers
  const usThirdParty = [
    "google.com",
    "googleapis.com",
    "gstatic.com",
    "facebook.net",
    "facebook.com",
    "doubleclick.net",
    "amazon-adsystem.com",
    "hotjar.com",
    "clarity.ms",
  ];
  const foundUS = usThirdParty.filter((d) => lh.includes(d));
  checks.push({
    id: "us-transfer",
    label: "US Data Transfers",
    status: foundUS.length === 0 ? ("pass" as const) : foundUS.length <= 2 ? ("warn" as const) : ("fail" as const),
    detail:
      foundUS.length === 0
        ? "No US data transfers detected"
        : `Connections to ${foundUS.length} US services: ${foundUS.slice(0, 3).join(", ")}`,
  });

  return checks;
}

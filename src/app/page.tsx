export default function Home() {
  return (
    <>
      <section className="relative py-24 px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-1.5 text-sm text-accent">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            3 free tools — no signup required
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
            Analyze any website
            <span className="block text-accent">in seconds</span>
          </h1>
          <p className="mt-6 text-lg text-muted max-w-2xl mx-auto leading-relaxed">
            Race sites against each other, scan for privacy issues, or detect
            the full tech stack. Powered by live crawling — not AI guessing.
          </p>
        </div>
      </section>

      <section className="pb-24 px-4">
        <div className="mx-auto max-w-5xl grid gap-6 sm:grid-cols-3">
          <ToolCard
            href="/speedrace"
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            }
            name="SpeedRace"
            tagline="Race two websites"
            desc="Side-by-side performance comparison with Lighthouse scores, Core Web Vitals, and a visual loading race."
            color="text-yellow-400"
            bgColor="bg-yellow-400/10"
            borderColor="border-yellow-400/20"
          />
          <ToolCard
            href="/privacyscore"
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            }
            name="PrivacyScore"
            tagline="GDPR & privacy check"
            desc="Instant scan for privacy issues: tracking scripts, cookie consent, data transfers, missing policies."
            color="text-emerald-400"
            bgColor="bg-emerald-400/10"
            borderColor="border-emerald-400/20"
          />
          <ToolCard
            href="/techlens"
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            }
            name="TechLens"
            tagline="Detect any tech stack"
            desc="Frameworks, CMS, analytics, CDN, hosting, JS libs — see exactly what powers any website."
            color="text-violet-400"
            bgColor="bg-violet-400/10"
            borderColor="border-violet-400/20"
          />
        </div>
      </section>

      <section className="border-t border-border py-20 px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold">Why WebToolkit?</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3 text-left">
            <div>
              <h3 className="font-semibold text-accent mb-2">Live crawling</h3>
              <p className="text-sm text-muted">
                We actually fetch and analyze your site in real-time. No cached
                data, no AI hallucinations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-accent mb-2">No signup</h3>
              <p className="text-sm text-muted">
                Enter a URL, get results. No account needed for the free tier.
                Premium reports available instantly via PayPal.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-accent mb-2">Privacy-first</h3>
              <p className="text-sm text-muted">
                We don&apos;t store your data. Analysis happens on-demand and
                results are not cached on our servers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ToolCard({
  href,
  icon,
  name,
  tagline,
  desc,
  color,
  bgColor,
  borderColor,
}: {
  href: string;
  icon: React.ReactNode;
  name: string;
  tagline: string;
  desc: string;
  color: string;
  bgColor: string;
  borderColor: string;
}) {
  return (
    <a
      href={href}
      className={`group rounded-2xl border ${borderColor} ${bgColor} p-6 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-accent/5`}
    >
      <div className={`mb-4 inline-flex rounded-xl p-2.5 ${bgColor} ${color}`}>
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          {icon}
        </svg>
      </div>
      <h3 className="text-lg font-bold">{name}</h3>
      <p className={`text-sm ${color} mb-2`}>{tagline}</p>
      <p className="text-sm text-muted leading-relaxed">{desc}</p>
      <div className="mt-4 text-sm font-medium text-accent group-hover:underline">
        Try it free →
      </div>
    </a>
  );
}

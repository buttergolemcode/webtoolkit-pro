import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "WebToolkit — Speed, Privacy & Tech Analysis for Any Website",
  description:
    "Race websites against each other, scan for privacy issues, and detect any site's tech stack. Free instant analysis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full bg-bg text-fg font-sans antialiased flex flex-col">
        <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
          <div className="mx-auto max-w-6xl flex items-center justify-between h-14 px-4">
            <a href="/" className="font-bold text-lg text-accent">
              WebToolkit
            </a>
            <div className="flex gap-6 text-sm text-muted">
              <a href="/speedrace" className="hover:text-fg transition-colors">
                SpeedRace
              </a>
              <a
                href="/privacyscore"
                className="hover:text-fg transition-colors"
              >
                PrivacyScore
              </a>
              <a href="/techlens" className="hover:text-fg transition-colors">
                TechLens
              </a>
            </div>
          </div>
        </nav>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-muted">
          <div className="mx-auto max-w-6xl px-4">
            WebToolkit &copy; {new Date().getFullYear()} &middot;{" "}
            <a href="/privacy" className="hover:text-fg">
              Privacy
            </a>{" "}
            &middot;{" "}
            <a href="/imprint" className="hover:text-fg">
              Imprint
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/site/SiteNav";
import { DISTRICTS } from "@/lib/districts";

export const metadata: Metadata = {
  title: "Quick Portfolio",
  description:
    "The fast, no-3D overview of Majid's data work — for recruiters and anyone short on time.",
};

const FOCUS_AREAS = [
  "Python",
  "Data Analysis",
  "Business Intelligence",
  "Dashboards & Reporting",
  "Machine Learning",
  "Continuous Learning",
];

export default function PortfolioPage() {
  return (
    <div className="scanlines relative min-h-dvh bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(80% 100% at 50% 0%, rgba(55,224,255,0.1), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl px-6 pb-16">
        <SiteNav current="/portfolio" />

        <main className="animate-drift-up">
          <p className="mt-8 font-mono text-[11px] tracking-[0.4em] text-cyan/80">
            QUICK PORTFOLIO — THE DIRECT ROUTE
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Majid · DataWithMajid
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            I work with data — turning raw numbers into analysis, dashboards and
            models. Data City is my portfolio built as an explorable world; this
            page is the fast lane for visitors who just need the essentials.
          </p>

          <section className="mt-10">
            <h2 className="font-mono text-xs tracking-[0.3em] text-muted">FOCUS AREAS</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {FOCUS_AREAS.map((area) => (
                <span
                  key={area}
                  className="holo-chip rounded-sm px-4 py-2 text-sm text-foreground"
                >
                  {area}
                </span>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-mono text-xs tracking-[0.3em] text-muted">THE DISTRICTS</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {DISTRICTS.map((district) => (
                <div
                  key={district.id}
                  className="holo-panel rounded-sm p-4"
                  style={{ borderLeft: `2px solid ${district.accent}` }}
                >
                  <h3 className="font-semibold text-foreground">{district.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{district.role}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="holo-panel mt-10 rounded-sm p-6">
            <h2 className="font-mono text-xs tracking-[0.3em] text-muted">STATUS</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Data City is under active construction. Detailed case studies,
              project write-ups and the full resume are being moved into their
              districts milestone by milestone — no filler content will be
              published in the meantime.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="mailto:majidcamille1698@gmail.com"
                className="rounded-sm border border-cyan/60 bg-cyan/10 px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-cyan transition hover:bg-cyan/20"
              >
                CONTACT ME
              </a>
              <Link
                href="/"
                className="holo-chip rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-muted"
              >
                EXPLORE THE 3D CITY
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

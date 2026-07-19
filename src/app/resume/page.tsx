import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/site/SiteNav";
import { availableExternalLinks, PROFILE } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Resume",
  description: "Majid's resume request route and verified education.",
};

export default function ResumePage() {
  return (
    <div className="scanlines relative min-h-dvh bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(80% 100% at 50% 0%, rgba(167,139,255,0.1), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl px-6 pb-16">
        <SiteNav current="/resume" />

        <main className="animate-drift-up">
          <p className="mt-8 font-mono text-[11px] tracking-[0.4em] text-violet/90">
            INSIGHTS TOWER - CREDENTIALS ARCHIVE
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Resume
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            No resume PDF is published yet. This route keeps the verified
            education visible and points visitors to the direct email request
            channel.
          </p>

          <section className="mt-10">
            <h2 className="font-mono text-xs tracking-[0.3em] text-muted">EDUCATION</h2>
            <div className="mt-4 grid gap-3">
              {PROFILE.education.map((entry) => (
                <article key={`${entry.degree}-${entry.institution}`} className="holo-panel rounded-sm p-4">
                  <h3 className="font-semibold text-foreground">
                    {entry.degree}, {entry.field}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{entry.institution}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-mono text-xs tracking-[0.3em] text-muted">PUBLIC LINKS</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {availableExternalLinks().map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener"
                  className="holo-chip rounded-sm px-4 py-2 font-mono text-xs tracking-[0.16em] text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>

          <div className="holo-panel mt-10 rounded-sm p-6">
            <p className="font-mono text-xs tracking-[0.3em] text-muted">DIRECT CHANNEL</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Request the current resume directly by email. Certifications are
              not listed because none were supplied.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="rounded-sm border border-violet/60 bg-violet/10 px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-violet transition hover:bg-violet/20"
              >
                REQUEST RESUME BY EMAIL
              </a>
              <Link
                href="/portfolio"
                className="holo-chip rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-muted"
              >
                QUICK PORTFOLIO
              </Link>
            </div>
          </div>

          <Link
            href="/"
            className="holo-chip mt-10 inline-block rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-muted"
          >
            RETURN TO DATA CITY
          </Link>
        </main>
      </div>
    </div>
  );
}

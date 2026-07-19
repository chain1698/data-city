import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/site/SiteNav";
import { availableExternalLinks, FEATURED_PROJECT, PROFILE } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects from the Command Hub featuring the TrustTorch data pipeline.",
};

export default function ProjectsPage() {
  return (
    <div className="scanlines relative min-h-dvh bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(80% 100% at 50% 0%, rgba(255,106,95,0.09), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl px-6 pb-16">
        <SiteNav current="/projects" />

        <main className="animate-drift-up">
          <p className="mt-8 font-mono text-[11px] tracking-[0.4em] text-coral/90">
            COMMAND HUB - PROJECT REGISTRY
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Projects
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Real project case studies deploy here as they are documented, each
            with verified context, data work and outcome. Candidate projects
            stay out of the public site until Majid approves the claims.
          </p>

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

          <article className="holo-panel mt-10 rounded-sm p-6" style={{ borderLeft: "2px solid var(--coral)" }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[10px] tracking-[0.3em] text-coral/80">
                BAY 01 - DEPLOYED
              </p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-muted">
                {FEATURED_PROJECT.note.toUpperCase()}
              </p>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
              {FEATURED_PROJECT.title}
              <span className="text-muted"> - {FEATURED_PROJECT.subtitle}</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{FEATURED_PROJECT.summary}</p>

            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FEATURED_PROJECT.stats.map((stat) => (
                <div key={stat.label} className="rounded-sm border border-line px-3 py-2">
                  <dt className="font-mono text-[9px] tracking-[0.2em] text-muted">
                    {stat.label.toUpperCase()}
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-coral">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {FEATURED_PROJECT.exclusionDetail} Sources: {FEATURED_PROJECT.sources}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{FEATURED_PROJECT.validation}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {FEATURED_PROJECT.methods.map((method) => (
                <span
                  key={method}
                  className="holo-chip rounded-sm px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-muted"
                >
                  {method.toUpperCase()}
                </span>
              ))}
            </div>

            <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-foreground/90">
              {FEATURED_PROJECT.outcome}
            </p>
          </article>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[2, 3].map((slot) => (
              <div
                key={slot}
                className="holo-panel flex min-h-32 flex-col items-center justify-center rounded-sm border-dashed p-6 text-center"
              >
                <p className="font-mono text-[10px] tracking-[0.3em] text-coral/80">
                  BAY 0{slot}
                </p>
                <p className="mt-2 font-mono text-xs tracking-[0.15em] text-muted">
                  HONESTLY RESERVED
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener"
              className="rounded-sm border border-coral/60 bg-coral/10 px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-coral transition hover:bg-coral/20"
            >
              OPEN GITHUB PROFILE
            </a>
            <Link
              href="/"
              className="holo-chip rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-muted"
            >
              RETURN TO DATA CITY
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

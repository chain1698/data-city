import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/site/SiteNav";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects from the Command Hub — currently being documented.",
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
            COMMAND HUB — PROJECT REGISTRY
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Projects
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Real project case studies are being documented and will deploy here
            with a dedicated milestone — each with its context, data work and
            outcome. Nothing gets published as filler.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="holo-panel flex min-h-40 flex-col items-center justify-center rounded-sm border-dashed p-6 text-center"
              >
                <p className="font-mono text-[10px] tracking-[0.3em] text-coral/80">
                  BAY 0{slot}
                </p>
                <p className="mt-2 font-mono text-xs tracking-[0.15em] text-muted">
                  RESERVED FOR DEPLOYMENT
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/"
            className="holo-chip mt-10 inline-block rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-muted"
          >
            ← RETURN TO DATA CITY
          </Link>
        </main>
      </div>
    </div>
  );
}

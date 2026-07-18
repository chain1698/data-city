"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";

const TITLE = "DATA CITY";

interface LandingScreenProps {
  onEnter: () => void;
  /** false when WebGL is unavailable — swaps the primary CTA for lightweight mode. */
  webglAvailable: boolean;
}

const SECONDARY_LINKS = [
  { href: "/portfolio", label: "QUICK PORTFOLIO" },
  { href: "/projects", label: "PROJECTS" },
  { href: "/resume", label: "RESUME" },
];

export default function LandingScreen({ onEnter, webglAvailable }: LandingScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Read the media query directly instead of the store: the store value is
    // set by a parent effect AFTER this one runs, and reacting to that flip
    // used to recreate the timeline mid-flight.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".js-brand", { y: -18, autoAlpha: 0, duration: 0.6 })
        .from(
          ".js-letter",
          { yPercent: 115, autoAlpha: 0, stagger: 0.04, duration: 0.75 },
          "-=0.25",
        )
        .from(".js-rule", { scaleX: 0, duration: 0.7, ease: "power2.inOut" }, "-=0.4")
        .from(".js-sub", { y: 14, autoAlpha: 0, duration: 0.6 }, "-=0.35")
        .from(".js-cta", { y: 20, autoAlpha: 0, stagger: 0.09, duration: 0.55 }, "-=0.25")
        .from(".js-foot", { autoAlpha: 0, duration: 0.8 }, "-=0.2");
    }, rootRef);

    // Fail-safe: `.from()` hides elements up front and only reveals them if
    // the timeline finishes. If the ticker is starved or the timeline is
    // interrupted (throttled tab, dev remounts, ...), content must never stay
    // stranded invisible — after the timeline's natural runtime, strip all
    // GSAP inline styles. On the happy path this is a visual no-op because
    // `.from()` ends at the element's natural state anyway.
    const failSafe = window.setTimeout(() => ctx.revert(), 4500);

    return () => {
      window.clearTimeout(failSafe);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="scanlines fixed inset-0 z-30 flex flex-col overflow-hidden bg-background"
    >
      {/* Atmosphere: horizon glow + perspective grid floor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 100%, rgba(55,224,255,0.16), rgba(167,139,255,0.07) 42%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="landing-grid pointer-events-none absolute inset-x-[-40%] bottom-[-6%] h-[55%]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40"
        style={{
          background: "linear-gradient(to bottom, rgba(4,6,12,0.9), transparent)",
        }}
      />

      <header className="js-brand relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <p className="font-mono text-xs tracking-[0.35em] text-muted">
          DATAWITHMAJID<span className="text-cyan">{"//"}</span>PORTFOLIO
        </p>
        <p className="hidden font-mono text-xs tracking-[0.2em] text-muted sm:block">
          EST. DISTRICTS: 05
        </p>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="js-sub mb-5 font-mono text-[11px] tracking-[0.5em] text-cyan/80 sm:text-xs">
          A THIRD-PERSON DATA PORTFOLIO
        </p>

        <h1
          aria-label={TITLE}
          className="text-glow-cyan select-none text-[13vw] font-semibold leading-none tracking-tight text-foreground sm:text-8xl md:text-9xl"
        >
          {TITLE.split("").map((char, i) => (
            <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
              <span className="js-letter inline-block">
                {char === " " ? " " : char}
              </span>
            </span>
          ))}
        </h1>

        <div className="js-rule mt-6 h-px w-48 origin-center bg-gradient-to-r from-transparent via-cyan/70 to-transparent sm:w-72" />

        <p className="js-sub mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          A futuristic city built from Majid&apos;s work in data. Walk its neon
          districts — Python research, dashboards, machine-learning towers and a
          living knowledge archive — or jump straight to the essentials.
        </p>

        {/* Primary CTA on its own row, above the secondary actions. */}
        <div className="mt-10 flex flex-col items-center gap-4">
          {webglAvailable ? (
            <button
              type="button"
              onClick={onEnter}
              className="js-cta group relative rounded-sm border border-cyan/60 bg-cyan/10 px-10 py-4 font-mono text-base tracking-[0.25em] text-cyan transition hover:bg-cyan/20 hover:shadow-[0_0_30px_-6px_var(--cyan)]"
            >
              ENTER DATA CITY
              <span
                aria-hidden
                className="absolute inset-x-2 -bottom-px h-px bg-gradient-to-r from-transparent via-cyan to-transparent opacity-60 transition group-hover:opacity-100"
              />
            </button>
          ) : (
            <>
              <p className="js-cta max-w-md text-sm leading-relaxed text-amber">
                Your browser doesn&apos;t support WebGL, so the 3D city can&apos;t
                start here. You can still visit every district in lightweight mode.
              </p>
              <button
                type="button"
                onClick={onEnter}
                className="js-cta rounded-sm border border-amber/60 bg-amber/10 px-10 py-4 font-mono text-base tracking-[0.25em] text-amber transition hover:bg-amber/20"
              >
                USE LIGHTWEIGHT MODE
              </button>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            {SECONDARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="js-cta holo-chip rounded-sm px-5 py-3 font-mono text-xs tracking-[0.2em] text-muted"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </main>

      <footer className="js-foot relative z-10 flex items-center justify-center px-6 pb-6">
        <p className="font-mono text-[10px] tracking-[0.25em] text-muted/70">
          3D EXPERIENCE — DESKTOP RECOMMENDED · LIGHTWEIGHT MODE ON MOBILE
        </p>
      </footer>
    </div>
  );
}

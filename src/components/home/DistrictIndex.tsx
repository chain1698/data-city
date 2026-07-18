"use client";

import Link from "next/link";
import { DISTRICTS } from "@/lib/districts";

interface DistrictIndexProps {
  reason: "mobile" | "no-webgl";
  onBack: () => void;
}

/**
 * Lightweight, non-3D presentation of the city. Serves small screens and
 * browsers without WebGL — same content, zero WebGL cost.
 */
export default function DistrictIndex({ reason, onBack }: DistrictIndexProps) {
  return (
    <div className="scanlines fixed inset-0 z-30 overflow-y-auto bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72"
        style={{
          background:
            "radial-gradient(90% 100% at 50% 0%, rgba(55,224,255,0.1), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-2xl px-6 py-10">
        <button
          type="button"
          onClick={onBack}
          className="holo-chip rounded-sm px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-muted"
        >
          ← BACK
        </button>

        <p className="mt-8 font-mono text-[11px] tracking-[0.4em] text-cyan/80">
          CITY INDEX
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">
          Data City districts
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {reason === "no-webgl"
            ? "Your browser doesn't support WebGL, so you're viewing the lightweight city index."
            : "You're on a small screen, so you're viewing the lightweight city index."}{" "}
          The full explorable 3D city is available on a desktop browser.
        </p>

        <div className="mt-8 flex flex-col gap-4">
          {DISTRICTS.map((district, i) => (
            <article
              key={district.id}
              className="holo-panel animate-drift-up rounded-sm p-5"
              style={{
                borderLeft: `2px solid ${district.accent}`,
                animationDelay: `${i * 90}ms`,
              }}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold text-foreground">{district.name}</h2>
                <span
                  className="font-mono text-[10px] tracking-[0.2em]"
                  style={{ color: district.accent }}
                >
                  D-0{i + 1}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] tracking-[0.15em] text-muted">
                {district.role.toUpperCase()}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{district.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3 pb-10">
          <Link
            href="/portfolio"
            className="holo-chip rounded-sm px-5 py-3 font-mono text-xs tracking-[0.2em] text-muted"
          >
            QUICK PORTFOLIO
          </Link>
          <Link
            href="/projects"
            className="holo-chip rounded-sm px-5 py-3 font-mono text-xs tracking-[0.2em] text-muted"
          >
            PROJECTS
          </Link>
          <Link
            href="/resume"
            className="holo-chip rounded-sm px-5 py-3 font-mono text-xs tracking-[0.2em] text-muted"
          >
            RESUME
          </Link>
        </div>
      </div>
    </div>
  );
}

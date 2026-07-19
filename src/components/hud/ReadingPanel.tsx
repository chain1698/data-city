"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { DISTRICTS } from "@/lib/districts";
import { CITY_NARRATIVE, HUB_STATIONS, type HubPanelBlock } from "@/lib/profile";
import { useCityStore } from "@/lib/store";

function Block({ block }: { block: HubPanelBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p className="mt-3 text-sm leading-relaxed text-muted">{block.text}</p>;
    case "stats":
      return (
        <dl className="mt-4 grid grid-cols-2 gap-2.5">
          {block.items.map((stat) => (
            <div key={stat.label} className="rounded-sm border border-line px-3 py-2">
              <dt className="font-mono text-[9px] tracking-[0.2em] text-muted">
                {stat.label.toUpperCase()}
              </dt>
              <dd className="mt-0.5 text-lg font-semibold text-coral">{stat.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "chips":
      return (
        <div className="mt-4 flex flex-wrap gap-2">
          {block.items.map((chip) => (
            <span
              key={chip}
              className="holo-chip rounded-sm px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-foreground/90"
            >
              {chip.toUpperCase()}
            </span>
          ))}
        </div>
      );
    case "links":
      return (
        <div className="mt-4 flex flex-col gap-2">
          {block.items.map((link) =>
            link.kind === "internal" ? (
              <Link
                key={link.href}
                href={link.href}
                className="holo-chip rounded-sm px-4 py-2.5 text-center font-mono text-[11px] tracking-[0.18em] text-coral"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                {...(link.kind === "external"
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="holo-chip rounded-sm px-4 py-2.5 text-center font-mono text-[11px] tracking-[0.18em] text-coral"
              >
                {link.label}
                {link.kind === "external" ? " · EXTERNAL LINK" : ""}
              </a>
            ),
          )}
        </div>
      );
    case "note":
      return (
        <p className="mt-3 border-t border-line pt-3 font-mono text-[10px] tracking-[0.12em] text-muted/80">
          {block.text}
        </p>
      );
  }
}

/**
 * Accessible reading overlay for Command Hub stations. Movement is paused
 * while it is open (PlayerCharacter checks store.hubPanel); Escape closes it
 * before any other Escape behaviour runs.
 */
export default function ReadingPanel() {
  const hubPanel = useCityStore((s) => s.hubPanel);
  const setHubPanel = useCityStore((s) => s.setHubPanel);
  const panelRef = useRef<HTMLDivElement>(null);

  // Move keyboard focus into the dialog when it opens.
  useEffect(() => {
    if (hubPanel) panelRef.current?.focus();
  }, [hubPanel]);

  if (!hubPanel) return null;
  const station = HUB_STATIONS[hubPanel];

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label={station.panel.title}
      className="holo-panel animate-drift-up pointer-events-auto fixed bottom-6 right-4 top-20 z-[25] w-[24rem] max-w-[92vw] overflow-y-auto rounded-sm p-6 outline-none sm:right-6"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10px] tracking-[0.25em] text-coral">
          {station.panel.kicker}
        </p>
        <button
          type="button"
          onClick={() => setHubPanel(null)}
          aria-label="Close panel"
          className="holo-chip rounded-sm px-2 py-1 font-mono text-xs text-muted"
        >
          ✕
        </button>
      </div>
      <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-foreground">
        {station.panel.title}
      </h2>

      {station.panel.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}

      {/* The five-district overview travels with the system panel. */}
      {hubPanel === "city-system" && (
        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
          <p className="font-mono text-[10px] tracking-[0.25em] text-muted">
            THE FIVE DISTRICTS
          </p>
          {DISTRICTS.map((district) => (
            <div
              key={district.id}
              className="rounded-sm border border-line p-3"
              style={{ borderLeft: `2px solid ${district.accent}` }}
            >
              <p className="text-sm font-semibold text-foreground">{district.name}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {CITY_NARRATIVE.districtStages[district.id]}
              </p>
            </div>
          ))}
        </div>
      )}

      <p className="mt-5 border-t border-line pt-3 font-mono text-[10px] tracking-[0.2em] text-muted/70">
        ESC — CLOSE PANEL
      </p>
    </aside>
  );
}

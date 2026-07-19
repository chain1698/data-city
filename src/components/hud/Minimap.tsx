"use client";

import { useEffect, useRef } from "react";
import { DISTRICTS, DISTRICT_MAP, CITY_RADIUS } from "@/lib/districts";
import { INTERIORS } from "@/lib/interiors";
import { playerState } from "@/lib/playerState";
import { readStoredMinimapVisible, useCityStore } from "@/lib/store";

/** World radius the radar maps to its edge — a margin beyond CITY_RADIUS so
 * district dots never sit flush against the rim. */
const RADAR_WORLD_RADIUS = CITY_RADIUS + 8;

function worldToPct(x: number, z: number): { left: string; top: string } {
  const clampedX = Math.max(-RADAR_WORLD_RADIUS, Math.min(RADAR_WORLD_RADIUS, x));
  const clampedZ = Math.max(-RADAR_WORLD_RADIUS, Math.min(RADAR_WORLD_RADIUS, z));
  return {
    left: `${50 + (clampedX / RADAR_WORLD_RADIUS) * 46}%`,
    top: `${50 + (clampedZ / RADAR_WORLD_RADIUS) * 46}%`,
  };
}

/**
 * Right-side holo-radar. District dots and the background are static React
 * output (their world positions never change); the player marker's position
 * and facing are pushed directly onto a DOM ref every animation frame
 * (rAF), never through React state, so the minimap never re-renders on its
 * own — matching the project's "no per-frame React state" rule.
 */
export default function Minimap() {
  const mode = useCityStore((s) => s.mode);
  const minimapVisible = useCityStore((s) => s.minimapVisible);
  const setMinimapVisible = useCityStore((s) => s.setMinimapVisible);
  const controlMode = useCityStore((s) => s.controlMode);
  const navTarget = useCityStore((s) => s.navTarget);
  const activeDistrict = useCityStore((s) => s.activeDistrict);
  const interior = useCityStore((s) => s.interior);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const setNavTarget = useCityStore((s) => s.setNavTarget);
  const focusDistrict = useCityStore((s) => s.focusDistrict);

  const markerRef = useRef<HTMLDivElement>(null);

  // Hydrate the persisted preference once, client-side only.
  useEffect(() => {
    setMinimapVisible(readStoredMinimapVisible());
  }, [setMinimapVisible]);

  // Player position + facing, written straight to the DOM every frame.
  useEffect(() => {
    if (interior || mode !== "city") return;
    let raf = 0;
    const tick = () => {
      const el = markerRef.current;
      if (el) {
        const { left, top } = worldToPct(playerState.position.x, playerState.position.z);
        el.style.left = left;
        el.style.top = top;
        el.style.transform = `translate(-50%, -50%) rotate(${(playerState.heading * 180) / Math.PI}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [interior, mode]);

  if (mode !== "city" || !minimapVisible) return null;

  const onDotClick = (id: (typeof DISTRICTS)[number]["id"]) => {
    if (controlMode === "player") setNavTarget(navTarget === id ? null : id);
    else focusDistrict(id);
  };

  return (
    <div className="pointer-events-none absolute bottom-24 right-4 hidden sm:block">
      <div className="holo-panel pointer-events-auto w-40 rounded-sm p-2.5 lg:w-48">
        <div className="flex items-center justify-between px-0.5">
          <p className="font-mono text-[9px] tracking-[0.25em] text-muted">RADAR</p>
          <button
            type="button"
            onClick={() => setMinimapVisible(false)}
            aria-label="Hide minimap"
            className="holo-chip rounded-sm px-1.5 py-0.5 font-mono text-[9px] text-muted"
          >
            ✕
          </button>
        </div>

        {interior ? (
          // Compact room card while indoors — the radar concept doesn't
          // apply once the plaza has unmounted.
          <div
            className="mt-2 rounded-sm border border-line p-2.5"
            style={{ borderLeft: `2px solid ${DISTRICT_MAP[interior].accent}` }}
          >
            <p className="text-xs font-semibold text-foreground">{DISTRICT_MAP[interior].name}</p>
            <p className="mt-1 font-mono text-[9px] tracking-[0.15em] text-muted">
              E AT THE GATE OR ESC TO LEAVE
            </p>
          </div>
        ) : (
          <div className="relative mt-2 aspect-square overflow-hidden rounded-full border border-line bg-black/30">
            <div
              aria-hidden
              className={`absolute inset-4 rounded-full border border-line/60 ${
                reducedMotion ? "" : "animate-pulse-soft"
              }`}
            />
            {DISTRICTS.map((d) => {
              const { left, top } = worldToPct(d.position[0], d.position[2]);
              const isTarget =
                controlMode === "player" ? navTarget === d.id : activeDistrict === d.id;
              const hasRoute = Boolean(INTERIORS[d.id].route);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onDotClick(d.id)}
                  aria-label={d.name}
                  data-active={isTarget}
                  className="holo-chip absolute flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-0"
                  style={
                    {
                      left,
                      top,
                      "--chip-accent": d.accent,
                      borderColor: d.accent,
                      background: d.accent,
                    } as React.CSSProperties
                  }
                >
                  {hasRoute && (
                    <span className="text-[7px] leading-none text-background">↗</span>
                  )}
                </button>
              );
            })}
            {/* Player marker — position/rotation driven imperatively via rAF */}
            <div
              ref={markerRef}
              aria-hidden
              className="absolute h-0 w-0"
              style={{
                left: "50%",
                top: "50%",
                borderLeft: "4px solid transparent",
                borderRight: "4px solid transparent",
                borderBottom: "8px solid var(--cyan)",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

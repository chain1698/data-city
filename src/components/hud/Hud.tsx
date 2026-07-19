"use client";

import { useEffect } from "react";
import Link from "next/link";
import { DISTRICTS, DISTRICT_MAP } from "@/lib/districts";
import { INTERIORS } from "@/lib/interiors";
import { HUB_STATIONS } from "@/lib/profile";
import { readIntroSeen, useCityStore } from "@/lib/store";
import { movementInput } from "@/lib/useMovementInput";
import { QUALITY_LABELS, QUALITY_ORDER } from "@/lib/quality";
import InteriorTransition from "./InteriorTransition";
import IntroOverlay from "./IntroOverlay";
import Minimap from "./Minimap";
import ReadingPanel from "./ReadingPanel";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** HTML interface layered above the 3D world. */
export default function Hud() {
  const controlMode = useCityStore((s) => s.controlMode);
  const activeDistrict = useCityStore((s) => s.activeDistrict);
  const panelDistrict = useCityStore((s) => s.panelDistrict);
  const nearbyDistrict = useCityStore((s) => s.nearbyDistrict);
  const navTarget = useCityStore((s) => s.navTarget);
  const interior = useCityStore((s) => s.interior);
  const nearExit = useCityStore((s) => s.nearExit);
  const requestInterior = useCityStore((s) => s.requestInterior);
  const introActive = useCityStore((s) => s.introActive);
  const hubNearby = useCityStore((s) => s.hubNearby);
  const hubPanel = useCityStore((s) => s.hubPanel);
  const exhibitNearby = useCityStore((s) => s.exhibitNearby);
  const exhibitPanel = useCityStore((s) => s.exhibitPanel);
  const controlsHelpVisible = useCityStore((s) => s.controlsHelpVisible);
  const setControlsHelpVisible = useCityStore((s) => s.setControlsHelpVisible);
  const setNavTarget = useCityStore((s) => s.setNavTarget);
  const setActiveDistrict = useCityStore((s) => s.setActiveDistrict);
  const focusDistrict = useCityStore((s) => s.focusDistrict);
  const resumeExploration = useCityStore((s) => s.resumeExploration);
  const closePanel = useCityStore((s) => s.closePanel);
  const setMode = useCityStore((s) => s.setMode);
  const quality = useCityStore((s) => s.quality);
  const setQuality = useCityStore((s) => s.setQuality);

  const panelId = panelDistrict ?? (controlMode === "cinematic" ? activeDistrict : null);
  const district = panelId ? DISTRICT_MAP[panelId] : null;

  // First visit: play the skippable introduction over the cinematic reveal.
  useEffect(() => {
    const store = useCityStore.getState();
    if (store.controlMode === "cinematic" && !readIntroSeen()) store.startIntro();
  }, []);

  // E inspects / opens stations / leaves at the exit gate, F enters a
  // district, Escape unwinds strictly: intro → reading panel → district
  // panel → interior. Escape never exits exploration itself.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const store = useCityStore.getState();

      // Intro skip: Enter, Space or Escape (plus the visible button).
      if (store.introActive) {
        if (event.code === "Enter" || event.code === "Space" || event.code === "Escape") {
          store.completeIntro();
          // A Space skip must not double as a queued jump.
          movementInput.jumpQueued = false;
          event.preventDefault();
        }
        return;
      }

      if (event.code === "KeyE") {
        if (store.controlMode !== "player" || store.hubPanel || store.exhibitPanel) return;
        if (store.interior) {
          if (store.nearExit && !store.panelDistrict) {
            store.requestInterior(null);
            event.preventDefault();
          } else if (store.interior === "command-hub" && store.hubNearby) {
            store.setHubPanel(store.hubNearby);
            event.preventDefault();
          } else if (store.interior !== "command-hub" && store.exhibitNearby !== null) {
            store.setExhibitPanel({ districtId: store.interior, index: store.exhibitNearby });
            event.preventDefault();
          }
        } else if (store.nearbyDistrict && !store.panelDistrict) {
          store.setPanelDistrict(store.nearbyDistrict);
          event.preventDefault();
        }
      } else if (event.code === "KeyF") {
        if (
          store.controlMode === "player" &&
          !store.interior &&
          !store.hubPanel &&
          store.nearbyDistrict
        ) {
          store.requestInterior(store.nearbyDistrict);
          event.preventDefault();
        }
      } else if (event.code === "KeyM") {
        store.toggleMinimap();
        event.preventDefault();
      } else if (event.code === "Escape") {
        if (store.hubPanel || store.exhibitPanel) {
          if (store.hubPanel) store.setHubPanel(null);
          if (store.exhibitPanel) store.setExhibitPanel(null);
          event.preventDefault();
        } else if (store.panelDistrict || store.activeDistrict) {
          store.closePanel();
          event.preventDefault();
        } else if (store.interior) {
          store.requestInterior(null);
          event.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const cycleQuality = () => {
    const index = QUALITY_ORDER.indexOf(quality);
    setQuality(QUALITY_ORDER[(index + 1) % QUALITY_ORDER.length]);
  };

  const onChipClick = (id: (typeof DISTRICTS)[number]["id"]) => {
    if (controlMode === "player") {
      // Chips set a navigation objective instead of hijacking the camera.
      setNavTarget(navTarget === id ? null : id);
    } else {
      focusDistrict(id);
    }
  };

  const nearby = nearbyDistrict ? DISTRICT_MAP[nearbyDistrict] : null;
  const insideDistrict = interior ? DISTRICT_MAP[interior] : null;
  const insideSpec = interior ? INTERIORS[interior] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* Top bar */}
      <header className="animate-drift-up flex items-start justify-between p-4 sm:p-6">
        <div className="pointer-events-auto">
          <p className="text-glow-cyan text-lg font-semibold leading-none tracking-tight text-foreground">
            DATA<span className="text-cyan">{"//"}</span>CITY
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-[0.3em] text-muted">
            DATAWITHMAJID
          </p>
        </div>
        <nav className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setControlsHelpVisible(!controlsHelpVisible)}
            title="Show controls"
            className="holo-chip rounded-sm px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-muted"
          >
            ? CONTROLS
          </button>
          <button
            type="button"
            onClick={cycleQuality}
            title="Rendering quality"
            className="holo-chip rounded-sm px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-muted"
          >
            GFX · {QUALITY_LABELS[quality].toUpperCase()}
          </button>
          <Link
            href="/portfolio"
            className="holo-chip hidden rounded-sm px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-muted sm:block"
          >
            QUICK PORTFOLIO
          </Link>
          <button
            type="button"
            onClick={() => setMode("landing")}
            className="holo-chip rounded-sm px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-muted"
          >
            EXIT EXPLORATION
          </button>
        </nav>
      </header>

      {/* Controls guide — fades once the explorer starts moving */}
      {controlMode === "player" && controlsHelpVisible && !interior && !introActive && (
        <div className="animate-drift-up pointer-events-none absolute inset-x-0 top-24 flex justify-center px-4">
          <div className="holo-panel rounded-sm px-6 py-3 text-center">
            <p className="font-mono text-[11px] tracking-[0.25em] text-cyan">
              WASD MOVE · SHIFT SPRINT · SPACE JUMP · MOUSE LOOK
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-muted">
              E INSPECT · F ENTER DISTRICT · ESC CLOSE · WHEEL ZOOM
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-muted">
              R RECENTER CAMERA · M TOGGLE MINIMAP
            </p>
          </div>
        </div>
      )}

      {/* Interior banner — sits where the district chips live outdoors */}
      {insideDistrict && insideSpec && (
        <div className="animate-drift-up pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
          <div className="holo-panel rounded-sm px-6 py-3 text-center">
            <p
              className="font-mono text-[10px] tracking-[0.3em]"
              style={{ color: insideDistrict.accent }}
            >
              INSIDE — {insideDistrict.name.toUpperCase()} · {insideSpec.hall.toUpperCase()}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-muted">
              WALK TO THE GLOWING GATE AND PRESS E TO LEAVE
            </p>
            {insideSpec.route && insideSpec.routeLabel && (
              <Link
                href={insideSpec.route}
                className="holo-chip pointer-events-auto mt-2 inline-block rounded-sm px-4 py-1.5 font-mono text-[10px] tracking-[0.18em]"
                style={{ color: insideDistrict.accent }}
              >
                {insideSpec.routeLabel} ↗
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Proximity prompt — Command Hub station */}
      {interior === "command-hub" && hubNearby && !nearExit && !hubPanel && (
        <div className="animate-drift-up pointer-events-none absolute inset-x-0 bottom-24 flex justify-center px-4">
          <p
            aria-live="polite"
            className="holo-panel rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.25em]"
            style={{ color: DISTRICT_MAP["command-hub"].accent }}
          >
            E — OPEN · {HUB_STATIONS[hubNearby].spatialTitle.toUpperCase()}
          </p>
        </div>
      )}

      {/* Proximity prompt — generic interior exhibit */}
      {insideDistrict &&
        interior !== "command-hub" &&
        exhibitNearby !== null &&
        !nearExit &&
        !exhibitPanel &&
        insideSpec && (
          <div className="animate-drift-up pointer-events-none absolute inset-x-0 bottom-24 flex justify-center px-4">
            <p
              aria-live="polite"
              className="holo-panel rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.25em]"
              style={{ color: insideDistrict.accent }}
            >
              E — OPEN · {insideSpec.exhibits[exhibitNearby].title.toUpperCase()}
            </p>
          </div>
        )}

      {/* Proximity prompt — district entrance (plaza). Both real bindings
          (E inspects, F enters — see the milestone report) are named so the
          prompt stays truthful; nearbyDistrict guarantees only one at a time. */}
      {controlMode === "player" && !interior && !introActive && nearby && !panelId && (
        <div className="animate-drift-up pointer-events-none absolute inset-x-0 bottom-24 flex justify-center px-4">
          <p
            aria-live="polite"
            className="holo-panel rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.25em]"
            style={{ color: nearby.accent }}
          >
            E — INSPECT · F — ENTER · {nearby.name.toUpperCase()}
          </p>
        </div>
      )}

      {/* Proximity prompt — interior exit gate */}
      {interior && nearExit && insideDistrict && (
        <div className="animate-drift-up pointer-events-none absolute inset-x-0 bottom-24 flex justify-center px-4">
          <p
            aria-live="polite"
            className="holo-panel rounded-sm px-5 py-2.5 font-mono text-xs tracking-[0.25em]"
            style={{ color: insideDistrict.accent }}
          >
            E — EXIT TO PLAZA
          </p>
        </div>
      )}

      {/* District info panel */}
      {district && (
        <aside className="holo-panel animate-drift-up pointer-events-auto absolute right-4 top-24 w-[19rem] rounded-sm p-5 sm:right-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className="font-mono text-[10px] tracking-[0.25em]"
                style={{ color: district.accent }}
              >
                DISTRICT {controlMode === "cinematic" ? "FOCUS" : "REPORT"}
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                {district.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close district panel"
              className="holo-chip rounded-sm px-2 py-1 font-mono text-xs text-muted"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 font-mono text-[11px] tracking-[0.12em] text-muted">
            {district.role.toUpperCase()}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{district.description}</p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            {controlMode === "cinematic" ? (
              <button
                type="button"
                onClick={resumeExploration}
                className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-cyan"
              >
                RESUME EXPLORATION
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => requestInterior(district.id)}
                  className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.18em]"
                  style={{ color: district.accent }}
                >
                  ENTER DISTRICT
                </button>
                <button
                  type="button"
                  onClick={() => focusDistrict(district.id)}
                  className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-muted"
                >
                  FOCUS DISTRICT
                </button>
              </>
            )}
          </div>
        </aside>
      )}

      {/* District navigation — plaza only, after the intro */}
      {!interior && !introActive && (
      <nav className="animate-drift-up pointer-events-auto absolute inset-x-0 bottom-4 flex flex-wrap items-center justify-center gap-2 px-4 sm:bottom-6">
        <button
          type="button"
          data-active={controlMode === "player" ? navTarget === null : activeDistrict === null}
          onClick={() => {
            if (controlMode === "player") setNavTarget(null);
            else setActiveDistrict(null);
          }}
          className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-muted"
        >
          {controlMode === "player" ? "CLEAR MARKER" : "OVERVIEW"}
        </button>
        {DISTRICTS.map((d) => (
          <button
            key={d.id}
            type="button"
            data-active={controlMode === "player" ? navTarget === d.id : activeDistrict === d.id}
            onClick={() => onChipClick(d.id)}
            style={{ "--chip-accent": d.accent } as React.CSSProperties}
            className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-muted"
          >
            {d.name.toUpperCase()}
          </button>
        ))}
      </nav>
      )}

      {/* Hint */}
      {!introActive && (
        <p className="absolute bottom-20 left-6 hidden font-mono text-[10px] tracking-[0.2em] text-muted/60 lg:block">
          {interior
            ? "EXPLORE THE STATIONS · E AT THE GATE OR ESC TO LEAVE"
            : controlMode === "player"
              ? "CHIPS SET A NAV MARKER · WALK TO A DISTRICT AND PRESS E"
              : "CINEMATIC VIEW · CONTROL RETURNS IN A MOMENT"}
        </p>
      )}

      <Minimap />
      <ReadingPanel />
      <IntroOverlay />
      <InteriorTransition />
    </div>
  );
}

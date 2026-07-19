"use client";

import { useEffect, useRef } from "react";
import { DISTRICT_MAP } from "@/lib/districts";
import { useCityStore } from "@/lib/store";

/** Fade fully to black, then swap the world. */
const BLACKOUT_MS = 380;
/** Total overlay lifetime — after this the fade back in begins. */
const HOLD_MS = 820;

/**
 * Full-screen fade that choreographs interior enter/exit. The store only
 * records the request; this component owns the timing: fade to black →
 * commitInterior() (world swap + teleport happen unseen) → fade back in.
 * Plain CSS transitions — deliberately not GSAP, so nothing can strand the
 * screen black if a timeline is interrupted (see the LandingScreen lesson).
 *
 * Opacity is derived straight from the store; the label is written to the
 * DOM imperatively so it survives the fade-out after the transition clears.
 */
export default function InteriorTransition() {
  const transition = useCityStore((s) => s.interiorTransition);
  const labelRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!transition) return;
    if (labelRef.current) {
      labelRef.current.textContent = transition.target
        ? `ENTERING ${DISTRICT_MAP[transition.target].name.toUpperCase()}`
        : "RETURNING TO THE PLAZA";
    }
    const commitTimer = window.setTimeout(() => {
      useCityStore.getState().commitInterior();
    }, BLACKOUT_MS);
    const endTimer = window.setTimeout(() => {
      useCityStore.getState().endInteriorTransition();
    }, HOLD_MS);
    return () => {
      window.clearTimeout(commitTimer);
      window.clearTimeout(endTimer);
    };
  }, [transition]);

  const opaque = transition !== null;

  return (
    <div
      aria-hidden={!opaque}
      className={`fixed inset-0 z-30 flex items-center justify-center bg-black transition-opacity duration-[380ms] ease-in-out ${
        opaque ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <p ref={labelRef} className="font-mono text-xs tracking-[0.4em] text-cyan/80" />
    </div>
  );
}

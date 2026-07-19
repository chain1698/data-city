"use client";

import { useEffect, useRef } from "react";
import { CITY_NARRATIVE } from "@/lib/profile";
import { useCityStore } from "@/lib/store";

/** Per-caption display time; three captions ≈ 6.6 s + fade ≈ 7 s total. */
const CAPTION_MS = 2200;
const FADE_MS = 260;

/**
 * The skippable entry introduction: three short captions over the cinematic
 * descent, then control passes to the explorer. Enter, Space, Escape or the
 * Skip button end it immediately (handled in Hud's key handler + here).
 * Text updates are DOM-imperative and timings are plain timeouts — with
 * completeIntro() as the terminal call, nothing can strand the visitor
 * (the same fail-safe philosophy as the GSAP watchdogs elsewhere).
 */
export default function IntroOverlay() {
  const introActive = useCityStore((s) => s.introActive);
  const textRef = useRef<HTMLParagraphElement>(null);
  const stepRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!introActive) return;
    const timers: number[] = [];
    CITY_NARRATIVE.introCaptions.forEach((caption, i) => {
      timers.push(
        window.setTimeout(() => {
          const el = textRef.current;
          if (!el) return;
          const apply = () => {
            el.textContent = caption;
            el.style.opacity = "1";
            if (stepRef.current) {
              stepRef.current.textContent = `${i + 1} / ${CITY_NARRATIVE.introCaptions.length}`;
            }
          };
          if (i === 0) {
            apply();
          } else {
            el.style.opacity = "0";
            timers.push(window.setTimeout(apply, FADE_MS));
          }
        }, i * CAPTION_MS),
      );
    });
    timers.push(
      window.setTimeout(
        () => useCityStore.getState().completeIntro(),
        CITY_NARRATIVE.introCaptions.length * CAPTION_MS + 400,
      ),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [introActive]);

  return (
    <div
      aria-hidden={!introActive}
      className={`pointer-events-none fixed inset-x-0 bottom-16 z-[25] flex justify-center px-4 transition-opacity duration-300 ${
        introActive ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="holo-panel w-full max-w-xl rounded-sm px-7 py-5 text-center">
        <p className="font-mono text-[9px] tracking-[0.4em] text-cyan/70">
          TRANSIT BRIEFING · <span ref={stepRef}>1 / {CITY_NARRATIVE.introCaptions.length}</span>
        </p>
        <p
          ref={textRef}
          className="mt-3 min-h-10 text-sm leading-relaxed text-foreground transition-opacity duration-300 sm:text-base"
        >
          {CITY_NARRATIVE.introCaptions[0]}
        </p>
        {introActive && (
          <button
            type="button"
            onClick={() => useCityStore.getState().completeIntro()}
            className="holo-chip pointer-events-auto mt-4 rounded-sm px-5 py-2 font-mono text-[10px] tracking-[0.25em] text-muted"
          >
            SKIP — ENTER
          </button>
        )}
      </div>
    </div>
  );
}

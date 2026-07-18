"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useCityStore } from "@/lib/store";

const STATUS_LINES = [
  "ROUTING NEON GRID",
  "RAISING DISTRICT TOWERS",
  "CALIBRATING ATMOSPHERE",
  "SYNCING DATA CORE",
];

interface LoadingOverlayProps {
  onDone: () => void;
}

/**
 * Cinematic gate between the landing page and the city. The 3D canvas mounts
 * and compiles behind this overlay, so the reveal is always smooth.
 */
export default function LoadingOverlay({ onDone }: LoadingOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      const duration = reducedMotion ? 0.6 : 2;
      const counter = { value: 0 };
      const tl = gsap.timeline({
        onComplete: () => onDoneRef.current(),
      });
      tl.to(".js-bar", {
        scaleX: 1,
        duration,
        ease: "power2.inOut",
      });
      tl.to(
        counter,
        {
          value: 100,
          duration,
          ease: "power2.inOut",
          onUpdate: () => {
            const el = rootRef.current?.querySelector(".js-percent");
            if (el) el.textContent = `${Math.round(counter.value)}%`;
          },
        },
        0,
      );
      STATUS_LINES.forEach((line, i) => {
        tl.call(
          () => {
            const el = rootRef.current?.querySelector(".js-status");
            if (el) el.textContent = line;
          },
          undefined,
          (duration / STATUS_LINES.length) * i,
        );
      });
      tl.to(rootRef.current, {
        autoAlpha: 0,
        duration: reducedMotion ? 0.2 : 0.7,
        ease: "power2.in",
      });
    }, rootRef);
    // Watchdog: the overlay gates entry into the city, so if the timeline is
    // ever starved or killed, force completion rather than trapping the
    // visitor on the loading screen.
    const failSafe = window.setTimeout(
      () => onDoneRef.current(),
      (reducedMotion ? 1 : 3) * 1000 + 2500,
    );
    return () => {
      window.clearTimeout(failSafe);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      className="scanlines fixed inset-0 z-40 flex flex-col items-center justify-center bg-background"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 55% at 50% 60%, rgba(55,224,255,0.08), transparent 70%)",
        }}
      />
      <p className="font-mono text-xs tracking-[0.45em] text-muted">
        DATAWITHMAJID<span className="text-cyan">{"//"}</span>TRANSIT
      </p>
      <p className="text-glow-cyan mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        Entering Data City
      </p>
      <div className="mt-8 h-px w-64 overflow-hidden bg-line sm:w-80">
        <div className="js-bar h-full w-full origin-left scale-x-0 bg-gradient-to-r from-cyan via-violet to-cyan" />
      </div>
      <div className="mt-4 flex w-64 items-center justify-between font-mono text-[10px] tracking-[0.25em] text-muted sm:w-80">
        <span className="js-status animate-pulse-soft">INITIALISING</span>
        <span className="js-percent text-cyan">0%</span>
      </div>
    </div>
  );
}

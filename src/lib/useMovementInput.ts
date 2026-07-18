"use client";

import { useEffect } from "react";

export interface MovementInput {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  /** Set on Space keydown, consumed by the character on the next frame. */
  jumpQueued: boolean;
}

/**
 * Singleton input state — there is exactly one explorer. A module-level
 * mutable object (not React state, not a hook return value) so the physics
 * loop can read and consume it every frame without triggering renders or
 * violating render-immutability rules.
 */
export const movementInput: MovementInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  sprint: false,
  jumpQueued: false,
};

function resetInput() {
  movementInput.forward = false;
  movementInput.back = false;
  movementInput.left = false;
  movementInput.right = false;
  movementInput.sprint = false;
  movementInput.jumpQueued = false;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function isActivatableTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement;
}

function apply(event: KeyboardEvent, pressed: boolean): boolean {
  switch (event.code) {
    case "KeyW":
    case "ArrowUp":
      movementInput.forward = pressed;
      return true;
    case "KeyS":
    case "ArrowDown":
      movementInput.back = pressed;
      return true;
    case "KeyA":
    case "ArrowLeft":
      movementInput.left = pressed;
      return true;
    case "KeyD":
    case "ArrowRight":
      movementInput.right = pressed;
      return true;
    case "ShiftLeft":
    case "ShiftRight":
      movementInput.sprint = pressed;
      return true;
    case "Space":
      if (pressed && !event.repeat) movementInput.jumpQueued = true;
      return true;
    default:
      return false;
  }
}

/**
 * Attaches the keyboard listeners for the lifetime of the caller. Handled
 * keys are preventDefault-ed so arrows and Space can't scroll the page, but
 * typing fields and focused buttons/links keep their native behaviour
 * (Space still activates a focused button).
 */
export function useMovementInput(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.code === "Space" && isActivatableTarget(event.target)) return;
      if (apply(event, true)) event.preventDefault();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      apply(event, false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", resetInput);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", resetInput);
      resetInput();
    };
  }, []);
}

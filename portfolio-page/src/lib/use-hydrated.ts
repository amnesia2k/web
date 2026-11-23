"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` during the server render and hydration, `true` afterwards.
 * Used for controls that only make sense with JavaScript (filters,
 * testimonial switcher), mirroring the old site's `hidden` until JS ran.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

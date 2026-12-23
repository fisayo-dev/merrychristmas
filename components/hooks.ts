"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** Reads something only the browser knows, without a hydration mismatch. */
export const useBrowserValue = <T extends string | number | boolean | null>(
  read: () => T,
  fallback: T,
) => useSyncExternalStore(never, read, () => fallback);

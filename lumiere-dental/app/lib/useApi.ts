"use client";

import { useEffect, useState } from "react";

type Entry<T> = { key: string; data?: T; failed?: boolean };

/**
 * Loads JSON from one of our own API routes.
 *  - Pass null to do nothing.
 *  - Change `attempt` (for a "Try again" button) to load again.
 * "loading" is worked out from the data (no result for this address yet),
 * so we never need to set state at the start of an effect.
 */
export function useApi<T>(url: string | null, attempt = 0) {
  const [entry, setEntry] = useState<Entry<T> | null>(null);
  const key = url === null ? "" : `${url}#${attempt}`;

  useEffect(() => {
    if (url === null) return;
    let cancelled = false;

    fetch(url, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Request failed");
        return (await response.json()) as T;
      })
      .then((data) => {
        if (!cancelled) setEntry({ key, data });
      })
      .catch(() => {
        if (!cancelled) setEntry({ key, failed: true });
      });

    return () => {
      cancelled = true; // ignore answers that arrive after the page moved on
    };
  }, [url, key]);

  const current = entry !== null && entry.key === key ? entry : null;

  return {
    data: current?.data ?? null,
    error: current?.failed === true,
    loading: url !== null && current === null,
  };
}
"use client";

import { useEffect } from "react";

const VERSION_KEY = "safeplay_app_version_v1";

export default function AutoActualizadorPWA() {
  useEffect(() => {
    let cancelado = false;

    const revisarVersion = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelado) return;
        const data = (await res.json()) as { version?: string };
        const remota = String(data?.version || "").trim();
        if (!remota) return;

        const local = localStorage.getItem(VERSION_KEY);
        if (!local) {
          localStorage.setItem(VERSION_KEY, remota);
          return;
        }
        if (local === remota) return;

        // Clear any stale Service Workers & Cache Storage so installed PWAs always refresh!
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
        }
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k).catch(() => {})));
        }
        localStorage.setItem(VERSION_KEY, remota);
        window.location.reload();
      } catch {}
    };

    revisarVersion();
    const onVisible = () => {
      if (document.visibilityState === "visible") revisarVersion();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}

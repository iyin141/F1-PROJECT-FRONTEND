"use client";

import { useEffect } from "react";

const KEY = "chunk-reload-at";

/** A script that fails to download (weak or dropped connection) used to leave a dead page. Reload once, then offer a button. */
export function LoadError({ error }: { error: Error }) {
  useEffect(() => {
    if (error.name !== "ChunkLoadError") return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 60_000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch { return; }
    location.reload();
  }, [error]);
  return (
    <div role="alert" style={{ padding: 48, textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <p>{error.name === "ChunkLoadError" ? "This page did not load completely. Check your connection and try again." : "Something went wrong on this page."}</p>
      <button type="button" onClick={() => location.reload()} style={{ marginTop: 16, padding: "8px 20px", border: "1px solid currentColor", borderRadius: 4, cursor: "pointer" }}>
        Reload
      </button>
    </div>
  );
}

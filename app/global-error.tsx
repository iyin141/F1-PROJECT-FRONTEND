"use client";

import { LoadError } from "@/components/LoadError";

export default function GlobalError({ error }: { error: Error }) {
  return (
    <html lang="en">
      <body style={{ background: "#15161A", color: "#FFF9EF" }}>
        <LoadError error={error} />
      </body>
    </html>
  );
}

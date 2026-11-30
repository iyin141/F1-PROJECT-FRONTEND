"use client";

import { usePathname } from "next/navigation";
import React, { useRef } from "react";

/**
 * Fades the page in on client-side navigation (CSS only, no framer-motion in the root layout).
 * The first render is not animated, so server-rendered content paints immediately.
 */
export default function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const first = useRef(pathname);
  const animate = pathname !== first.current;
  return (
    <div key={pathname} className={animate ? "route-fade" : undefined}>
      {children}
    </div>
  );
}

export { RouteTransition };

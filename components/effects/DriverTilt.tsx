"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";

// React Bits TiltedCard (vendored in ./TiltedCard.tsx), loaded only where the effect is on.
const TiltedCard = dynamic(() => import("./TiltedCard"), { ssr: false });

/**
 * Card tilt for the driver grid (UI kits playbook: one effect, lazy, off on phones and for reduced motion).
 * Flat per the design rules: no glare, no shadow, small angle. Children keep their own link and focus styles.
 */
export function DriverTilt({ children, height }: { children: ReactNode; height: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const set = () => setOn(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  if (!on) return <>{children}</>;
  return (
    <TiltedCard
      containerHeight={height}
      imageWidth="100%"
      imageHeight="100%"
      radius={2}
      rotateAmplitude={6}
      scaleOnHover={1.02}
      glare={0}
      shadow={0}
      intro={false}
      gyroscope={false}
      flipOnClick={false}
      showTooltip={false}
    >
      {children}
    </TiltedCard>
  );
}

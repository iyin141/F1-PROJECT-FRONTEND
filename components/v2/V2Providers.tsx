"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme as useNextTheme } from "next-themes";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import { f1Theme } from "@/styles/theme/f1";

/**
 * Binds the Astryx theme mode to the app's next-themes toggle. The server cannot know the theme, so the first
 * client render must match it (dark); the real mode is applied after mount. Reading resolvedTheme during that first
 * render gave a hydration mismatch React does not patch, which left light-theme visitors with dark Astryx components.
 */
export function V2Providers({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useNextTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mode = mounted && resolvedTheme === "light" ? "light" : "dark";
  return (
    <Theme theme={f1Theme} mode={mode}>
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}

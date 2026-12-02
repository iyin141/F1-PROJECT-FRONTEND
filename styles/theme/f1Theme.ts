import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/**
 * F1 Control Room theme: charcoal and warm sand neutrals, F1 red only on the accent
 * (primary actions, live states). Tokens are [light, dark]. After editing run `npm run build:theme`.
 * Focus rings and accent text stay neutral so red never leaks onto links or selection.
 */
export const f1Theme = defineTheme({
  name: "f1",
  extends: neutralTheme,
  tokens: {
    "--color-background-body": ["#FFF9EF", "#15161A"],
    "--color-background-surface": ["#FAF3E6", "#1C1D22"],
    "--color-background-card": ["#FAF3E6", "#1C1D22"],
    "--color-background-popover": ["#FFF9EF", "#25262C"],
    "--color-background-muted": ["#F5EDDD", "#25262C"],
    "--color-text-primary": ["#1D1B16", "#ECE6DA"],
    "--color-text-secondary": ["#655F4D", "#B3ACA0"],
    "--color-text-disabled": ["#A39C8F", "#6C685F"],
    "--color-border": ["#2A251926", "#ECE6DA1F"],
    "--color-border-emphasized": ["#B9B19D", "#43454D"],
    "--color-accent": ["#E10600", "#E10600"],
    "--color-on-accent": ["#FFFFFF", "#FFFFFF"],
    "--color-accent-muted": ["#D1060026", "#E1060033"],
    "--color-text-accent": ["#1D1B16", "#ECE6DA"],
    "--color-icon-accent": ["#1D1B16", "#ECE6DA"],
    "--focus-outline-color": ["#1D1B16", "#ECE6DA"],
    // Type and shape from the Dec 2026 wireframe system: Archivo headings, Lato body, Spline Sans Mono numbers; sharp 2-8px corners.
    "--font-family-heading": 'var(--font-archivo, "Archivo"), "Arial Narrow", system-ui, sans-serif',
    "--font-family-body": 'var(--font-lato, "Lato"), system-ui, -apple-system, sans-serif',
    "--font-family-code": 'var(--font-spline-mono, "Spline Sans Mono"), ui-monospace, Consolas, monospace',
    "--radius-inner": "2px",
    "--radius-element": "4px",
    "--radius-container": "6px",
    "--radius-page": "8px",
    "--radius-chat": "8px",
  },
});

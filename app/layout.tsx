import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";

import { QueryProvider } from "@/_Stores/QueryProvider";
import { Sidebar } from "@/components/Sidebar";
import { NavigationProgress } from "@/components/NavigationProgress";
import RouteTransition from "@/components/animations/RouteTransition";

import "./globals.css";

// Vendored in public/fonts (latin, OFL) so builds never depend on Google Fonts being reachable.
const archivo = localFont({
  variable: "--font-archivo",
  // optional, not swap: on a slow first visit text stays in the fallback font instead of re-painting late (LCP budget).
  display: "optional",
  // No font is preloaded: on 4G a preload shares bandwidth with the render-blocking CSS and delays first paint.
  preload: false,
  src: [{ path: "../public/fonts/Archivo-var.woff2", weight: "100 900", style: "normal" }],
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const lato = localFont({
  variable: "--font-lato",
  display: "optional",
  preload: false,
  src: [
    { path: "../public/fonts/Lato-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Lato-700.woff2", weight: "700", style: "normal" },
  ],
});

const splineMono = localFont({
  variable: "--font-spline-mono",
  display: "optional",
  preload: false,
  src: [{ path: "../public/fonts/SplineSansMono-var.woff2", weight: "400 700", style: "normal" }],
});

export const metadata: Metadata = {
  title: "F1 Control Room",
  description: "Formula 1 telemetry, race analysis, chaos forecasts and stewards decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${lato.variable} ${splineMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-bg text-text" suppressHydrationWarning>
        <NavigationProgress />
        <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
          <QueryProvider>
            <div className="flex min-h-screen flex-col md:flex-row">
              <Sidebar />
              <div className="flex-1 min-w-0 md:pt-14 md:pl-[var(--sidebar-w,15rem)] md:transition-[padding] md:duration-200">
                <RouteTransition>
                  {children}
                </RouteTransition>
              </div>
            </div>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

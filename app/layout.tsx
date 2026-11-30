import type { Metadata } from "next";
import { Bebas_Neue, DM_Mono, DM_Sans, Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";

import { QueryProvider } from "@/_Stores/QueryProvider";
import { Sidebar } from "@/components/Sidebar";
import { NavigationProgress } from "@/components/NavigationProgress";
import { MaintenanceNotice } from "@/components/MaintenanceNotice";
import RouteTransition from "@/components/animations/RouteTransition";

import "./globals.css";

const bebasNeue = Bebas_Neue({
  variable: "--font-display-font",
  subsets: ["latin"],
  weight: "400",
});

const dmSans = DM_Sans({
  variable: "--font-body-font",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-code-font",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "F1 Control Room",
  description: "Dark-first Formula 1 dashboard foundation for season data and race analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${dmSans.variable} ${inter.variable} ${dmMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-bg text-text" suppressHydrationWarning>
        <NavigationProgress />
        <MaintenanceNotice />
        <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
          <QueryProvider>
            <div className="flex min-h-screen flex-col md:flex-row">
              <Sidebar />
              <div className="flex-1 min-w-0 md:pl-[15%]">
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

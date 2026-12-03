import type { Metadata } from "next";
import { Cta, Features, Hero } from "@/components/sections/AboutSections";

export const metadata: Metadata = { title: "About · F1 Control Room" };

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 md:px-6">
      <Hero />
      <Features />
      <Cta />
    </main>
  );
}

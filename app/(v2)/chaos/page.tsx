import type { Metadata } from "next";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { ChaosHome } from "@/features/chaos/ChaosHome";
import { prefetchChaosHome } from "@/Lib/api/v2/serverPrefetch";

export const metadata: Metadata = { title: "Chaos · F1 Control Room" };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function ChaosPage({ searchParams }: Props) {
  const q = await searchParams;
  const year = Number(q.year) >= 1950 ? Number(q.year) : new Date().getFullYear();
  const round = Number(q.round) >= 1 ? Number(q.round) : null;
  const qc = await prefetchChaosHome(year, round);
  return (
    <HydrationBoundary state={dehydrate(qc)}>
      <ChaosHome year={year} round={round} />
    </HydrationBoundary>
  );
}

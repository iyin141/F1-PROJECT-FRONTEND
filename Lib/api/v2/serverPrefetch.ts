import { QueryClient } from "@tanstack/react-query";
import { BACKEND_API_URL } from "@/Lib/api/config";
import { adaptRaceResults, adaptSeasonSchedule } from "@/Lib/adapters";
import { queryKeys } from "@/Lib/queryKeys";
import { isPending, withQuery } from "./client";

/**
 * Server-side prefetch for the first paint: the same data the client queries would fetch, put into a QueryClient that
 * the page dehydrates into a HydrationBoundary. Above-the-fold cards then render with data in the first HTML instead
 * of after a client round trip (the race hub and chaos LCP and layout-shift budgets).
 * Every call is best effort: a failure, a timeout or a 202 "pending" answer is skipped and the client fetches as before.
 */
const KEY = process.env.BACKEND_INTERNAL_API_KEY ?? process.env.INTERNAL_API_KEY ?? "";
const TIMEOUT_MS = 2500;

async function backend<T>(path: string, q?: Parameters<typeof withQuery>[1]): Promise<T | null> {
  if (process.env.NEXT_PUBLIC_API_MODE === "mock") return null;
  const url = BACKEND_API_URL + withQuery(path.endsWith("/") ? path : `${path}/`, q);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", ...(KEY ? { "x-api-key": KEY } : {}) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 300 },
    });
    if (res.status !== 200) return null;
    const body = (await res.json()) as T;
    return isPending(body) ? null : body;
  } catch {
    return null;
  }
}

async function put(qc: QueryClient, key: readonly unknown[], data: Promise<unknown>) {
  const d = await data;
  if (d != null) qc.setQueryData(key, d);
}

/** Race hub: race detail and results (legacy keys, raw payloads), chaos meter, lap windows, circuit map, mini-sectors. */
export async function prefetchRaceHub(year: number, round: number): Promise<QueryClient> {
  const qc = new QueryClient();
  const results = backend<unknown>(`/api/races/${year}/${round}/results`);
  await Promise.all([
    put(qc, queryKeys.raceResults.detail(year, round), backend(`/api/races/${year}/${round}`)),
    put(qc, queryKeys.raceResults.session(year, round, "R"), results),
    put(qc, ["v2", "chaos", year, round], backend(`/api/chaos/races/${year}/${round}`)),
    put(qc, ["v2", "chaos-laps", year, round, "sc_vsc_red"], backend(`/api/chaos/races/${year}/${round}/laps`, { target: "sc_vsc_red" })),
    put(qc, ["v2", "track-map", year, round, "distance"], backend(`/api/analysis/races/${year}/${round}/track-map`, { scheme: "distance" })),
    // The hub compares the first two finishers by default; prefetch their segment times once the result is known.
    (async () => {
      const raw = await results;
      if (!raw) return;
      const codes = adaptRaceResults(raw as Parameters<typeof adaptRaceResults>[0]).slice(0, 2).map((r) => r.driver.code);
      if (codes.length < 2) return;
      await put(qc, ["v2", "mini-sectors", year, round, codes, "fastest", "distance"],
        backend(`/api/analysis/races/${year}/${round}/mini-sectors`, { drivers: codes, lap: "fastest", scheme: "distance" }));
    })(),
  ]);
  return qc;
}

/** Chaos page: the season schedule (to pick the race), that race's preview and lap windows, circuit history, VER profile. */
export async function prefetchChaosHome(year: number, round: number | null): Promise<QueryClient> {
  const qc = new QueryClient();
  const schedule = backend<unknown>(`/api/races/${year}`);
  await Promise.all([
    put(qc, queryKeys.schedule.season(year), schedule),
    put(qc, ["v2", "chaos-circuits-summary"], backend(`/api/chaos/circuits/summary`)),
    put(qc, ["v2", "chaos-driver", "VER"], backend(`/api/chaos/drivers/VER/profile`)),
    (async () => {
      const raw = await schedule;
      // Same choice as ChaosHome: the requested round, else the next race, else the last one.
      const races = raw ? adaptSeasonSchedule(raw as Parameters<typeof adaptSeasonSchedule>[0], year) : [];
      const chosen = round ?? races.find((r) => r.status !== "completed")?.round ?? races.at(-1)?.round ?? 1;
      await Promise.all([
        put(qc, ["v2", "chaos", year, chosen], backend(`/api/chaos/races/${year}/${chosen}`)),
        put(qc, ["v2", "chaos-laps", year, chosen, "sc_vsc_red"], backend(`/api/chaos/races/${year}/${chosen}/laps`, { target: "sc_vsc_red" })),
      ]);
    })(),
  ]);
  return qc;
}

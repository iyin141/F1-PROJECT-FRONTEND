import { useQuery } from "@tanstack/react-query";

/**
 * Position changes in a race, from OpenF1 (https://openf1.org, free, no key, 2023 onwards). OpenF1 counts every
 * exchange of positions: on-track passes, pit-stop swaps and post-race penalties, so the UI calls it "position changes".
 * Rounds map to OpenF1 race sessions by date order within the season.
 */
const BASE = "https://api.openf1.org/v1";

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`OpenF1 ${res.status}`);
  return res.json() as Promise<T>;
}

export function usePositionChanges(year: number, round: number) {
  return useQuery({
    queryKey: ["openf1", "position-changes", year, round],
    enabled: year >= 2023,
    staleTime: Infinity,
    retry: 1,
    meta: { persist: false },
    queryFn: async () => {
      const sessions = await json<{ session_key: number; date_start: string }[]>(`${BASE}/sessions?year=${year}&session_name=Race`);
      const s = [...sessions].sort((a, b) => a.date_start.localeCompare(b.date_start))[round - 1];
      if (!s) return null;
      const rows = await json<unknown[]>(`${BASE}/overtakes?session_key=${s.session_key}`);
      return Array.isArray(rows) && rows.length ? rows.length : null;
    },
  });
}

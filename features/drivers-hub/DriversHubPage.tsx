"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { Panel } from "@/components/Panel";
import { Skeleton } from "@/components/Skeleton";
import { teamColor } from "@/components/DriverCode";
import { YearNavigator } from "@/components/ui/YearNavigator";
import { DRIVERS, TEAMS } from "@/Lib/data/drivers";
import { useDriverStandings } from "@/features/season-hub/hooks/useSeasonHub";
import { useDriverSearch } from "@/features/drivers-hub/hooks/useDrivers";
import { useNavStore } from "@/_Stores/navStore";
import { NationalityFlag } from "@/_Components/ui/NationalityFlag";
import { DriverTilt } from "@/components/effects/DriverTilt";
import { allPortraits, portraitOf } from "@/Lib/data/portraits";
import { PhotoCredit } from "@/components/PhotoCredit";
import type { Driver, DriverStanding } from "@/types/ui";

function dedupeDrivers(drivers: Driver[]) {
  const seen = new Set<string>();
  const unique: Driver[] = [];
  for (const driver of drivers) {
    if (seen.has(driver.code)) continue;
    seen.add(driver.code);
    unique.push(driver);
  }
  return unique;
}

type DriversHubPageProps = {
  year: number;
};

export function DriversHubPage({ year }: DriversHubPageProps) {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [sort, setSort] = useState<"points" | "name">("points");
  const [team, setTeam] = useState("all");
  const setDriversYear = useNavStore((s) => s.setDriversYear);
  const storeDriversYear = useNavStore((s) => s.driversYear);

  useEffect(() => {
    setDriversYear(year);
  }, [year, setDriversYear]);

  const effectiveYear = storeDriversYear ?? year;
  const { data: standingsData, isLoading: standingsLoading, isFetching: standingsFetching } = useDriverStandings(effectiveYear);
  const { data: searchResults, isLoading: searchLoading, isFetching: searchFetching } = useDriverSearch(submittedSearch);
  const minYear = 1950;

  const { drivers, source, loading } = useMemo(() => {
    if (submittedSearch) {
      if (searchLoading || searchFetching) {
        return { drivers: [], source: "loading" as const, loading: true };
      }
      const safeResults = Array.isArray(searchResults) ? searchResults : searchResults?.data || searchResults?.results || [];
      const adaptedSearchDrivers = safeResults.map((item: any) => ({
        code: (item.driver_code || item.driver_id || item.code || "UNK").slice(0, 3).toUpperCase(),
        firstName: item.driver_name ? item.driver_name.split(' ')[0] : item.firstName,
        lastName: item.driver_name ? item.driver_name.split(' ').slice(1).join(' ') : item.lastName,
        nationality: item.nationality,
        team: item.team || "Unknown",
        seasons: item.seasons || [],
      }));
      return { drivers: adaptedSearchDrivers, source: "search" as const, loading: false };
    }

    if (standingsData) {
      const safeStandings = Array.isArray(standingsData) ? standingsData : [];
      const standingsDrivers = safeStandings.map((row: any) => row.driver);
      const unique = dedupeDrivers(standingsDrivers);
      return { drivers: unique, source: "standings" as const, loading: false };
    }
    if (standingsLoading || standingsFetching) {
      return { drivers: [], source: "loading" as const, loading: true };
    }
    const fallbackDrivers = dedupeDrivers(DRIVERS).sort((a, b) => a.lastName.localeCompare(b.lastName));
    return { drivers: fallbackDrivers, source: "fallback" as const, loading: false };
  }, [submittedSearch, searchResults, searchLoading, searchFetching, standingsData, standingsLoading, standingsFetching]);

  const standingOf = useMemo(() => {
    const m = new Map<string, DriverStanding>();
    if (source === "standings" && Array.isArray(standingsData)) for (const r of standingsData as DriverStanding[]) if (!m.has(r.driver.code)) m.set(r.driver.code, r);
    return m;
  }, [standingsData, source]);

  // The standings feed has no podium counts (they arrive as 0), so podiums show only when some driver has one.
  const hasPodiums = useMemo(() => [...standingOf.values()].some((r) => r.podiums > 0), [standingOf]);

  const teams = useMemo(() => [...new Set((Array.isArray(drivers) ? drivers : []).map((d: Driver) => d.team))].sort(), [drivers]);

  const filtered = useMemo(() => {
    const safeDrivers: Driver[] = Array.isArray(drivers) ? drivers : [];
    const term = submittedSearch ? "" : search.trim().toLowerCase();
    const rows = safeDrivers.filter((driver) => {
      if (team !== "all" && driver.team !== team) return false;
      if (!term) return true;
      const teamName = TEAMS[driver.team as keyof typeof TEAMS]?.name.toLowerCase() ?? "";
      return (
        driver.code.toLowerCase().includes(term) ||
        `${driver.firstName} ${driver.lastName}`.toLowerCase().includes(term) ||
        teamName.includes(term)
      );
    });
    const pos = (d: Driver) => standingOf.get(d.code)?.position ?? 999;
    return rows.sort((a, b) => (sort === "points" ? pos(a) - pos(b) : 0) || a.lastName.localeCompare(b.lastName));
  }, [drivers, search, submittedSearch, team, sort, standingOf]);

  return (
    <main className="page-shell w-full">
      <section className="mb-6">
        <p className="label-mono">DRIVERS</p>
        <h1 className="text-[36px] font-bold leading-[44px] tracking-tight text-text">
          {effectiveYear} grid
        </h1>
        <p className="mt-1 text-sm text-text-dim">
          Every driver of the season, in championship order. Open a card for the driver&apos;s profile.
        </p>
      </section>

      <div className="mb-6 max-w-2xl">
        <label className="sr-only" htmlFor="drivers-search">Search drivers</label>
        <form
          className="relative flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmittedSearch(search.trim());
          }}
        >
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" aria-hidden />
            <input
              id="drivers-search"
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                if (!event.target.value.trim()) {
                  setSubmittedSearch(""); // auto-clear backend search if empty
                }
              }}
              placeholder="Search drivers, code, or team"
              className="w-full border border-border-subtle bg-panel py-3 pl-9 pr-3 font-mono text-sm text-text outline-none transition-colors placeholder:text-text-dim focus:border-border"
            />
          </div>
          <button
            type="submit"
            className="border border-border-subtle bg-panel px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-text hover:bg-surface2 transition-colors"
          >
            SEARCH
          </button>
        </form>
      </div>

      <Panel
        label="DRIVERS"
        title={`${source === "search" ? "Search Results" : source === "standings" ? "Season Roster" : source === "loading" ? "Loading" : "Driver List"} · ${effectiveYear}`}
        action={
          <YearNavigator
            year={effectiveYear}
            minYear={minYear}
            onNavigate={(nextYear) => {
              setTeam("all");
              setDriversYear(nextYear);
              window.history.replaceState(null, "", `/drivers?year=${nextYear}`);
            }}
          />
        }
      >
        {source === "fallback" && (
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-text-dim">
            No cached standings found for this year. Showing static local driver list.
          </p>
        )}

        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 border border-border-subtle p-3">
                <Skeleton className="h-6 w-12" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="ml-auto h-4 w-20" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-6 text-center font-mono text-xs uppercase tracking-[0.18em] text-text-dim">
            No drivers match your search.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-dim">
                Team
                <select value={team} onChange={(e) => setTeam(e.target.value)} className="border border-border-subtle bg-panel px-2 py-1 text-text">
                  <option value="all">All teams</option>
                  {teams.map((t) => <option key={t} value={t}>{TEAMS[t as keyof typeof TEAMS]?.shortName ?? t}</option>)}
                </select>
              </label>
              {source === "standings" ? (
                <div className="flex items-center gap-1" role="group" aria-label="Sort drivers">
                  {([["points", "POINTS"], ["name", "A to Z"]] as const).map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={sort === id} onClick={() => setSort(id)}
                      className={`rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider transition-colors duration-100 ${sort === id ? "border-text bg-text text-bg" : "border-border-subtle text-text-dim hover:text-text"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((driver) => {
                const st = standingOf.get(driver.code);
                const teamInfo = TEAMS[driver.team as keyof typeof TEAMS];
                const nationality = (driver as Driver & { nationality?: string }).nationality;
                return (
                  <li key={driver.code}>
                    <DriverTilt height={116}>
                    <Link
                      href={`/drivers/${driver.code}/${effectiveYear}`}
                      className="flex h-full w-full flex-col border border-border-subtle bg-panel transition-colors duration-100 hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
                    >
                      <span aria-hidden className="h-1 w-full" style={{ backgroundColor: teamColor(driver.team) }} />
                      <span className="flex items-center justify-between gap-2 px-3 pt-3 font-mono text-[11px] uppercase tracking-wider text-text-dim">
                        <span className="tabular-nums">{st ? `P${st.position}` : ""}{st && driver.number ? " · " : ""}{driver.number ? `#${driver.number}` : ""}</span>
                        <span className="truncate">{teamInfo?.shortName ?? driver.team}</span>
                      </span>
                      <span className="flex items-end justify-between gap-2 px-3 pb-3 pt-2">
                        {portraitOf(driver.code) ? (
                          <img src={portraitOf(driver.code)!.src} alt="" width={44} height={56} loading="lazy"
                            className="h-14 w-11 shrink-0 self-center rounded-sm object-cover object-top" />
                        ) : null}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[16px] font-semibold leading-[22px] text-text">{driver.firstName} {driver.lastName}</span>
                          {st ? (
                            <span className="block font-mono text-[11px] tabular-nums text-text-dim">
                              {st.points} PTS · {st.wins} {st.wins === 1 ? "WIN" : "WINS"}{hasPodiums ? ` · ${st.podiums} ${st.podiums === 1 ? "PODIUM" : "PODIUMS"}` : ""}
                            </span>
                          ) : null}
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {nationality ? <NationalityFlag driverCode={driver.code} nationality={nationality} size={20} className="h-[10px] w-[14px] opacity-80" /> : null}
                          <span className="font-mono text-xl font-bold tracking-wider text-text" style={{ fontStretch: "75%" }}>{driver.code}</span>
                        </span>
                      </span>
                    </Link>
                    </DriverTilt>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Panel>

      <details className="mt-6 border border-border-subtle bg-panel px-4 py-3">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-wider text-text-dim">Photo credits</summary>
        <p className="mt-2 text-xs text-text-dim">Driver photos come from Wikimedia Commons under the licences shown; each links to its source file.</p>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {allPortraits().map(([code, p]) => (
            <li key={code} className="flex gap-2">
              <span className="w-10 shrink-0 font-mono text-[10px] text-text">{code}</span>
              <PhotoCredit p={p} />
            </li>
          ))}
        </ul>
      </details>

    </main>
  );
}

'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isPending } from "@/Lib/api/v2/client";
import { v2Queries } from "@/Lib/api/v2/queries";
import { fetchRaceResults } from "@/Lib/queryFunctions";
import { EmptyState } from "@/components/EmptyState";
import { Panel } from "@/components/Panel";
import { formatDate } from "@/Lib/format";
import type { Race } from "@/types/ui";
import { TrackLoadingSkeleton } from "@/components/animations/TrackLoadingSkeleton";
import { TableSkeleton } from "@/components/animations/TableSkeleton";
import { useAppTheme } from "@/hooks/useAppTheme";
import { getCircuitSvgPathandciruitname } from "@/Lib/circuitSvg";
import { useDriverStandings } from "@/features/season-hub/hooks/useSeasonHub";
import { useSeasonWinners } from "@/features/driver-record/hooks/useDriverRecord";

const SESSION_LABEL: Record<string, string> = { fp1: "FP1", fp2: "FP2", fp3: "FP3", q: "Qualifying", sq: "Sprint qualifying", s: "Sprint", r: "Race" };

/** "FP1 in 02d 14h 18m" for the next session of an upcoming round; ticks once a minute. */
function useCountdown(race: Race | undefined) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!race || now === null) return null;
  const next = [...(race.sessions ?? [])].map((x) => ({ ...x, t: Date.parse(x.startsAt) })).filter((x) => x.t > now).sort((a, b) => a.t - b.t)[0];
  if (!next) return null;
  const m = Math.floor((next.t - now) / 60_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${SESSION_LABEL[next.id] ?? next.id.toUpperCase()} in ${pad(Math.floor(m / 1440))}d ${pad(Math.floor((m % 1440) / 60))}h ${pad(m % 60)}m`;
}

/** Chaos Index for one round: expected disruptive events with its p10 to p90 band. */
function ChaosForecast({ race }: { race: Race }) {
  const q = useQuery({ ...v2Queries.raceChaos(race.year, race.round), retry: false });
  const d = q.data;
  if (q.isError || !d) return null;
  if (isPending(d)) return <span className="text-text-dim">Chaos forecast: building</span>;
  return (
    <span className="tabular-nums">
      Chaos Index {race.status === "completed" ? "" : "forecast "}{d.chaos_index.toFixed(2)} expected events
      <span className="text-text-dim"> (p10 {d.chaos_index_band.p10.toFixed(1)} to p90 {d.chaos_index_band.p90.toFixed(1)})</span>
    </span>
  );
}

const CircuitOutline = ({ race, className }: { race: Race; className?: string }) => {
  const { isDark } = useAppTheme();
  const svg = getCircuitSvgPathandciruitname(race.circuit.id, race.year, isDark ? "dark" : "light");
  if (!svg) return <div className={className} aria-hidden />;
  return <img src={svg.url} alt="" aria-hidden className={className} loading="lazy" />;
};

/** The round that matters now: the live one, else the next one, else the last one run. */
const RoundHero = ({ race }: { race: Race }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const countdown = useCountdown(race.status === "upcoming" ? race : undefined);
  const { isDark } = useAppTheme();
  const circuitName = getCircuitSvgPathandciruitname(race.circuit.id, race.year, isDark ? "dark" : "light")?.entry?.name ?? race.circuit.name;
  const label = race.status === "live" ? "THIS WEEKEND" : race.status === "upcoming" ? "NEXT ROUND" : "LAST ROUND";
  const href = `/race/${race.year}/${race.round}`;
  return (
    <section className="grid grid-cols-1 gap-4 border border-border-subtle bg-panel-elev p-4 sm:grid-cols-[160px_minmax(0,1fr)]" aria-label={label}>
      <CircuitOutline race={race} className="h-28 w-full object-contain sm:h-32" />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2 label-mono">
          {race.status === "live" ? <span className="inline-block h-2 w-2 rounded-full bg-red" aria-hidden /> : null}
          {label}
        </div>
        <h2 className="text-[22px] font-bold leading-7 text-text">
          Round {String(race.round).padStart(2, "0")}: {race.name}
        </h2>
        <p className="font-mono text-xs text-text-dim">
          {formatDate(race.date)} · {circuitName}
        </p>
        <p className="text-sm text-text"><ChaosForecast race={race} /></p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <Link
            href={href}
            onMouseEnter={() => { router.prefetch(href); fetchRaceResults(race.year, race.round, queryClient).catch(() => {}); }}
            className="inline-flex items-center rounded bg-red px-4 py-2 text-sm font-bold text-white hover:bg-red-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            Enter race hub
          </Link>
          {countdown ? <span className="font-mono text-xs uppercase tracking-wider text-text-dim tabular-nums">{countdown}</span> : null}
        </div>
      </div>
    </section>
  );
};

type Filter = "all" | "done" | "next";
const STATUS_TAG: Record<Race["status"], string> = { completed: "DONE", live: "LIVE", upcoming: "UPCOMING" };

const RoundCard = ({ race, isNext, links, winner }: { race: Race; isNext: boolean; links: boolean; winner?: string }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isDark } = useAppTheme();
  const circuitName = getCircuitSvgPathandciruitname(race.circuit.id, race.year, isDark ? "dark" : "light")?.entry?.name ?? race.circuit.name;
  const sprint = /sprint/i.test(race.eventFormat ?? "");
  const tag = isNext ? "NEXT" : STATUS_TAG[race.status];
  const href = `/race/${race.year}/${race.round}`;
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-text-dim">
        <span className="tabular-nums">R{String(race.round).padStart(2, "0")} · {formatDate(race.date)}</span>
        <span className="flex gap-1">
          {sprint ? <span className="border border-border px-1.5">SPRINT</span> : null}
          <span className={race.status === "live" ? "bg-red px-1.5 text-white" : isNext ? "bg-text px-1.5 text-bg" : "border border-border px-1.5"}>{tag}</span>
        </span>
      </div>
      <CircuitOutline race={race} className="my-3 h-16 w-full object-contain opacity-80" />
      <div className="text-[15px] font-semibold leading-5 text-text">{race.shortName}</div>
      <div className="truncate font-mono text-[11px] text-text-dim">{circuitName}</div>
      {winner ? <div className="mt-1 font-mono text-[11px] text-text">Winner: {winner}</div> : null}
    </>
  );
  const cls = "flex min-w-0 flex-col border border-border-subtle bg-panel p-3 transition-colors duration-100";
  if (!links) return <div className={cls}>{body}</div>;
  return (
    <Link
      href={href}
      onMouseEnter={() => { router.prefetch(href); fetchRaceResults(race.year, race.round, queryClient).catch(() => {}); }}
      className={`${cls} hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text`}
    >
      {body}
    </Link>
  );
};

type CalendarPanelProps = {
  year: number;
  calendar: Race[] | undefined;
  loading: boolean;
  view?: "list" | "grid";
};

export const CalendarPanel = ({ year, calendar, loading }: CalendarPanelProps) => {
  const [filter, setFilter] = useState<Filter>("all");
  const isPre2018 = year < 2018;
  const liveRace = calendar?.find(r => r.status === "live");
  const nextRace = calendar?.find(r => r.status === "upcoming");
  const lastCompletedRace = [...(calendar ?? [])].reverse().find(r => r.status === "completed");
  const hero = liveRace ?? nextRace ?? lastCompletedRace;
  const standings = useDriverStandings(year).data;
  const winnerCodes = (standings ?? []).filter((s) => s.wins > 0).map((s) => s.driver.code);
  const winners = useSeasonWinners(year, winnerCodes);
  const shown = (calendar ?? []).filter((r) =>
    filter === "all" ? true : filter === "done" ? r.status === "completed" : r.status !== "completed");

  return (
    <Panel label="CALENDAR" title={`${calendar?.length ?? "-"} rounds`}>
      {loading ? (
        <div className="space-y-6">
          <TrackLoadingSkeleton year={year} minHeight={260} />
          <TableSkeleton rows={12} customTexts={["Syncing season calendar...", "Checking session start times..."]} />
        </div>
      ) : !calendar?.length ? (
        <EmptyState message={`NO RACE DATA FOR ${year}`} description="No fixtures available for this season." />
      ) : (
        <div className="space-y-4">
          {hero ? <RoundHero race={hero} /> : null}
          <div className="flex items-center gap-1" role="group" aria-label="Filter rounds">
            {([["all", "ALL"], ["done", "DONE"], ["next", "TO COME"]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider transition-colors duration-100 ${filter === id ? "border-text bg-text text-bg" : "border-border-subtle text-text-dim hover:text-text"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {shown.length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((race) => (
                <RoundCard key={race.round} race={race} isNext={race.round === nextRace?.round} links={!isPre2018} winner={winners.get(race.round)} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-dim">{filter === "done" ? "No rounds run yet this season." : "Every round of this season has been run."}</p>
          )}
        </div>
      )}
    </Panel>
  );
};

import type { ChaosPoint } from "@/Lib/api/v2/payloads";

export type ChaosPointView = {
  state: "ok" | "awaiting_grid" | "not_run" | "absent";
  /** "Backtested" when chaos on beat chaos off in the rolling backtest, else "Not proven". */
  proof: { label: "Backtested" | "Not proven"; validated: boolean; verdict: string };
  headline: string | null;
  unit: string;
  caption: string;
  band: string | null;
  stage: string | null;
  checks: string[];
  realised: string | null;
};

const pct = (v: number) => `${Math.round(v * 100)}%`;
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;

/**
 * Display strings for the Chaos Point card. Pure, so the wording rules live in one place:
 * the centred `value` (above 0 = more chaotic than a typical race) is the headline and its sign always agrees with
 * the percentile; the raw score (below 0 for almost every race) is never shown on its own.
 */
export function chaosPointView(cp: ChaosPoint | undefined): ChaosPointView {
  const validated = Boolean(cp?.validation?.validated);
  const proof = { label: validated ? ("Backtested" as const) : ("Not proven" as const), validated, verdict: cp?.validation?.verdict ?? "Not evaluated yet." };
  const empty = { headline: null, unit: "", band: null, stage: null, checks: [], realised: null };
  if (!cp) return { state: "absent", proof, ...empty, caption: "Chaos Point is not available from this backend yet." };
  if (cp.status === "awaiting_grid")
    return { state: "awaiting_grid", proof, ...empty, caption: "Waits for qualifying: Chaos Point is worked out from the real grid." };
  if (cp.status !== "ok") return { state: "not_run", proof, ...empty, caption: "Chaos Point has not been worked out for this race yet." };

  const of = cp.of_races ?? 0;
  let headline: string | null = null;
  let caption: string;
  if (cp.direction === undefined) {
    // v2.0 backend: `value` is still the raw score (below zero for almost every race), so show the rank only
    caption = cp.percentile != null ? `More chaotic than ${cp.percentile}% of ${of} races` : `Needs at least 10 other races to compare with (has ${of}).`;
  } else if (cp.value != null && cp.percentile != null) {
    headline = signed(cp.value);
    const word = cp.direction === "more" ? "more" : cp.direction === "less" ? "less" : "as";
    caption = word === "as"
      ? `As chaotic as a typical race; more chaotic than ${cp.percentile}% of ${of} races`
      : `${word === "more" ? "More" : "Less"} chaotic than a typical race: more chaotic than ${cp.percentile}% of ${of} races`;
  } else {
    caption = `Needs at least 10 other races to compare with (has ${of}).`;
  }
  const band = cp.direction !== undefined && cp.value != null && cp.p10 != null && cp.p90 != null ? `Likely range ${signed(cp.p10)} to ${signed(cp.p90)} positions (p10 to p90)` : null;
  const r = cp.race ?? {};
  const checks = [
    r.p_any_neutralisation != null ? `Safety car, VSC or red flag: ${pct(r.p_any_neutralisation)}` : null,
    r.expected_retirements != null ? `Expected retirements: ${r.expected_retirements.toFixed(1)}` : null,
    r.p_winner_from_outside_top3_grid != null ? `Winner starts outside the top 3: ${pct(r.p_winner_from_outside_top3_grid)}` : null,
  ].filter((x): x is string => x != null);
  const realised = cp.realised
    ? `After the race: the result was ${cp.realised.surprise_positions.toFixed(1)} positions from the pace-only expectation, more surprising than ${pct(cp.realised.percentile)} of simulated races.`
    : null;
  return { state: "ok", proof, headline, unit: "positions", caption, band, stage: cp.stage_note ?? null, checks, realised };
}

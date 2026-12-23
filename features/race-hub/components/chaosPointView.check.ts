// Plain-node checks for the Chaos Point wording rules (no browser needed):
//   node --experimental-strip-types features/race-hub/components/chaosPointView.check.ts
import assert from "node:assert/strict";
import type { ChaosPoint } from "../../../Lib/api/v2/payloads.ts";
import { chaosPointView } from "./chaosPointView.ts";

const validation = { validated: false, verdict: "not evaluated yet", evaluated_races: null, run_id: null };
const base: ChaosPoint = {
  status: "ok", stage: "post_race", value: 0.06, p10: 0.02, p90: 0.09, direction: "more", raw_value: -0.11, percentile: 87, of_races: 92,
  stage_note: "hindcast: worked out after the race", race: { p_any_neutralisation: 0.79, expected_retirements: 3.72, p_winner_from_outside_top3_grid: 0.21 },
  realised: { surprise_positions: 3.01, percentile: 0.18, drivers_scored: 20, field: 20 }, validation,
};

// the 2024 R8 case: raw -0.11 but 87th percentile -> the page shows the centred +0.06, never the raw score
let v = chaosPointView(base);
assert.equal(v.headline, "+0.06");
assert.equal(v.proof.label, "Not proven");
assert.match(v.caption, /^More chaotic than a typical race: more chaotic than 87% of 92 races$/);
assert.ok(!JSON.stringify(v).includes("0.11"));
assert.equal(v.band, "Likely range +0.02 to +0.09 positions (p10 to p90)");
assert.deepEqual(v.checks, ["Safety car, VSC or red flag: 79%", "Expected retirements: 3.7", "Winner starts outside the top 3: 21%"]);
assert.match(v.realised ?? "", /3\.0 positions .* 18% of simulated races/);

// calmer than typical
v = chaosPointView({ ...base, value: -0.04, p10: -0.07, p90: -0.01, direction: "less", percentile: 30 });
assert.equal(v.headline, "−0.04");
assert.match(v.caption, /^Less chaotic than a typical race: more chaotic than 30% of 92 races$/);

// validated
v = chaosPointView({ ...base, validation: { ...validation, validated: true, verdict: "chaos on beat chaos off in 51 of 93 races" } });
assert.equal(v.proof.label, "Backtested");

// too few races to centre: no headline number, says why
v = chaosPointView({ ...base, value: null, p10: null, p90: null, percentile: null, of_races: 4 });
assert.equal(v.headline, null);
assert.match(v.caption, /at least 10 other races .*\(has 4\)/);

// v2.0 backend (no direction, value is the raw negative score): rank only, never the raw number
v = chaosPointView({ status: "ok", value: -0.11, p10: -0.15, p90: -0.08, percentile: 87, of_races: 92, validation });
assert.equal(v.headline, null);
assert.equal(v.band, null);
assert.equal(v.caption, "More chaotic than 87% of 92 races");
assert.ok(!JSON.stringify(v).includes("0.11"));

// before qualifying, not run, old backend
assert.equal(chaosPointView({ status: "awaiting_grid", value: null, validation }).state, "awaiting_grid");
assert.match(chaosPointView({ status: "awaiting_grid", value: null, validation }).caption, /qualifying/);
assert.equal(chaosPointView({ status: "not_run", value: null, validation }).state, "not_run");
assert.equal(chaosPointView(undefined).state, "absent");
assert.equal(chaosPointView(undefined).proof.label, "Not proven");

console.log("chaosPointView: all checks passed");

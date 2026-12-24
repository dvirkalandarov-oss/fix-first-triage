// Edge cases for the ranking rules. No AI involved. Run: node scripts/rank.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { LISTINGS } from "../lib/data.ts";
import type { Issue } from "../lib/issue.ts";
import { rank } from "../lib/rank.ts";

const sources = new Map([["a", { from: "Yossi", at: "2026-07-16T09:00" }], ["b", { from: "Rina", at: "2026-07-16T08:00" }]]);
const issue = (o: Partial<Issue>): Issue => ({
  listing_id: "L1", problem: "x", category: "other", urgency_signals: [], source_ids: ["a"],
  hazard: "none", damage_spreading: false, essential_out: false, ...o,
});
const one = (o: Partial<Issue>) => rank([issue(o)], LISTINGS, sources)[0];

// L1 occupied, L3 empty with check-in today, L4 empty for 9 days, L6 empty with check-in tomorrow
const cases: [string, Partial<Issue>, number][] = [
  ["gas in an empty unit is still tier 1", { listing_id: "L4", hazard: "gas" }, 1],
  ["electrical danger in an empty unit is tier 1", { listing_id: "L4", hazard: "fire_electrical" }, 1],
  ["injury risk with a guest is tier 1", { hazard: "injury" }, 1],
  ["injury risk in an empty unit is tier 5", { listing_id: "L4", hazard: "injury" }, 5],
  ["injury risk before a check-in today is tier 4", { listing_id: "L3", hazard: "injury" }, 4],
  ["spreading damage in an empty unit is tier 2", { listing_id: "L4", damage_spreading: true }, 2],
  ["broken AC with a guest is tier 3", { category: "climate", essential_out: true }, 3],
  ["the same broken AC in an empty unit is tier 6", { listing_id: "L4", category: "climate", essential_out: true }, 6],
  ["check-in tomorrow is tier 4", { listing_id: "L6" }, 4],
  ["unknown listing without an essential is treated as occupied", { listing_id: null, category: "power", essential_out: true }, 3],
  ["unknown listing with a minor fault is tier 6", { listing_id: null }, 6],
];
for (const [name, input, tier] of cases) test(name, () => assert.equal(one(input).tier, tier));

test("unknown listing asks the sender first", () => assert.match(one({ listing_id: null, hazard: "gas" }).next_step, /^Ask Yossi which listing/));
test("every issue has a reason and a next step", () => {
  for (const [, input] of cases) { const r = one(input); assert.ok(r.reason && r.next_step); }
});
test("same tier: oldest first", () => {
  const out = rank([issue({ problem: "new" }), issue({ problem: "old", source_ids: ["b"] })], LISTINGS, sources);
  assert.deepEqual(out.map((i) => i.problem), ["old", "new"]);
});
test("tier 4: soonest check-in first, even if reported later", () => {
  const out = rank([issue({ listing_id: "L6", source_ids: ["b"] }), issue({ listing_id: "L3" })], LISTINGS, sources);
  assert.deepEqual(out.map((i) => i.listing_id), ["L3", "L6"]);
});

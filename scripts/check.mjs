// Compares the live output with the expected answer for the sample inbox.
// Usage: node scripts/check.mjs [url] [runs]
const url = process.argv[2] ?? "https://fix-first-triage.vercel.app";
const runs = Number(process.argv[3] ?? 3);

// Written before the first run, in ranked order: rule | listing | category | source messages
const EXPECTED = [
  "1 L7 safety m8", "2 L3 water m4,m12", "3 L1 climate m1,m7", "3 L5 wifi m5,m6", "4 L3 supplies m4",
  "4 L6 access m11", "5 L8 safety m15", "6 L4 climate m2", "6 null appliance m13", "6 L2 water m14",
];
const EXPECTED_NOT = "m10,m3,m9";

async function run(n) {
  const start = Date.now();
  const res = await fetch(`${url}/api/triage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"added":[]}' });
  const data = await res.json();
  const secs = ((Date.now() - start) / 1000).toFixed(1);
  if (!res.ok) return console.log(`run ${n}: HTTP ${res.status} ${data.error}`), false;
  const num = (id) => Number(id.slice(1));
  const got = data.issues.map((i) => `${i.tier} ${i.listing_id} ${i.category} ${i.source_ids.sort((a, b) => num(a) - num(b)).join(",")}`);
  const missing = EXPECTED.filter((e) => !got.includes(e));
  const extra = got.filter((g) => !EXPECTED.includes(g));
  const sameOrder = got.join() === EXPECTED.join();
  const ok = sameOrder && data.notIssueIds.sort().join(",") === EXPECTED_NOT && !data.unreadIds.length;
  console.log(`run ${n}: ${ok ? "PASS" : "FAIL"} ${secs}s, ${got.length} issues`, ok ? "" : { sameOrder, missing, extra, not: data.notIssueIds, unread: data.unreadIds });
  if (n === 1) for (const i of data.issues) console.log(`   ${i.tier} | ${i.problem} | ${i.reason} | ${i.next_step}`);
  return ok;
}

const results = await Promise.all(Array.from({ length: runs }, (_, i) => run(i + 1)));
process.exit(results.every(Boolean) ? 0 : 1);

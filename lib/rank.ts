import { NOW, type Listing } from "./data.ts";
import { when } from "./format.ts";
import type { Issue } from "./issue.ts";

// The ranking. Plain rules, checked top to bottom; the first match wins.
// The AI supplies facts about the fault. Booking data and this file decide the order.
export const TIERS = [
  "Danger: gas, fire or electrical anywhere, or any safety risk with a guest in the unit",
  "Damage that is spreading",
  "Guest in the unit without an essential: heating or cooling, water, power, door access, Wi-Fi",
  "Next check-in is today or tomorrow",
  "Safety risk in an empty unit",
  "Everything else, oldest report first",
] as const;

export type Ranked = Issue & { tier: number; reason: string; next_step: string };

type Source = { from: string; at: string };

const OUTAGE: Partial<Record<Issue["category"], string>> = {
  climate: "Heating or cooling is out",
  water: "Water or hot water is out",
  power: "Power is out",
  access: "Door access is not working",
  wifi: "Wi-Fi is down",
};

const GUEST_FIX: Partial<Record<Issue["category"], string>> = {
  climate: "Send a technician today. Offer the guest a temporary fan or heater.",
  water: "Send a plumber today and tell the guest when to expect them.",
  power: "Send an electrician today and tell the guest when to expect them.",
  access: "Get the guest a spare key now, then send a locksmith.",
  wifi: "Guide the guest through a router restart. If it stays down, call the provider.",
};

function arrivesSoon(l: Listing) {
  const tomorrow = new Date(`${NOW.slice(0, 10)}T00:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return l.nextCheckIn.slice(0, 10) <= tomorrow.toISOString().slice(0, 10);
}

function judge(issue: Issue, l: Listing | undefined): { tier: number; reason: string; next_step: string } {
  // Unknown listing: assume a guest is there, so an urgent issue is never ranked too low.
  const occupied = !l || l.guestUntil !== null;
  const where = !l ? "listing unknown, so treated as occupied" : l.guestUntil ? "guest in the unit" : `unit is empty, next guest ${when(l.nextCheckIn)}`;

  if (issue.hazard === "gas")
    return {
      tier: 1,
      reason: `Possible gas leak, ${where}.`,
      next_step: occupied
        ? "Call the guest now: leave the unit, no flames or switches. Then call the gas emergency line."
        : "Keep everyone out and call the gas emergency line now.",
    };
  if (issue.hazard === "fire_electrical")
    return {
      tier: 1,
      reason: `Fire or electrical danger, ${where}.`,
      next_step: occupied
        ? "Call the guest now and tell them to keep clear. If there is smoke or fire, call emergency services. Then send an electrician."
        : "Keep everyone out. If there is smoke or fire, call emergency services. Then send an electrician.",
    };
  if (issue.hazard === "injury" && occupied)
    return { tier: 1, reason: `Someone could get hurt, ${where}.`, next_step: "Warn the guest now, then send someone today to make it safe." };

  if (issue.damage_spreading)
    return {
      tier: 2,
      reason: `Damage is spreading, ${where}. Waiting makes it cost more.`,
      next_step: issue.category === "water" ? "Get the water shut off now, then send a plumber." : "Send someone now to stop the damage.",
    };

  if (issue.essential_out && occupied)
    return {
      tier: 3,
      reason: `${OUTAGE[issue.category] ?? "Something essential is out"}, ${where}.`,
      next_step: GUEST_FIX[issue.category] ?? "Send someone today and tell the guest when to expect them.",
    };

  if (l && !occupied && arrivesSoon(l)) {
    const by = when(l.nextCheckIn);
    return {
      tier: 4,
      reason: `Next guest arrives ${by}.`,
      next_step:
        issue.category === "supplies" ? `Deliver the supplies before ${by}.`
        : issue.category === "access" ? `Fix it before ${by}, or send the guest another way in.`
        : `Fix it before ${by}.`,
    };
  }

  if (l && issue.hazard === "injury")
    return { tier: 5, reason: `Someone could get hurt, but the ${where}.`, next_step: `Make it safe before ${when(l.nextCheckIn)}.` };

  if (!l) return { tier: 6, reason: "Doesn't look urgent, but the listing is unknown.", next_step: "" };
  if (l.guestUntil)
    return { tier: 6, reason: "Guest in the unit, but nothing essential is out.", next_step: `Agree a time with the guest, or fix it after check-out ${when(l.guestUntil)}.` };
  return { tier: 6, reason: `No guest affected: ${where}.`, next_step: `Book a visit before ${when(l.nextCheckIn)}.` };
}

export function rank(issues: Issue[], listings: Listing[], sources: Map<string, Source>): Ranked[] {
  return issues
    .map((issue) => {
      const l = listings.find((x) => x.id === issue.listing_id);
      const reports = issue.source_ids.map((id) => sources.get(id)).filter((s) => s !== undefined).sort((a, b) => a.at.localeCompare(b.at));
      const verdict = judge(issue, l);
      if (!l) verdict.next_step = `Ask ${reports[0]?.from ?? "the sender"} which listing this is. ${verdict.next_step}`.trim();
      return { ranked: { ...issue, ...verdict }, firstReport: reports[0]?.at ?? NOW, checkIn: l?.nextCheckIn ?? "" };
    })
    .sort(
      (a, b) =>
        a.ranked.tier - b.ranked.tier ||
        (a.ranked.tier === 4 ? a.checkIn.localeCompare(b.checkIn) : 0) || // soonest arrival first
        a.firstReport.localeCompare(b.firstReport),
    )
    .map((x) => x.ranked);
}

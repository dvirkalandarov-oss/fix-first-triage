import { z } from "zod";
import { LISTINGS } from "./data.ts";
import type { Ranked } from "./rank.ts";

const listingIds = LISTINGS.map((l) => l.id) as [string, ...string[]];

// What the AI extracts. It states facts only; it never decides priority.
export const TriageSchema = z.object({
  issues: z.array(
    z.object({
      listing_id: z.enum(listingIds).nullable().describe("null when the listing is not stated or is ambiguous"),
      problem: z.string().describe("The problem in plain English, under 10 words, without the listing name"),
      category: z.enum(["safety", "climate", "water", "power", "access", "wifi", "appliance", "supplies", "cleanliness", "other"]),
      hazard: z
        .enum(["none", "gas", "fire_electrical", "injury"])
        .describe("gas: gas smell or leak. fire_electrical: smoke, burning, sparks, exposed wires, shocks. injury: anything else that could hurt someone"),
      damage_spreading: z.boolean().describe("True only if a message says the fault is damaging something beyond itself, such as water reaching a floor, ceiling or neighbour"),
      essential_out: z.boolean().describe("True only if heating or cooling, water, toilet, power, door access or Wi-Fi is not working. False if it works poorly, such as a slow drain"),
      urgency_signals: z.array(z.string()).describe("Short facts stated in the messages that affect urgency. Empty if none"),
      source_ids: z.array(z.string()).describe("Ids of every message reporting this issue"),
    }),
  ),
  not_issue_ids: z.array(z.string()).describe("Ids of messages that report no maintenance or supply problem"),
});

export type Issue = z.infer<typeof TriageSchema>["issues"][number];

export type TriageResult = {
  issues: Ranked[]; // most urgent first
  notIssueIds: string[];
  unreadIds: string[]; // messages the AI skipped, so nothing disappears silently
};

// All data here is made up for the demo.

export type Channel = "guest" | "cleaner" | "owner" | "review";

export type Listing = {
  id: string;
  name: string;
  guestUntil: string | null; // check-out of the guest staying now, or null if empty
  nextCheckIn: string;
};

export type Message = {
  id: string;
  channel: Channel;
  from: string;
  listingId: string | null; // known from the booking or review; null when the sender must name it
  at: string;
  text: string;
};

export const TEAM = ["AC technician", "Cleaner", "Electrician", "Handyman", "Locksmith", "Plumber"];

// Fixed demo clock, so the bookings always make sense.
export const NOW = "2026-07-16T14:00";

export const LISTINGS: Listing[] = [
  { id: "L1", name: "Palm Loft", guestUntil: "2026-07-19T11:00", nextCheckIn: "2026-07-19T15:00" },
  { id: "L2", name: "Harbor View", guestUntil: "2026-07-17T11:00", nextCheckIn: "2026-07-18T15:00" },
  { id: "L3", name: "Garden Studio", guestUntil: null, nextCheckIn: "2026-07-16T16:00" },
  { id: "L4", name: "Old Town Flat", guestUntil: null, nextCheckIn: "2026-07-25T15:00" },
  { id: "L5", name: "Seaside Penthouse", guestUntil: "2026-07-20T11:00", nextCheckIn: "2026-07-22T15:00" },
  { id: "L6", name: "Market House", guestUntil: null, nextCheckIn: "2026-07-17T15:00" },
  { id: "L7", name: "Citrus Cottage", guestUntil: "2026-07-18T11:00", nextCheckIn: "2026-07-18T16:00" },
  { id: "L8", name: "Hilltop Villa", guestUntil: null, nextCheckIn: "2026-07-20T15:00" },
];

const day = (time: string) => `2026-07-16T${time}`;

export const MESSAGES: Message[] = [
  { id: "m1", channel: "guest", from: "Maya", listingId: "L1", at: day("08:12"), text: "AC is dead, it's 34 degrees in here and we have a baby. Please send someone!!" },
  { id: "m2", channel: "owner", from: "Avi", listingId: null, at: day("08:30"), text: "Morning. The AC at Old Town Flat isn't cooling, I noticed when I stopped by. Can someone take a look?" },
  { id: "m3", channel: "guest", from: "Tom", listingId: "L2", at: day("08:41"), text: "Hey, is there free parking on the street or should we use the garage?" },
  { id: "m4", channel: "cleaner", from: "Rina", listingId: null, at: day("09:05"), text: "Garden Studio finished. Water under kitchen sink, I put bucket. Also toilet paper finished and only 1 towel left" },
  { id: "m5", channel: "review", from: "Past guest", listingId: "L5", at: day("09:18"), text: "4 stars. Stunning view and great location, but the Wi-Fi kept dropping every evening." },
  { id: "m6", channel: "guest", from: "Daniel", listingId: "L5", at: day("09:40"), text: "Internet has been completely down since last night. I have work calls all day today." },
  { id: "m7", channel: "cleaner", from: "Yossi", listingId: null, at: day("10:02"), text: "Dropped towels at Palm Loft. Air con there blowing warm, I reset the breaker, no help" },
  { id: "m8", channel: "guest", from: "Emma", listingId: "L7", at: day("10:20"), text: "Hi! Thank you for the welcome basket, the kids loved it :) Where do we leave the rubbish? Also there's a bit of a gas smell near the stove when we come in, probably nothing. Have a great day!" },
  { id: "m9", channel: "owner", from: "Noa", listingId: null, at: day("10:45"), text: "When will I get the June statement for Hilltop Villa?" },
  { id: "m10", channel: "guest", from: "Lucas", listingId: "L3", at: day("11:00"), text: "We land at 13:30. Could we drop our bags before check-in?" },
  { id: "m11", channel: "cleaner", from: "Rina", listingId: null, at: day("11:20"), text: "Market House door keypad not working, code does nothing. I used spare key to get in" },
  { id: "m12", channel: "owner", from: "Dana", listingId: null, at: day("11:45"), text: "The downstairs neighbour just called me. Water is dripping through his ceiling, right under the kitchen of my Garden Studio." },
  { id: "m13", channel: "cleaner", from: "Yossi", listingId: null, at: day("12:10"), text: "Coffee machine broken in the small apartment near the market" },
  { id: "m14", channel: "guest", from: "Tom", listingId: "L2", at: day("12:30"), text: "Not urgent, but the shower drains really slowly." },
  { id: "m15", channel: "review", from: "Past guest", listingId: "L8", at: day("13:05"), text: "Beautiful villa! One thing: the light by the pool steps is out and my mother almost fell at night." },
];

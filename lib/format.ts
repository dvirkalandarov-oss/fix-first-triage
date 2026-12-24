import { NOW, type Listing } from "./data.ts";

// Demo times have no time zone, so read and print them all as UTC.
const date = (iso: string) => new Date(`${iso}:00Z`);

export const time = (iso: string) => iso.slice(11, 16);

export function when(iso: string) {
  const days = (date(iso.slice(0, 10) + "T00:00").getTime() - date(NOW.slice(0, 10) + "T00:00").getTime()) / 86_400_000;
  if (days === 0) return `${time(iso)} today`;
  if (days === 1) return `${time(iso)} tomorrow`;
  return date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export function waited(from: string) {
  const min = (date(NOW).getTime() - date(from).getTime()) / 60_000;
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)}h ${min % 60}m`;
}

export const bookingStatus = (l: Listing) =>
  l.guestUntil ? `Guest staying until ${when(l.guestUntil)}` : `Empty, next check-in ${when(l.nextCheckIn)}`;

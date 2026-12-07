// Pickup intervals offered every day (client decision 2026-12-07: same list daily,
// no per-interval limit — the daily cake capacity in BakerySettings still applies).
// Changing the list is a code change; older orders keep whatever value they stored.
export const PICKUP_TIMES = [
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00",
  "17:00-18:00",
] as const;

export type PickupTime = (typeof PICKUP_TIMES)[number];

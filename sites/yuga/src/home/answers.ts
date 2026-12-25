/*
 * What the home page asks yuga about the night of 31 March 2024 in Paris. The page is built with the
 * answers for 01:30, and works them out again in the browser when the time is changed.
 */
import type { yuga } from "yugajs";
import type { format } from "yugajs/addons/format";

/** The factory both sides ask: core with `format`. */
export const factory = (base: typeof yuga, addon: typeof format) => base.with(addon);

export type Yuga = ReturnType<typeof factory>;

const invalid = "Not a time, so an invalid instance. Nothing throws.";
const skipped = "There was no 02:30, so you get the moment it would have been.";

/** Every sentence an answer can be, so the page keeps the room of the longest one. */
export const notes = {
  h: ["An hour is an hour. The wall clock jumps two.", "An hour is an hour, on the wall clock too.", invalid],
  d: ["A day keeps the time of day, 23 hours later.", "A day keeps the time of day, 24 hours later.", invalid],
  x: [skipped],
};

export const answers = (yuga: Yuga, time: string) => {
  const night = yuga.tz(`2024-03-31 ${time.trim()}`, "Europe/Paris");
  const ok = night.isValid();
  const hour = night.add(1, "hour");
  const day = night.add(1, "day");
  const wall = ok
    ? ((hour.hour() * 60 + hour.minute() - night.hour() * 60 - night.minute() + 1440) % 1440) / 60
    : 0;
  const hours = ok ? Math.round((day.valueOf() - night.valueOf()) / 36e5) : 0;

  return {
    ok,
    h: { out: hour.format(), note: !ok ? invalid : notes.h[wall === 2 ? 0 : 1]! },
    d: { out: day.format(), note: !ok ? invalid : `A day keeps the time of day, ${hours} hours later.` },
    x: { out: yuga.tz("2024-03-31 02:30", "Europe/Paris").format(), note: skipped },
  };
};

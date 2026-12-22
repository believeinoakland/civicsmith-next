// The built-in content types in their registration order, which decides a certain-and-certain tie: minutes before the
// agenda (a packet can be both; the rarer reading first), the substance types before the directory (a report carrying
// a contact block is a report first), policy after regulation (an ordinance is read as law, and a report citing a
// policy as a report, before either is read as a policy), and the one fallback last.

import type { ContentRegistry, ContentType } from "../../../contract.ts";
import { generic } from "./generic.ts";
import { meetingAgenda } from "./meeting-agenda.ts";
import { meetingCalendar } from "./meeting-calendar.ts";
import { meetingMinutes } from "./meeting-minutes.ts";
import { policy } from "./policy.ts";
import { regulation } from "./regulation.ts";
import { staffDirectory } from "./staff-directory.ts";
import { staffReport } from "./staff-report.ts";

export const contentTypes: readonly ContentType[] = Object.freeze([
  meetingCalendar,
  meetingMinutes,
  meetingAgenda,
  staffReport,
  regulation,
  policy,
  staffDirectory,
  generic,
]);

/** Registers every built-in type a registry does not hold, in order; how many it added. */
export function registerContentTypes(registry: ContentRegistry): number {
  const held = new Set(registry.all().map((m) => m.key));
  let n = 0;
  for (const t of contentTypes) {
    if (held.has(t.key)) continue;
    registry.register(t);
    n++;
  }
  return n;
}

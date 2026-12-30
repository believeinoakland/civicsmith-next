// A town for the cases of a due date counted by a line between offices: a desk with no calendar of its own, the clerk whose
// office it may be part of, and a duty of the desk; and what each is told of it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { registerGoverningLines, registerOfficeReader } from "@civicsmith/substrate-calendar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { lineKinds, officeReadAs, recordLine, seededOffice, seedOffices } from "@civicsmith/substrate-organisations";
import { type ObligationId, overdueNoticed, transitionsFor } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  fields,
  firePass,
  norm,
  PROJECT_B,
  page,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

// The desk's own calendar is the town's, open on Friday 14 August 2026; the town clerk's isn't, and nobody works on Sunday.
export const [THURSDAY, FRIDAY, SATURDAY, SUNDAY] = ["2026-08-13", "2026-08-14", "2026-08-15", "2026-08-16"] as const;

/** Whether closed days are those of offices named, or of a list, and not of every office of the town. */
const isOfSome = (held: unknown): boolean =>
  typeof held === "object" && held !== null && ("offices" in held || "list" in held);

/** The town, whose offices' calendars are found as in the product, its clerk, and a desk; and a duty of the desk that is due
 *  one business day after Thursday, a date that the duty states. Without `own`, nothing is held of the days on which the
 *  town's other offices are closed. */
export async function town(s: DurableObjectState, own = true) {
  const w = await world(s, {
    profile: (given) => {
      const holidays = Array.isArray(given.holidays) ? given.holidays : assert.fail("the profile holds closed days");
      return own ? given : { ...given, holidays: holidays.filter(isOfSome) };
    },
    before: (_, { calendar, organisations }) => {
      value(registerGoverningLines(calendar, [lineKinds(organisations).lines.part_of]));
      value(
        registerOfficeReader(calendar, (ctx, named) => {
          const office = officeReadAs(organisations, named);
          return { office, rule: seededOffice(organisations, ctx, office)?.rule ?? null };
        }),
      );
    },
  });
  at(w, `${THURSDAY}T16:00:00Z`);
  const { created } = await wrote(w, seedOffices, {}, w.ctx.ada);
  const clerk = created.find(({ rule }) => rule.entry.startsWith("counterparties/Town Clerk/"))?.office;
  assert.ok(clerk);
  const desk = await entity(w, "office", "Records Desk");
  const n = await norm(w);
  const due = {
    ...{ basis: "rule", statedBy: "law", norm: null, after: { days: 1, count: "business" } },
    cites: page(captured(w)),
  };
  const dutyOf = (over: Record<string, unknown> = {}) => declared(w, fields(desk, n, { due, ...over }));
  const duty = await dutyOf({ trigger: { kind: "date", date: day(THURSDAY) } });
  return { w, clerk, desk, duty, dutyOf };
}

/** Records, as who sees every project, that an office is part of another, as a document says, by default to the end of
 *  2030, so that it is known to hold here; answers the line. With `null` no end is stated. */
export async function partOf(
  w: World,
  from: EntityId,
  to: EntityId,
  document: string,
  end: unknown = "2030-12-31",
): Promise<string> {
  const said = { kind: "part_of", from, to, role: null, capacity: null, title: null };
  const valid = { valid: { from: "2020-01-01", to: end, precision: "day", zone: ZONE } };
  return (await wrote(w, recordLine, { ...said, valid, basis: { passage: page(document) } }, w.ctx.ada)).line;
}

export const inB = (w: World): CallContext => ({ ...w.ctx.bo, sight: { ...w.ctx.bo.sight, projects: [PROJECT_B] } });

/** What a duty's changes say to a call: each state with its due day, and how often it was noticed as overdue. */
export async function told(w: World, obligation: ObligationId, ctx: CallContext): Promise<readonly string[]> {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  const { items } = value(await transitionsFor(w.obligations, ctx, asked));
  const noticed = value(overdueNoticed(w.obligations, ctx, null, 500)).items.filter(
    (one) => one.obligation === obligation,
  );
  return [...items.map((one) => `${one.state} ${one.derivation.dueDate?.value}`), `noticed ${noticed.length}`];
}

/** Runs the consumers on a day at an hour, and in the two minutes after it: of one state recorded for several, each waits
 *  a second for the one before it. */
export async function pass(w: World, on: string, hour = "16"): Promise<void> {
  for (const minute of ["00", "01", "02"]) {
    at(w, `${on}T${hour}:${minute}:00Z`);
    await firePass(w);
  }
}

export const tableOf = (s: DurableObjectState): string => {
  const [table] = s.storage.sql
    .exec(`SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%obligations%transition'`)
    .toArray();
  return String(table?.name ?? assert.fail("no table of transitions is held"));
};
export const rowsHeld = (s: DurableObjectState) => s.storage.sql.exec(`SELECT * FROM "${tableOf(s)}"`).toArray();

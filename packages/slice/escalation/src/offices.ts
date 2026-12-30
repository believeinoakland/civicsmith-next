// How an office stands to what is asked of it at the last stage: whether it is elected, or oversees the office that
// acted; by a line the record holds, or by the profile's word.
import { validAt } from "@civicsmith/found-civil-time";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Addressee } from "@civicsmith/slice-action";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type LineId,
  type LinesConcerning,
  linesConcerning,
  officeReadAs,
  readLine,
  seededOffice,
} from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { teamDay, zoneOf } from "./days.ts";
import { type Reader, tells } from "./eyes.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** What each purpose asks of the office addressed. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export const PURPOSES: Readonly<Record<C.AccountabilityPurpose, "elected" | "oversight" | null>> = {
  official_request: "elected",
  oversight_request: "oversight",
  audit_request: "oversight",
  testimony: null,
  enforcing_legislation: null,
};

/** A line by which an office oversees the one that acted, on the team's day: held for certain, or not to be told. */
type Overseeing = { readonly office: EntityId; readonly line: LineId; readonly holds: boolean };
/** Each letter once, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}
/** The lines of oversight to an office that a context sees, but for those that didn't hold on the day, and what it is told
 *  went of the lines at that office. One recorded of an office that was corrected since is of the one read in its place. */
function overseeing(
  state: State,
  ctx: CallContext,
  actor: EntityId,
): { readonly lines: readonly Overseeing[]; readonly removed: readonly RemovedNote[] } {
  const { organisations, jurisdiction } = state.given;
  const [value, zone] = [teamDay(state, state.instant()), zoneOf(state)];
  const found: Overseeing[] = [];
  const told: RemovedNote[] = [];
  for (const to of new Set([actor, officeReadAs(organisations, actor)]))
    for (let after: string | null = null; ; ) {
      const page: LinesConcerning = must(
        linesConcerning(organisations, ctx, to, ["oversees"], "to", after, 1000),
        "the lines of an office",
      );
      told.push(...page.removed);
      for (const { id, from, valid } of page.lines) {
        if (!("entity" in from)) continue;
        const stands =
          value === null || zone === null
            ? null
            : validAt(valid as never, { value, precision: "day", zone }, { jurisdiction: jurisdiction() });
        if (stands !== "out")
          found.push({ office: officeReadAs(organisations, from.entity), line: id, holds: stands === "in" });
      }
      after = page.lines.at(-1)?.id ?? null;
      if (!page.more || after === null) break;
    }
  return { lines: found, removed: oneEach(told) };
}

/** What the profile that an office was seeded from says of it, and never what another place's says of an office with the
 *  same name; `null` where it is silent, its profiles disagree, or no
 *  profile gave the office. */
function profileSays(state: State, ctx: CallContext, office: EntityId, what: "elected" | "oversight"): boolean | null {
  const seeded = seededOffice(state.given.organisations, ctx, office);
  if (seeded === null) return null;
  const { counterparties } = state.given.profiles().view;
  const given = (Array.isArray(counterparties) ? counterparties : []) as readonly Readonly<Record<string, unknown>>[];
  const says = new Set(
    given
      .filter(
        ({ role, body, bases }) =>
          seeded.rule.entry === `counterparties/${role}/${body}` &&
          Array.isArray(bases) &&
          bases.some(({ profile }) => profile === seeded.rule.profile),
      )
      .map((one) => one[what] ?? null),
  );
  const [only] = says;
  return says.size === 1 && typeof only === "boolean" ? only : null;
}

export type OfficesRead = {
  readonly standing: C.OfficeStanding | null;
  readonly overseers: readonly { readonly office: EntityId; readonly line: LineId }[];
  readonly withheld: boolean;
  readonly removed: readonly RemovedNote[];
};
/** How the office addressed stands to a purpose, as the record has it, and who oversees the one that acted. A line that
 *  the call may not see decides all the same, and reads `null`; `kept` is the standing with every line in it, and has
 *  nothing of what the call is told went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8ghvb1 — Undetermined is a first-class answer
export function officesFor(
  state: State,
  reader: Reader,
  {
    actor,
    to,
    purpose,
  }: { readonly actor: EntityId; readonly to: Addressee; readonly purpose: C.AttachAsked["purpose"] },
): OfficesRead & { readonly kept: C.OfficeStanding | null } {
  const { lines: all } = overseeing(state, state.given.whole(), actor);
  const own = overseeing(state, reader.ctx, actor);
  const visible = new Set(own.lines.flatMap(({ line }) => (tells(state, reader, line) ? [] : [line])));
  const removed = own.removed.filter(({ document }) => !tells(state, reader, document));
  const kept = purpose === null ? null : standingOf(state, all, to, PURPOSES[purpose]);
  const line = kept !== null && kept.by !== "profile" ? kept.by : null;
  const standing = line === null || visible.has(line) ? kept : ({ ...kept, by: null } as C.OfficeStanding);
  const overseers = all.flatMap(({ office, line }) => (visible.has(line) ? [{ office, line }] : []));
  return { kept, standing, overseers, withheld: overseers.length < all.length, removed };
}
function standingOf(
  state: State,
  lines: readonly Overseeing[],
  to: Addressee,
  asks: "elected" | "oversight" | null,
): C.OfficeStanding | null {
  if (asks === null) return null;
  if (to.is !== "office") return { is: "undetermined", by: null };
  const office = officeReadAs(state.given.organisations, to.office);
  const own = asks === "elected" ? [] : lines.filter((one) => one.office === office);
  const line = own.find(({ holds }) => holds) ?? own[0];
  if (line !== undefined) return { is: line.holds ? true : "undetermined", by: line.line };
  const is = profileSays(state, state.given.whole(), office, asks);
  return is === null ? { is: "undetermined", by: null } : { is, by: "profile" };
}

/** A standing that was kept, as the call may read it now: a line withdrawn since is still the one it went by. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export async function standingShown(
  state: State,
  reader: Reader,
  kept: C.OfficeStanding | null,
): Promise<{ readonly office: C.OfficeStanding | null; readonly withheld: boolean }> {
  if (kept === null || kept.by === "profile" || kept.by === null) return { office: kept, withheld: false };
  const read = await call(state.given.ops, reader.ctx, readLine, { line: kept.by });
  const seen = read.ok && !tells(state, reader, kept.by);
  return { office: seen ? kept : ({ ...kept, by: null } as C.OfficeStanding), withheld: !seen };
}

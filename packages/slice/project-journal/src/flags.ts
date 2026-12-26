// The record's own flag on a bundle of this package's: what moved under it, and a member's look at it, by which it is
// cleared, or by the scheduler's where nobody can be told any more of what is under it. What the flag names is read
// through the caller's eyes, as everything here is.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { agedFlags, flagOn, recordReevaluation } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type FlagLookSeen,
  type FlagStands,
  flagEventsSeen,
  flagLookSeen,
  TEXT_MAX,
  type Wording,
} from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type Act, type Holds, isDid, type Settled } from "./acts.ts";
import { bundleOf, held, writeAct } from "./documents.ts";
import { actingIn, type Eyes, everything, Left } from "./eyes.ts";
import { orderOf, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, must, refuse, textOf } from "./values.ts";

type On = "selection" | "milestones" | C.AccountId;
/** The note the record keeps with a re-evaluation, which is never the member's words: those are the act's. */
const LOOKED = "A member of the project looked at what moved.";
const SPENT = "Nobody can be told any more of what moved, so nobody can look at it.";

/** Each bundle of the project's that may carry a flag, with what it is on; an account by its first act, with the
 *  question that one is on. */
function flaggable(state: State, project: Id<string>) {
  const one = (on: On, holds: Exclude<Holds, "project_account">, order: number) => {
    const bundle = bundleOf(state, project, holds);
    return bundle === null ? [] : [{ on, holds: holds as Holds, bundle, question: null as Id<string> | null, order }];
  };
  const accounts = state
    .rows(
      project,
      sql`SELECT bundle, n, question FROM ${ACT} WHERE project = ${project} AND kind IS NOT NULL ORDER BY n`,
    )
    .map((row) => ({
      on: String(row.bundle) as C.AccountId,
      holds: "project_account" as Holds,
      bundle: String(row.bundle) as Id<string>,
      question: row.question === null ? null : (String(row.question) as Id<string>),
      order: orderOf(Number(row.n)),
    }));
  return [...one("selection", "project_selection", 0), ...one("milestones", "project_milestones", 1), ...accounts];
}

/** The stamp of the events a call is told of: their names, which hold no dot. */
const stampOf = (names: readonly string[]): string => names.toSorted().join(".");
/** Whether everything told now was in the stamp that was shown. */
const isAllShown = (now: string, shown: string): boolean => {
  const names = new Set(shown.split("."));
  return now.split(".").every((name) => names.has(name));
};

/** The names of the events that looks at a bundle's flag settled. */
const settledIn = (acts: readonly Act[]): ReadonlySet<string> =>
  new Set(acts.filter(isDid("looked")).flatMap(({ settled }) => settled.map(({ name }) => name)));
/** The names of the acts on questions among what a look settled. */
export const actsSettled = (settled: readonly Settled[]): readonly string[] =>
  settled.flatMap(({ name, source }) => (source === null ? [name] : []));
/** Whether a call may be told of a look at a bundle's flag: as it may of any one thing that the look settled. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function lookSeen(eyes: Eyes, bundle: Id<string>, settled: readonly Settled[]): FlagLookSeen {
  const names = actsSettled(settled);
  const each = settled.flatMap(({ source }): readonly FlagLookSeen[] => {
    if (source === null) return [];
    const stands = eyes.told(source);
    return [stands === "untold" ? "nobody" : stands === "seen" || stands === "gone" ? "seen" : "withheld"];
  });
  if (names.length > 0) each.push(flagLookSeen(eyes.state.given.stances, eyes.ctx, eyes.project, bundle, names));
  return each.includes("seen") ? "seen" : each.includes("withheld") ? "withheld" : "nobody";
}

type Under = {
  readonly stands: FlagStands;
  /** What the call is told of, which a look settles. */
  readonly settles: readonly Settled[];
  /** Whether an event stands besides that others may be told of, which nothing here says to the caller. */
  readonly isLeft: boolean;
};
/** What stands under a bundle's flag for one call, and was settled by no look; `null` where the call is told of nothing.
 *  `left` then says that a source is withheld, and never that others are told of an act on a question. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
function underFlag(
  eyes: Eyes,
  { bundle, question }: { readonly bundle: Id<string>; readonly question: Id<string> | null },
  left: Left,
): Under | null {
  const { state, project } = eyes;
  const read = flagOn(state.record(project), state.given.whole(), bundle);
  if (!read.ok || read.value === null) return null;
  const settled = settledIn(held(state, project, bundle)?.acts ?? []);
  const open = flagEventsSeen(state.given.stances, eyes.ctx, project, read.value).filter(
    ({ name, seen }) => seen !== "nobody" && !settled.has(name),
  );
  const mayBeTold = open.filter(({ seen }) => seen !== "withheld");
  if (mayBeTold.length === 0) return null;
  if (question !== null && !left.shows(eyes.of(question))) return null;
  const kept = new Left();
  let untold = false;
  // Two of one source and cause that were replayed at one instant read alike.
  const moved = new Map<string, FlagStands["moved"][number]>();
  const told = mayBeTold.filter(({ at, event: { source, cause } }) => {
    const stands = eyes.told(source);
    if (stands === "untold") untold = true;
    else if (kept.shows(stands)) moved.set(`${source} ${cause} ${at}`, { source, cause, at });
    else return false;
    return true;
  });
  const last = told
    .map(({ at }) => at)
    .sort()
    .at(-1);
  if (last === undefined) {
    left.add(kept);
    return null;
  }
  const settles = told.map(({ name, seen, event }) => ({ name, source: seen === "not_asked" ? event.source : null }));
  const stands = {
    moved: [...moved.values()],
    last,
    untold,
    withheld: kept.any,
    stamp: stampOf(settles.map(({ name }) => name)),
  };
  return { stands, settles, isLeft: mayBeTold.length < open.length };
}

// canon:tnxf4b — The removal of cited material is never silent
export function flagsShown(eyes: Eyes, after: string | null, limit: number): ReturnType<typeof C.journalFlags> {
  const left = new Left();
  const entries = flaggable(eyes.state, eyes.project).flatMap((one) => {
    const under = underFlag(eyes, one, left);
    return under === null ? [] : [{ order: one.order, make: () => ({ ...under.stands, on: one.on }) }];
  });
  const page = pageOf(eyes.state, eyes.project, "rising", entries, { after, limit });
  // A position that this package never gave is read as the end, there being no refusal to say it by.
  const { items: flags, next } = page.ok ? page.value : { items: [], next: null };
  return { flags, next, ...left.said() };
}

/** Clears the record's flag on a bundle. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function clear(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  bundle: Id<string>,
  note: string,
): void {
  const now = held(state, project, bundle);
  if (now === null) throw new TypeError("project-journal: a flag stands on what is held no longer");
  must(recordReevaluation(state.record(project), tx, ctx, bundle, now.view.version, note), "the clearing of a flag");
}

const PAGE = 200;
/** Every flag that stands on something of this package's in a project, by the scheduler's own eyes. */
function flagsIn(state: State, project: Id<string>) {
  const all: ReturnType<typeof agedFlags>["flags"][number][] = [];
  for (let after = 0; ; ) {
    const { flags, next } = agedFlags(state.record(project), state.given.whole(), 0, after, PAGE);
    if (flags.length === 0) break;
    all.push(...flags);
    after = next;
  }
  return all.filter(
    ({ bundle }) =>
      state.rows(project, sql`SELECT 1 FROM ${ACT} WHERE project = ${project} AND bundle = ${bundle} LIMIT 1`).length >
      0,
  );
}
export const isFlagged = (state: State, project: Id<string>): boolean => flagsIn(state, project).length > 0;
/** Clears, as the scheduler, each flag of a project's under which every event was settled or can be told to nobody, or
 *  which is on a report on a question that nobody can be told of: no member is shown it, and it would age into a finding
 *  that nobody can answer. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function clearSpent(state: State, tx: Transaction, ctx: CallContext, project: Id<string>): void {
  const eyes = everything(state, project);
  const unread = new Set(
    flaggable(state, project).flatMap(({ bundle, question }) =>
      question !== null && eyes.told(question) === "untold" ? [bundle] : [],
    ),
  );
  for (const flag of flagsIn(state, project)) {
    const settled = settledIn(held(state, project, flag.bundle)?.acts ?? []);
    const events = flagEventsSeen(state.given.stances, ctx, project, flag);
    if (unread.has(flag.bundle) || events.every(({ name, seen }) => seen === "nobody" || settled.has(name)))
      clear(state, tx, ctx, project, flag.bundle, SPENT);
  }
}

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function lookAt(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  on: On,
  given: Wording,
  seen: string,
): ReturnType<typeof C.lookAtJournalFlag> {
  const note = textOf("note", given, TEXT_MAX.reason);
  if (!note.ok) return note;
  type Done = Outcome<{ readonly cleared: true }, "not_flagged_here">;
  return state.transact(project, ctx, (tx) => {
    const again = actingIn(state, ctx, project);
    if (!again.ok) return again;
    const eyes = again.value;
    const one = flaggable(state, project).find((each) => each.on === on);
    const under = one === undefined ? null : underFlag(eyes, one, new Left());
    if (one === undefined || under === null) return refuse("not_flagged_here");
    if (under.stands.withheld) return refuse("cause_withheld");
    // By name and never by an instant, since an event may be told to them only now that came before the last they saw.
    if (!isAllShown(under.stands.stamp, seen)) return refuse("moved");
    const { holds, bundle } = one;
    const body = { did: "looked", note: note.value, settled: under.settles } as const;
    if (!writeAct(state, tx, ctx, project, { holds, bundle, body }).ok)
      throw new TypeError("project-journal: a look at a flag couldn't be written");
    // It stands on for whoever is told of more, which this member isn't told.
    if (!under.isLeft) clear(state, tx, ctx, project, bundle, LOOKED);
    return accept({ cleared: true }) as Done;
  });
}

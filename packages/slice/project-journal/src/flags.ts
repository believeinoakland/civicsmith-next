// The record's own flag on a bundle of this package's: what moved under it, and a member's look at it, by which alone it
// is cleared. What the flag names is read through the caller's eyes, as everything here is.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { flagOn, recordReevaluation } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type FlagStands, flagEventsSeen, TEXT_MAX, type Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { Holds } from "./acts.ts";
import { bundleOf, held, writeAct } from "./documents.ts";
import { actingIn, type Eyes, Left } from "./eyes.ts";
import { orderOf, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, refuse, textOf } from "./values.ts";

type On = "selection" | "milestones" | C.AccountId;
/** The note the record keeps with a re-evaluation, which is never the member's words: those are the act's. */
const LOOKED = "A member of the project looked at what moved.";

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

/** What stands under a bundle's flag for one call; `null` where it carries none, or none that the call is told of,
 *  which `left` then says. */
function flagStands(
  eyes: Eyes,
  { bundle, question }: { readonly bundle: Id<string>; readonly question: Id<string> | null },
  left: Left,
): FlagStands | null {
  const { state, project } = eyes;
  const read = flagOn(state.record(project), state.given.whole(), bundle);
  if (!read.ok || read.value === null) return null;
  if (question !== null && !left.shows(eyes.of(question))) return null;
  const kept = new Left();
  let untold = false;
  type Told = { readonly name: string; readonly at: Instant; readonly moved: FlagStands["moved"][number] | null };
  const told = flagEventsSeen(state.given.stances, eyes.ctx, project, read.value).flatMap((one): readonly Told[] => {
    const stands = eyes.told(one.event.source);
    if (stands === "untold") {
      untold = true;
      return [{ name: one.name, at: one.at, moved: null }];
    }
    return kept.shows(stands)
      ? [{ name: one.name, at: one.at, moved: { source: one.event.source, cause: one.event.cause, at: one.at } }]
      : [];
  });
  const last = told
    .map(({ at }) => at)
    .sort()
    .at(-1);
  if (last === undefined) {
    left.add(kept);
    return null;
  }
  const moved = told.flatMap((one) => (one.moved === null ? [] : [one.moved]));
  return { moved, last, untold, withheld: kept.any, stamp: stampOf(told.map(({ name }) => name)) };
}

// canon:tnxf4b — The removal of cited material is never silent
export function flagsShown(eyes: Eyes, after: string | null, limit: number): ReturnType<typeof C.journalFlags> {
  const left = new Left();
  const entries = flaggable(eyes.state, eyes.project).flatMap((one) => {
    const stands = flagStands(eyes, one, left);
    return stands === null ? [] : [{ order: one.order, make: () => ({ ...stands, on: one.on }) }];
  });
  const page = pageOf(eyes.state, eyes.project, "rising", entries, { after, limit });
  // A position that this package never gave is read as the end, there being no refusal to say it by.
  const { items: flags, next } = page.ok ? page.value : { items: [], next: null };
  return { flags, next, ...left.said() };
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
    const stands = one === undefined ? null : flagStands(eyes, one, new Left());
    if (one === undefined || stands === null) return refuse("not_flagged_here");
    if (stands.withheld) return refuse("cause_withheld");
    // By name and never by an instant, since an event may be told to them only now that came before the last they saw.
    if (!isAllShown(stands.stamp, seen)) return refuse("moved");
    const { holds, bundle } = one;
    const written = writeAct(state, tx, ctx, project, { holds, bundle, body: { did: "looked", note: note.value } });
    const now = held(state, project, bundle);
    if (!written.ok || now === null) throw new TypeError("project-journal: a look at a flag couldn't be written");
    const cleared = recordReevaluation(state.record(project), tx, ctx, bundle, now.view.version, LOOKED);
    if (!cleared.ok) throw new TypeError(`project-journal: a flag was not cleared (${cleared.code})`);
    return accept({ cleared: true }) as Done;
  });
}

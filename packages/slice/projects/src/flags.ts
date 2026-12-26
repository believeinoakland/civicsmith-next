// The record's flag on a project's work, the page of every flag on what the three packages keep, and the look that
// clears one. An event under the flag is told to whoever may be told of it, settled by name by the member who was shown
// it, and the flag is cleared once every event was settled or can be told to nobody: by a look, or, where a purge left
// none that anybody could look at, by `project-moves`.
import { compareInstants, type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { flagOn, readBundle, recordReevaluation } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import { ACCOUNT_ID, journalFlags, lookAtJournalFlag } from "@civicsmith/slice-project-journal";
import {
  type FlagStands,
  flagEventsSeen,
  lookAtStanceFlag,
  STANCE_ID,
  stanceFlags,
  TEXT_MAX,
  thingsSeen,
  type Wording,
} from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { actsOn, bundleOf, heldAt, orAbsent, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf } from "./eyes.ts";
import { joinedPage, type Part } from "./joined.ts";
import type { Asked } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, must, refuse, textOf } from "./values.ts";

/** Kept by the record for good, so it is no member's words. */
const NOTE = "A member looked at what moved under the project's work.";
const SPENT_NOTE = "Nothing is left that moved under the project's work and that anybody could look at.";
/** The flag on the project's work, `null` for none. */
export function flagOf(state: State, project: Id<string>) {
  const bundle = bundleOf(state, project);
  return bundle === null
    ? null
    : must(flagOn(state.record(project), state.whole(), bundle), "the flag on a project's work");
}

/** The names of the events that a look at the work's flag settled. */
const settledIn = (state: State, project: Id<string>): ReadonlySet<string> =>
  new Set(actsOn(state, project, "flag").flatMap((one) => heldAt<"flag_looked_at">(state, project, one).body.events));

const BEGINS = "work";
/** The stamp of what a reader was shown: the names of it, which tell nothing of what was left out. */
const stampOf = (names: readonly string[]): string => [BEGINS, ...names.toSorted()].join(".");
const isInStamp = (stamp: string, names: readonly string[]): boolean => {
  const [begins, ...shown] = stamp.split(".");
  return begins === BEGINS && names.every((name) => shown.includes(name));
};

/** What stands under the flag on the work for one reader, `null` where they are told of nothing; the names of the events
 *  they are told of; whether another stands that somebody else may be told of; and what the page says is left out. */
type WorkFlag = {
  readonly stands: FlagStands | null;
  readonly shown: readonly string[];
  readonly isLeft: boolean;
  readonly left: Eyes["left"];
};
function workFlag(reader: Eyes): WorkFlag {
  const eyes = reader.anew();
  const { state, ctx, project } = eyes;
  const { stances } = state.given;
  const nothing = { stands: null, shown: [], isLeft: false, left: eyes.left };
  const bundle = bundleOf(state, project);
  if (bundle === null) return nothing;
  const record = state.record(project);
  const flag = flagOf(state, project);
  if (flag === null) return nothing;
  const settled = settledIn(state, project);
  const { edges } = must(readBundle(record, state.whole(), bundle), "a project's work");
  const cited = new Set(edges.map(({ target }) => target));
  let last: Instant | null = null;
  let [isUntold, isWithheld, isLeft] = [false, false, false];
  const moved = new Map<string, FlagStands["moved"][number]>();
  const shown: string[] = [];
  for (const { name, at, event, seen } of flagEventsSeen(stances, ctx, project, flag)) {
    if (seen === "nobody" || settled.has(name)) continue;
    // An act on a question that this reader may not be told of: left out, unsaid, and kept for whoever may.
    if (seen === "withheld") {
      isLeft = true;
      continue;
    }
    const { source, cause } = event;
    // One replayed over a version that was expunged may be of what the work never named, and nobody is told what it was.
    if (!cited.has(source) || thingsSeen(stances, ctx, [source])[0] === "untold") isUntold = true;
    else if (eyes.shows([source])) moved.set(`${source} ${cause} ${at}`, { source, cause, at });
    else {
      isWithheld = true;
      continue;
    }
    shown.push(name);
    if (last === null || compareInstants(at, last) > 0) last = at;
  }
  if (last === null) return { ...nothing, isLeft: isLeft || isWithheld };
  const said = { moved: [...moved.values()], last, untold: isUntold, withheld: isWithheld };
  const stands = { ...said, stamp: stampOf(shown) };
  return { stands, shown, isLeft, left: { withheld: false, sourceWithheld: false } };
}

type Flag = C.FlagShown;
/** The flags the reader is told of, on the work first, then on the stances, then on what the journal keeps. */
export function flagsShown(eyes: Eyes, asked: Asked) {
  const { state, ctx, project } = eyes;
  const { stancesJoining, journalJoining } = state.given;
  const ofWork: Part<Flag> = () => {
    const { stands, left } = workFlag(eyes);
    return { items: stands === null ? [] : [{ on: "work", ...stands }], next: null, ...left };
  };
  const ofStances: Part<Flag> = (after, limit) => {
    const { flags, ...page } = stanceFlags(stancesJoining, ctx, project, after, limit);
    return { items: flags, ...page };
  };
  const ofJournal: Part<Flag> = (after, limit) => {
    const { flags, ...page } = journalFlags(journalJoining, ctx, project, after, limit);
    return { items: flags, ...page };
  };
  return joinedPage(
    [ofWork, ofStances, ofJournal],
    asked,
    () => false,
    ({ on }) => on,
  );
}
export function flagsRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const eyes = eyesOf(state, ctx, asked.project);
  return eyes.ok ? flagsShown(eyes.value, asked) : eyes;
}
export function isFlagged(eyes: Eyes): boolean {
  const page = must(flagsShown(eyes, { after: null, limit: 1 }), "the first of a project's flags");
  return page.items.length > 0;
}

// ---- the look ----

/** Clears the record's flag on the work. */
function clear(state: State, tx: Transaction, ctx: CallContext, project: Id<string>, note: string): void {
  const record = state.record(project);
  const bundle = must(orAbsent(bundleOf(state, project)), "the project's bundle");
  const { version } = must(readBundle(record, state.whole(), bundle), "a project's work");
  must(recordReevaluation(record, tx, ctx, bundle, version, note), "a look at a project's work");
}
/** Clears a flag under which nothing is left but what was settled or can be told to nobody any more. */
export function clearSpent(state: State, tx: Transaction, project: Id<string>): void {
  const whole = state.whole();
  const flag = flagOf(state, project);
  if (flag === null) return;
  const settled = settledIn(state, project);
  const events = flagEventsSeen(state.given.stances, whole, project, flag);
  if (events.every(({ name, seen }) => seen === "nobody" || settled.has(name)))
    clear(state, tx, whole, project, SPENT_NOTE);
}

type Look = { readonly project: Id<string>; readonly note: Wording; readonly seen: string };
/** Records a member's look at the flag on the work. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function lookAtWork(state: State, ctx: CallContext, { project, note, seen }: Look) {
  const text = textOf("note", note, TEXT_MAX.reason);
  if (!text.ok) return text;
  return state.transact(ctx, project, (tx) => {
    const eyes = actingIn(state, ctx, project);
    if (!eyes.ok) return eyes;
    const { stands, shown, isLeft } = workFlag(eyes.value);
    if (stands === null) return refuse("not_flagged_here");
    if (stands.withheld) return refuse("cause_withheld");
    // Something may come to be told them that moved before the last they saw, so that instant wouldn't do.
    if (!isInStamp(seen, shown)) return refuse("moved");
    writeAct<"flag_looked_at">(state, tx, ctx, project, { did: "flag_looked_at", note: text.value, events: shown });
    // What the member may not be told of keeps the flag for whoever may, and nothing tells them so.
    if (!isLeft) clear(state, tx, ctx, project, NOTE);
    return accept({ cleared: true as const });
  });
}

export type LookAsked = {
  readonly project: string;
  readonly on: string;
  readonly note: Wording;
  readonly seen: string;
};
/** Passes the look to the package that keeps what is flagged: each clears its own flag, and no other's. */
export function lookedAtFlagRun(state: State, ctx: CallContext, { project: asked, on, note, seen }: LookAsked) {
  const eyes = actingIn(state, ctx, asked);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const { stancesJoining, journalJoining } = state.given;
  if (on === "work") return lookAtWork(state, ctx, { project, note, seen });
  const stance = parseId(STANCE_ID, on);
  if (stance.ok) return lookAtStanceFlag(stancesJoining, ctx, project, stance.value, note, seen);
  if (on === "selection" || on === "milestones") return lookAtJournalFlag(journalJoining, ctx, project, on, note, seen);
  const account = parseId(ACCOUNT_ID, on);
  return account.ok
    ? lookAtJournalFlag(journalJoining, ctx, project, account.value, note, seen)
    : refuse("not_flagged_here");
}

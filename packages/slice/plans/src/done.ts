// What was done about a matter, and where it stands by that (the contract's rule "what was done about a matter"): the one
// place that says so, for the page, an offer, a phase that waits on a matter and an option about to be started.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { entriesOf } from "@civicsmith/slice-action";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import {
  type EscalationId,
  type EscalationListed,
  type EscalationState,
  escalationHistory,
  escalationsOf,
} from "@civicsmith/slice-escalation";
import { textsOfAction } from "@civicsmith/slice-filings";
import type * as C from "../contract.ts";
import type { Done, DoneAbout, DoneFor, EscalationMove, FirstReached, StandsOf } from "./answers.ts";
import type { MatterHeld, Named } from "./rows.ts";
import type { Door, Eyes } from "./sight.ts";
import { type AboutHeld, everyItem, PLANS_PAGE_MAX } from "./values.ts";

type OfNorm = Extract<AboutHeld, { readonly norm: string }>;
const normKey = ({ norm, portion }: Pick<OfNorm, "norm" | "portion">): string => JSON.stringify([norm, portion]);
const isBroken = (held: DeterminationHeld, about: OfNorm): boolean =>
  held.norms.some((one) => one.determined === "noncompliant" && normKey(one) === normKey(about));

/** A determination and those it took the place of, the latest first, as far as the call sees them. */
export function* lineBack(eyes: Eyes, id: string): Generator<DeterminationHeld> {
  for (let held = eyes.determination(id); held !== null; ) {
    yield held;
    held = held.supersedes === null ? null : eyes.determination(held.supersedes.determination);
  }
}
/** The determinations that took the place of one, the next first, itself before them. */
function* lineOn(eyes: Eyes, id: string): Generator<DeterminationHeld> {
  for (let held = eyes.determination(id); held !== null; ) {
    yield held;
    held = held.standing.is === "superseded" ? eyes.determination(held.standing.by) : null;
  }
}

// ---- its escalation ----

/** The norms an escalation pursues or pursued: what each determination of its line found broken, from the one it was
 *  opened on, which is the last that stood when it was opened. */
function pursued(eyes: Eyes, { determination, at }: EscalationListed) {
  const norms = new Set<string>();
  let whole = true;
  for (const held of lineBack(eyes, determination)) {
    for (const one of held.norms) if (one.determined === "noncompliant") norms.add(normKey(one));
    whole &&= !held.withheld;
    // Only one that finds a breach is escalated, so of two of one moment it was opened on the one that does.
    if (compareInstants(held.at, at) <= 0 && norms.size > 0) break;
  }
  return { norms, whole };
}
/** The one a matter's is, of the escalations that pursue its norm, the newest first. */
const picked = <T extends { readonly state: EscalationState }>(all: readonly T[]): T | null =>
  all.find(({ state }) => state === "open" || state === "suspended") ?? all[0] ?? null;

const PURSUED = { suspend: "suspended", resume: "open", stop: "stopped", reopen: "open" } as const;
/** Every stage an escalation came to and every state, in order, or `null` where its history can't be read. */
async function movesOf({ state, ctx }: Eyes, escalation: EscalationId): Promise<readonly EscalationMove[] | null> {
  const acts = await everyItem((after) =>
    call(state.given.ops, ctx, escalationHistory, { escalation, after, limit: PLANS_PAGE_MAX }),
  );
  if (acts === null) return null;
  return acts.toReversed().flatMap(({ did, stages, at }) => {
    const moved = (...to: readonly EscalationMove["is"][]) => to.map((is) => ({ escalation, is, at }));
    if (did === "opened") return moved("open", "documentation");
    if (did === "advanced" && stages !== null) return moved(stages.to);
    if (did === "ended") return moved("ended");
    return Object.hasOwn(PURSUED, did) ? moved(PURSUED[did as keyof typeof PURSUED]) : [];
  });
}
/** The escalations that pursue a matter's norm, the newest first, with the matter's own by the rule's choice. */
function escalationsFor(eyes: Eyes, about: AboutHeld) {
  if ("question" in about) return { all: [], escalation: null, alone: false, untold: false };
  const { state, ctx } = eyes;
  const all = escalationsOf(state.given.escalations, ctx, about.determination as DeterminationHeld["determination"])
    .map((one) => ({ ...one, ...pursued(eyes, one) }))
    .filter(({ norms }) => norms.has(normKey(about)));
  if (all.some(({ escalation }) => eyes.tellsOfSource(escalation)))
    return { all: [], escalation: null, alone: false, untold: true };
  const its = picked(all);
  if (its === null) return { all, escalation: null, alone: false, untold: false };
  const { norms, whole, ...escalation } = its;
  return { all, escalation, alone: whole && norms.size === 1, untold: false };
}
/** Every move of each escalation that pursued a matter, in the order made, or `null` where they can't be read. */
export async function movesFor(eyes: Eyes, about: AboutHeld): Promise<DoneAbout["moves"]> {
  const { all } = escalationsFor(eyes, about);
  const moves = await Promise.all(all.map((one) => movesOf(eyes, one.escalation)));
  const read = moves.filter((of) => of !== null);
  return read.length < moves.length ? null : read.flat().toSorted((one, other) => compareInstants(one.at, other.at));
}

// ---- what was sent, approved and cured ----

/** The cures of a matter's breach, which its determination's line reads under the last that finds it. One by a
 *  determination that the call may not see is not among them, and nothing says so. */
function curesOf(eyes: Eyes, about: AboutHeld): readonly Done[] {
  if ("question" in about) return [];
  const read = [...lineOn(eyes, about.determination)].findLast((held) => isBroken(held, about));
  return (read?.curedBy ?? []).flatMap(({ norm, portion, by, at, stands }) =>
    stands && norm !== null && normKey({ norm, portion }) === normKey(about) && !eyes.tellsOfSource(by)
      ? [{ did: "cured", at, by: { kind: "determination", id: by } } as const]
      : [],
  );
}
/** What was done under one action, or `null` where some of it is withheld. */
function underAction(eyes: Eyes, action: string): readonly Done[] | null {
  const { state, ctx } = eyes;
  const held = eyes.action(action);
  if (held === null) return null;
  const entries = entriesOf(state.given.actions, ctx, action);
  if (!entries.ok) return null;
  const texts = textsOfAction(state.given.filings, ctx, held.action);
  const offers = new Set(
    texts.flatMap(({ purpose, sent }) => (purpose.for === "chance_to_fix" && sent ? [sent.entry] : [])),
  );
  const sendings = entries.value.filter(({ is, stands }) => is === "sent" && stands);
  if (sendings.some(({ entry }) => eyes.tellsOfSource(entry))) return null;
  const by: Named = { kind: "action", id: action };
  return [
    ...texts
      .filter(({ purpose }) => purpose.for === "account")
      .flatMap(({ approvedAt }): readonly Done[] => [
        { did: "drafted", at: null, by },
        ...(approvedAt === null ? [] : [{ did: "approved", at: approvedAt, by } as const]),
      ]),
    ...sendings.map(
      ({ entry, recordedAt }): Done => ({
        did: offers.has(entry) ? "chance_to_fix" : "sent_else",
        at: recordedAt,
        by: { kind: "reply", id: entry },
      }),
    ),
  ];
}

/** What was done about a matter, but for the moves of its escalation, which alone must be waited for: so an act asks it
 *  inside its transaction. */
export const doneNow = (door: Pick<Door, "rows" | "eyes">, matter: MatterHeld): Omit<DoneAbout, "moves"> =>
  door.eyes.once(`done now ${matter.matter}`, () => {
    const { rows, eyes } = door;
    const under = rows.options
      .filter(({ started, states }) => started !== null && states.serves.includes(matter.matter))
      .map((option) => underAction(eyes, rows.actionOf(option) ?? ""));
    const { escalation, alone, untold } = escalationsFor(eyes, matter.about);
    return {
      done: [...under.flatMap((done) => done ?? []), ...curesOf(eyes, matter.about)],
      escalation,
      alone,
      untold: { action: under.includes(null), escalation: untold },
    };
  });
export const doneFor: DoneFor = (door, matter) =>
  door.eyes.once(`done ${matter.matter}`, async () => ({
    ...doneNow(door, matter),
    moves: await movesFor(door.eyes, matter.about),
  }));

// ---- the word ----

/** Where a matter stands by the things done and how its escalation stands: the last that fits. */
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
function wordBy(
  done: ReadonlySet<Done["did"]>,
  state: EscalationState | null,
): Exclude<C.MatterStands, "undetermined"> {
  if (state === "ended") return "ended";
  if (done.has("cured")) return "fixed";
  if (state === "stopped") return "stopped";
  if (done.has("sent_else")) return "acting";
  if (done.has("chance_to_fix")) return "fix_offered";
  return done.has("approved") ? "documented" : "nothing_yet";
}
/** The words that something withheld under an action could still turn to a later one. */
const BEFORE_ACTING: readonly C.MatterStands[] = ["nothing_yet", "documented", "fix_offered"];

// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:8ghvb1 — Undetermined is a first-class answer
export const standsOf: StandsOf = ({ done, escalation, untold }) => {
  const word = wordBy(new Set(done.map(({ did }) => did)), escalation?.state ?? null);
  return untold.escalation || (untold.action && BEFORE_ACTING.includes(word)) ? "undetermined" : word;
};

type Happened = { readonly at: Instant; readonly done?: Done; readonly move?: EscalationMove };
const STATES: ReadonlySet<string> = new Set<EscalationState>(["open", "suspended", "stopped", "ended"]);

/** It goes through all that happened in order, and asks of each moment what `standsOf` asks of now: which escalation was
 *  the matter's then, and where it stood by that. */
export const firstReached: FirstReached = ({ done, moves, untold }, reaches) => {
  if (moves === null || untold.escalation || (untold.action && reaches === "acting")) return "undetermined";
  const happened: readonly Happened[] = [
    ...done.flatMap((one) => (one.at === null ? [] : [{ at: one.at, done: one }])),
    ...moves.map((move) => ({ at: move.at, move })),
  ].toSorted((one, other) => compareInstants(one.at, other.at));
  const so = new Set<Done["did"]>();
  /** The newest opened first. */
  const open: { readonly escalation: EscalationId; state: EscalationState; stage: string }[] = [];
  for (const { at, done: one, move } of happened) {
    if (one !== undefined) so.add(one.did);
    if (move !== undefined) {
      const known = open.find(({ escalation }) => escalation === move.escalation);
      const of = known ?? { escalation: move.escalation, state: "open", stage: "documentation" };
      if (known === undefined) open.unshift(of);
      if (STATES.has(move.is)) of.state = move.is as EscalationState;
      else of.stage = move.is;
    }
    const its = picked(open);
    if (wordBy(so, its?.state ?? null) === reaches || its?.stage === reaches)
      return { at, by: one === undefined ? [] : [one.by] };
  }
  return null;
};

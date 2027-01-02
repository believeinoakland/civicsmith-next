// What was done about a matter, and where it stands by that (the contract's rule "what was done about a matter"): the one
// place that says so, for the page, an offer, a phase that waits on a matter and an option about to be started.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { entriesOf } from "@civicsmith/slice-action";
import type { CureShown, DeterminationHeld } from "@civicsmith/slice-determinations";
import type { EscalationId, EscalationListed, EscalationState } from "@civicsmith/slice-escalation";
import { textsOfAction } from "@civicsmith/slice-filings";
import type * as C from "../contract.ts";
import type { Done, DoneAbout, DoneFor, EscalationMove, FirstReached, StandsOf } from "./answers.ts";
import type { Named } from "./rows.ts";
import type { Eyes } from "./sight.ts";
import { type AboutHeld, sameNorm } from "./values.ts";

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

/** The one a matter's is, of the escalations that pursue its norm, the newest first. */
const picked = <T extends { readonly state: EscalationState }>(all: readonly T[]): T | null =>
  all.find(({ state }) => state === "open" || state === "suspended") ?? all[0] ?? null;

/** Every stage and every state an escalation came to, in order. */
const movesOf = ({ escalation, reached }: EscalationListed): readonly EscalationMove[] =>
  reached.map(({ is, at }) => ({ escalation, is, at }));
/** The escalations that pursue a matter's norm, the newest first, with the matter's own by the rule's choice. Whether one
 *  of the line pursues a norm of which how it reads is withheld can't be told, nor of one that would tell of a source. */
function escalationsFor(
  eyes: Eyes,
  about: AboutHeld,
): Pick<DoneAbout, "escalation"> & {
  readonly all: readonly EscalationListed[];
  readonly untold: boolean;
} {
  if ("question" in about) return { all: [], escalation: null, untold: false };
  const over = eyes.escalationsOver(about);
  const untold = over.some(({ escalation }) => eyes.tellsOfSource(escalation)) || !eyes.tellsOfBreach(about);
  if (untold) return { all: [], escalation: null, untold: over.length > 0 };
  const all = eyes.escalations(about);
  return { all, escalation: picked(all), untold: false };
}

// ---- what was sent, approved and cured ----

/** The cures of a matter's breach, as the last determination of its line that names the norm reads them. One that the
 *  call may not see is not among them, and nothing says so. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function curesOf(eyes: Eyes, about: AboutHeld): readonly CureShown[] {
  if ("question" in about) return [];
  const read = [...lineOn(eyes, about.determination)].findLast(({ norms }) =>
    norms.some((one) => sameNorm(one, about)),
  );
  return (read?.curedBy ?? []).filter((cure) => sameNorm(cure, about));
}
/** Those of them that stand. */
const standing = (eyes: Eyes, cures: readonly CureShown[]): readonly CureShown[] =>
  cures.filter(({ cure, stands }) => stands && eyes.seesCure(cure));
/** Whether a matter's breach has a cure of which the call isn't told whether it stands, since its event was withdrawn for
 *  it, or its papers went. That is said, for else the office would read as one that cured nothing. Of a copy, of those linked by then alone. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const hasCureUntold = (eyes: Eyes, about: AboutHeld, by: Instant | null = null): boolean =>
  curesOf(eyes, about).some(({ cure, at }) => eyes.isCureUntold(cure) && (by === null || compareInstants(at, by) <= 0));
/** Whether something is withheld by which a word on a matter could be another. */
export const isUntold = (untold: DoneAbout["untold"]): boolean => Object.values(untold).includes(true);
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

/** What was done about a matter, answered at once, so that an act asks it inside its transaction too. */
export const doneFor: DoneFor = (door, matter) =>
  door.eyes.once(`done ${matter.matter}`, () => {
    const { rows, eyes } = door;
    const under = rows.options
      .filter(({ started, states }) => started !== null && states.serves.includes(matter.matter))
      .map((option) => underAction(eyes, rows.actionOf(option) ?? ""));
    const { all, escalation, untold } = escalationsFor(eyes, matter.about);
    const cures = standing(eyes, curesOf(eyes, matter.about));
    const cured = cures.map(({ cure, at }): Done => ({ did: "cured", at, by: { kind: "cure", id: cure } }));
    return {
      done: [...under.flatMap((done) => done ?? []), ...cured],
      cures,
      escalation,
      moves: all.flatMap(movesOf).toSorted((one, other) => compareInstants(one.at, other.at)),
      untold: {
        action: under.includes(null),
        escalation: untold,
        reads: "determination" in matter.about && !eyes.tellsReading(matter.about),
        cure: cures.length === 0 && hasCureUntold(eyes, matter.about),
      },
    };
  });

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
  return untold.reads ||
    untold.escalation ||
    (untold.action && BEFORE_ACTING.includes(word)) ||
    (untold.cure && word !== "ended")
    ? "undetermined"
    : word;
};

/** What was done that some of the words a phase waits for say. */
const DONE_BY: Readonly<Partial<Record<string, Done["did"]>>> = { acting: "sent_else", fixed: "cured" };
type Happened = { readonly at: Instant; readonly done?: Done; readonly move?: EscalationMove };
const STATES: ReadonlySet<string> = new Set<EscalationState>(["open", "suspended", "stopped", "ended"]);

/** It goes through all that happened in order, and asks of each moment what `standsOf` asks of now: which escalation was
 *  the matter's then, and where it stood by that. */
export const firstReached: FirstReached = ({ done, moves, untold }, reaches) => {
  if (untold.reads || untold.escalation || (untold.action && reaches === "acting")) return "undetermined";
  if (untold.cure && reaches === "fixed") return "undetermined";
  const happened: readonly Happened[] = [
    ...done.flatMap((one) => (one.at === null ? [] : [{ at: one.at, done: one }])),
    ...moves.map((move) => ({ at: move.at, move })),
  ].toSorted((one, other) => compareInstants(one.at, other.at));
  const so = new Set<Done["did"]>();
  /** The newest opened first. */
  const open: { readonly escalation: EscalationId; state: EscalationState; stage: string }[] = [];
  /** A move alone lets what was done before it tell where the matter stands: once it is reopened, that it is acted on. */
  const movedBy = (move: EscalationMove | undefined, at: Instant): readonly Named[] => [
    ...(move === undefined ? [] : [{ kind: "escalation", id: move.escalation } as const]),
    ...done
      .filter((one) => one.at !== null && compareInstants(one.at, at) <= 0 && one.did === DONE_BY[reaches])
      .map(({ by }) => by),
  ];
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
      return { at, by: one === undefined ? movedBy(move, at) : [one.by] };
  }
  return null;
};

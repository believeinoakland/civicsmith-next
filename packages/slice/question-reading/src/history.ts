// What was done to a question: its own history, as the keeper has it, and what became of the documents captured for it,
// which `intake/review` keeps, read as one list.
import type { AsData } from "@civicsmith/intake-file-safety";
import type { AsideAct } from "@civicsmith/intake-review";
import { compareInstants, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type ActDone,
  actsHeld,
  actsTold,
  type HeldActDone,
  type HeldQuestion,
  heldQuestion,
  limitSeen,
  linesSeen,
  type QuestionId,
  type QuestionUnknown,
  type SuggestionActed,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { INQUIRY_PAGE_MAX } from "./declare.ts";
import { readsThinking } from "./drawings.ts";
import { asideActs, pageThrough } from "./listed.ts";
import { legsSeen } from "./show.ts";
import { pageOf, placeAfter, positionAt, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** Whether the call sees an account that was suggested: while it is held whoever holds it says, and then the project that
 *  alone saw it, with to whom it was limited as it went. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
function suggestionSeen(state: State, ctx: CallContext, question: QuestionId, one: SuggestionActed): boolean {
  if (one.over !== null && !readsThinking(ctx, one.over)) return false;
  return one.stands
    ? (state.suggested?.(ctx, question, one.proposal) ?? null) !== null
    : one.limited.every((limit) => limitSeen(ctx, limit));
}

/** Of acts on a question, those the call may see, in the order given: by what each was on, as the keeper says, and one
 *  on a suggestion by whether the call sees that too; and each as the call is told it, without the words of an AI's that
 *  it may not be told. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function seenAmong(
  state: State,
  ctx: CallContext,
  question: QuestionId,
  acts: readonly HeldActDone[],
): readonly HeldActDone[] {
  const places = acts.map((one) => one.place);
  const seen = linesSeen(state.given.held, ctx, question, places);
  const all = acts.filter(
    ({ suggestion }, n) =>
      seen[n] === "seen" && (suggestion === null || suggestionSeen(state, ctx, question, suggestion)),
  );
  return actsTold(state.given.held, ctx, all);
}
/** The next acts after a place, newest first, that the call may see, with the place to go on from. */
function actsSeen(state: State, ctx: CallContext, question: QuestionId, after: number | null, most: number) {
  const acts = actsHeld(state.given.held, question, after, most);
  return {
    items: seenAmong(state, ctx, question, acts),
    next: acts.length < most ? null : (acts.at(-1)?.place ?? null),
  };
}

/** Where a page ended in each of the two lists: the place of the last act of the question's own, and the last act on a
 *  document; `null` where none was given yet. */
type Place = { readonly held: number | null; readonly aside: AsideKey | null };
/** An act on a document by what it says of itself, since where it stands in its list turns on what the call may see. */
type AsideKey = readonly [number, string, string];
const keyOf = ({ at, document, act }: AsideAct): AsideKey => [Date.parse(at), document, act];
const compare = (one: AsideKey, other: AsideKey): number =>
  one[0] - other[0] || (one[1] < other[1] ? -1 : one[1] > other[1] ? 1 : 0) || (one[2] < other[2] ? -1 : 1);
const same = (one: AsideKey, other: AsideKey): boolean => one.every((part, place) => part === other[place]);

const ofQuestion = ({
  did,
  by,
  at,
  reason,
  removed,
  ground,
  on,
  version,
  words,
  wait,
}: HeldActDone): C.QuestionAct => ({
  did,
  by,
  at,
  reason,
  removed,
  ground: ground as AsData<ExpungeGround> | null,
  leg: on?.leg ?? null,
  target: on?.target ?? null,
  version,
  words,
  wait,
  document: null,
});
const ofDocument = ({ act, by, at, reason, document }: AsideAct): C.QuestionAct => ({
  did: act === "set_aside" ? "document_set_aside" : "document_restored",
  by,
  at,
  reason,
  removed: false,
  ground: null,
  leg: null,
  target: null,
  version: null,
  words: null,
  wait: null,
  document,
});

type Asked = { readonly question: string; readonly after: string | null; readonly limit: number };
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function historyRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<C.InquiryPage<C.QuestionAct>, QuestionUnknown | C.PositionMalformed>> {
  const known = heldQuestion(state.given.held, ctx, asked.question);
  if (!known.ok) return known;
  const { id } = known.value;
  const list = `history:${id}`;
  const position = placeAfter(state, list, asked.after);
  if (!position.ok) return position;
  const from = (position.value as Place | null) ?? { held: null, aside: null };
  const most = pageOf(asked.limit, INQUIRY_PAGE_MAX);
  const own = pageThrough(most, from.held, (after, limit) => actsSeen(state, ctx, id, after, limit));
  const { aside: last } = from;
  const documents = asideActs(state, ctx, id)
    .filter((one) => last === null || (compare(keyOf(one), last) < 0 && !same(keyOf(one), last)))
    .sort((a, b) => compare(keyOf(b), keyOf(a)));

  const items: C.QuestionAct[] = [];
  let [held, aside]: [Place["held"], Place["aside"]] = [from.held, from.aside];
  let [ownTaken, documentsTaken] = [0, 0];
  while (items.length < most) {
    const act = own.items[ownTaken];
    const other = documents[documentsTaken];
    if (act !== undefined && (other === undefined || Date.parse(act.at) >= Date.parse(other.at))) {
      items.push(ofQuestion(act));
      held = act.place;
      ownTaken += 1;
    } else if (other !== undefined) {
      items.push(ofDocument(other));
      aside = keyOf(other);
      documentsTaken += 1;
    } else break;
  }
  const more = ownTaken < own.items.length || own.next !== null || documentsTaken < documents.length;
  return accept({ items, next: more ? positionAt(state, list, { held, aside } as unknown as JsonValue) : null });
}

// ---- the newest act on the live basis ----

/** What each act is on. `state`: how the question stands, and to whom it is open. `basis`: the live basis, and
 *  `basis_or_version` the version that the line names instead, where it names one. `whole`: the question whatever the
 *  call may see of it, as a wait is and an expunging, whose line says to all that there was one and not of what.
 *  `none`: nothing that a member who marked the question is told of. */
const ACTS_ON: Readonly<
  Record<ActDone, "state" | "words" | "subjects" | "basis" | "basis_or_version" | "version" | "whole" | "none">
> = {
  asked: "none",
  surfaced: "none",
  taken_up: "state",
  reworded: "words",
  subjects_tied: "subjects",
  made_team_question: "state",
  leg_cited: "basis",
  leg_changed: "basis",
  leg_withdrawn: "basis",
  leg_restored: "basis",
  leg_narrowed: "basis_or_version",
  newer_copy_adopted: "basis_or_version",
  cited_copy_kept: "none",
  statement_applied: "basis",
  hunch_cleared: "basis",
  legs_grouped: "basis",
  version_written: "version",
  suggestion_taken_up: "version",
  suggestion_set_aside: "none",
  version_moved: "version",
  version_hidden: "none",
  concluded: "state",
  reopened: "state",
  set_aside: "state",
  divided: "state",
  wait_set: "whole",
  wait_answered: "whole",
  document_set_aside: "none",
  document_restored: "none",
  expunged: "whole",
};
/** A statement applied to a claim names no leg, and a grouping names none either. */
const writesTheBasis = ({ did, on, version }: HeldActDone): boolean =>
  ACTS_ON[did].startsWith("basis") && version === null && (did !== "statement_applied" || on !== null);

/** Who wrote the live basis and when: the newest act on it that the history answers this call, or the question's
 *  opening. */
export function basisWritten(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
): { readonly by: C.HunchHeld["by"]; readonly at: HeldQuestion["at"] } {
  let opening: HeldActDone | undefined;
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof actsSeen> = actsSeen(state, ctx, question.id, after, INQUIRY_PAGE_MAX);
    const newest = page.items.find(writesTheBasis);
    if (newest !== undefined) return { by: authorOf(newest), at: newest.at };
    opening = page.items.at(-1) ?? opening;
    if (page.next === null) break;
    after = page.next;
  }
  return { by: opening === undefined ? { by: "machine" } : authorOf(opening), at: question.at };
}
const authorOf = ({ did, by }: HeldActDone): C.HunchHeld["by"] =>
  by === null || did === "surfaced" ? { by: "machine" } : { by: "member", member: by };

/** The acts by which a leg may leave its set of reasons, which says anew how the legs belong together. */
const MAY_REGROUP: ReadonlySet<ActDone> = new Set(["leg_changed", "leg_withdrawn", "hunch_cleared"]);
/** Who last said how the legs belong together, as far as the call may be told: the newest grouping among the acts it may
 *  see, or `null`. What is held of it applies no sight, and may be of a leg withheld. A leg taken out of its set is told
 *  by the line that has the person and the second of what is held, since no line says that it did so. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export function structureSeen(state: State, ctx: CallContext, question: HeldQuestion): C.QuestionShown["structure"] {
  const { structure } = question;
  if (structure === null) return null;
  const second = (at: string) => Math.floor(Date.parse(at) / 1000);
  const isHeld = ({ did, by, at }: HeldActDone) =>
    MAY_REGROUP.has(did) && by === structure.by && second(at) === second(structure.at);
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof actsSeen> = actsSeen(state, ctx, question.id, after, INQUIRY_PAGE_MAX);
    const newest = page.items.find((one) => one.did === "legs_grouped" || isHeld(one));
    if (newest !== undefined) return newest.by === null ? null : { by: newest.by, at: newest.at };
    if (page.next === null) return null;
    after = page.next;
  }
}

// ---- what changed in a question that a member marked ----

type Change = ReturnType<ReturnType<typeof C.questionMarkable>["changes"]>[number];
const PARTS_CHANGED: readonly Change["what"][] = ["parts_changed"];

/** What an act that the call may see is told as; nothing where it is on a version, or on subjects, that the call may not
 *  see or that may be gone. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
function toldAs(state: State, ctx: CallContext, question: HeldQuestion, act: HeldActDone): readonly Change["what"][] {
  const { did, by, at, version, removed } = act;
  switch (ACTS_ON[did]) {
    case "none":
      return [];
    case "state":
      return did === "taken_up" && isReworded(question) ? ["words_changed", "state_moved"] : ["state_moved"];
    case "words":
      return ["words_changed"];
    case "subjects":
      return question.about.some((one) => one.seen && one.by === by && one.at === at) ? PARTS_CHANGED : [];
    case "basis":
    case "whole":
      return PARTS_CHANGED;
    // These give no reason, so all that can have been removed of one is the name of the version it was on.
    case "basis_or_version":
      if (version === null) return removed ? [] : PARTS_CHANGED;
      return isVersionSeen(state, ctx, question, version) ? PARTS_CHANGED : [];
    case "version":
      return isVersionSeen(state, ctx, question, version) ? PARTS_CHANGED : [];
  }
}
/** Whether a question that the machine raised was taken up in other words, which stays known once those words go. */
function isReworded({ origin }: HeldQuestion): boolean {
  const raised = origin.from === "machine" ? origin : origin.from === "package" ? origin.raised : null;
  return raised?.takenUp?.reworded === true;
}
/** Whether a version is still held, and the call sees everything that its legs name. */
function isVersionSeen(state: State, ctx: CallContext, { versions }: HeldQuestion, name: string | null): boolean {
  const version = versions.find((one) => one.name === name);
  return version !== undefined && legsSeen(state, ctx, version.legs).every((seen) => seen);
}

/** How many acts are read at once: a marked question is asked again and again, and little is new in it each time. */
const ACTS_AT_ONCE = 20;
// canon:yjtmcf — Watch mark
export const questionMarkable: typeof C.questionMarkable = (reading) => {
  const state = State.of(reading);
  const { held } = state.given;
  return {
    titled: (ctx, id) => {
      const known = heldQuestion(held, ctx, id);
      return known.ok ? accept(known.value.words) : refuse("item_unknown");
    },
    changes: (ctx, id, since) => {
      const known = heldQuestion(held, ctx, id);
      if (!known.ok) return [];
      const question = known.value;
      const changes: Change[] = [];
      for (let after: number | null = null; ; ) {
        const acts: readonly HeldActDone[] = actsHeld(held, question.id, after, ACTS_AT_ONCE);
        const old = acts.findIndex(({ at }) => compareInstants(at, since) <= 0);
        for (const act of seenAmong(state, ctx, question.id, old < 0 ? acts : acts.slice(0, old)))
          changes.push(...toldAs(state, ctx, question, act).map((what) => ({ at: act.at, what })));
        if (old >= 0 || acts.length < ACTS_AT_ONCE) return changes.reverse();
        after = acts.at(-1)?.place ?? null;
      }
    },
  };
};

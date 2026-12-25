// What was done to a question: its own history, as the keeper has it, and what became of the documents captured for it,
// which `intake/review` keeps, read as one list.
import type { AsData } from "@civicsmith/intake-file-safety";
import type { AsideAct } from "@civicsmith/intake-review";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type ActDone,
  actsHeld,
  type HeldActDone,
  type HeldQuestion,
  heldQuestion,
  limitSeen,
  type QuestionId,
  type QuestionUnknown,
  type SuggestionActed,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { INQUIRY_PAGE_MAX } from "./declare.ts";
import { readsThinking } from "./drawings.ts";
import { asideActs, pageThrough } from "./listed.ts";
import { pageOf, placeAfter, positionAt, type State } from "./state.ts";
import { accept } from "./values.ts";

/** Whether the call sees an account that was suggested: while it is held whoever holds it says, and then the project that
 *  alone saw it, with to whom it was limited as it went. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
function suggestionSeen(state: State, ctx: CallContext, question: QuestionId, one: SuggestionActed): boolean {
  if (one.over !== null && !readsThinking(ctx, one.over)) return false;
  return one.stands
    ? (state.suggested?.(ctx, question, one.proposal) ?? null) !== null
    : one.limited.every((limit) => limitSeen(ctx, limit));
}

/** The next acts after a place, newest first, that the call may see, with the place to go on from. An act on a leg goes
 *  by what the leg names, one on a suggestion by whether the call sees that. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function actsSeen(state: State, ctx: CallContext, question: QuestionId, after: number | null, most: number) {
  const acts = actsHeld(state.given.held, question, after, most);
  const named = acts.flatMap(({ on }) => (on === null ? [] : [{ target: on.target, stood: on.stood }]));
  const seen = targetsSeen(state.given.held, ctx, named)[Symbol.iterator]();
  const items = acts.filter(
    ({ on, suggestion }) =>
      (on === null || seen.next().value === "seen") &&
      (suggestion === null || suggestionSeen(state, ctx, question, suggestion)),
  );
  return { items, next: acts.length < most ? null : (acts.at(-1)?.place ?? null) };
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

/** The acts that write the live basis, where they name no version. */
const ON_THE_BASIS: ReadonlySet<ActDone> = new Set<ActDone>([
  "leg_cited",
  "leg_changed",
  "leg_withdrawn",
  "leg_restored",
  "leg_narrowed",
  "newer_copy_adopted",
  "statement_applied",
  "hunch_cleared",
  "legs_grouped",
]);
/** A statement applied to a claim names no leg, and a grouping names none either. */
const writesTheBasis = ({ did, on, version }: HeldActDone): boolean =>
  ON_THE_BASIS.has(did) && version === null && (did !== "statement_applied" || on !== null);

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

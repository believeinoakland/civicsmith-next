// A removal gives no outcome. When a document that counted for a question goes, or one that nobody had read, the question is
// worked out from what is left, before anything laid since. Where it reads as it was noted, nothing changed; else it is
// held, and not known.
import type { AbsenceFrom, RuleQuestion } from "@civicsmith/found-rule-questions";
import { digestsOf, documentFacts } from "@civicsmith/intake-capture";
import { searchedIn } from "./found.ts";
import { wentAt } from "./gone.ts";
import type { ListHeld } from "./list.ts";
import type { NotedRow } from "./noted-row.ts";
import { isTerm, laidStill, type RemovedRow, type Rows } from "./standing.ts";
import { idOf, type State } from "./state.ts";

/** The place of a kind of document in the order in which a question counts them: a record's own writings as the kind
 *  held for each day, and as the first where the question doesn't name that one; and one not known, the first. */
export function placeOf(question: RuleQuestion | undefined, as: string | null): number {
  if (question === undefined || as === null) return 0;
  const at = (document: string) => question.settledBy.findIndex((one) => one.document === document);
  const absence: AbsenceFrom | null = "absence" in question.takes ? question.takes.absence : null;
  const ofRecord = [absence?.listed?.document, absence?.each.document, absence?.keeper?.by.document];
  const own = at(as);
  return Math.max(own < 0 && absence !== null && ofRecord.includes(as) ? at(absence.each.document) : own, 0);
}

type Given = {
  readonly key: string;
  /** How it reads from what is left. */
  readonly digest: string;
  /** The documents it has now, whether or not they count. */
  readonly all: readonly string[];
  readonly noted: NotedRow | null;
  readonly rows: Rows;
  readonly counts: (document: string) => boolean;
  readonly list: ListHeld;
};
export type Lost = { readonly document: string; readonly place: number; readonly isNew: boolean };
/** Whether what went holds the question. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function holds(state: State, given: Given, lost: readonly Lost[]): boolean {
  if (lost.length === 0) return false;
  const { key, digest, noted } = given;
  const before = noted?.each[key];
  const isCompared = before !== undefined && !lost.some(({ document }) => before.u.includes(document));
  if (isCompared && before.d === digest) return false;
  const known = given.rows.removed.filter((one) => one.key === key && one.holds && !given.counts(one.document));
  return lost.some(({ isNew }) => isNew) || !isEnded(state, given, known);
}
/** What went of a question, or of the act's days or the rule, and wasn't found before to have changed nothing. */
export function lostOf({ key, all, noted, rows, counts, list }: Given): readonly Lost[] {
  const ofKey = rows.removed.filter((one) => one.key === key);
  const settled = new Set(ofKey.filter(({ holds }) => !holds).map(({ document }) => document));
  const known = new Map(ofKey.filter(({ holds }) => holds).map((one) => [one.document, one]));
  const { c = [], u = [] } = noted?.each[key] ?? {};
  const question = list.list.questions.find((one) => one.question === key);
  const asOf = (document: string): string | null =>
    laidStill(rows, key)
      .flatMap(({ slots }) => slots)
      .find((slot) => slot.document === document)?.as ?? null;
  return [...new Set([...known.keys(), ...all, ...c, ...u])]
    .filter((document) => !settled.has(document) && !counts(document))
    .sort()
    .map((document) => ({
      document,
      place: known.get(document)?.place ?? placeOf(question, asOf(document)),
      isNew: !known.has(document),
    }));
}

// ---- what ends a hold ----

/** The text of a document as two scans of one paper would both give it: without spacing and marks, and with the letters
 *  and digits that a machine takes for one another as one. `null` where not every page was read. */
function textOf(state: State, document: string): string | null {
  const { units, through } = searchedIn(state, document);
  if (through === "part" || units.length === 0) return null;
  const words = units.map(({ text }) => text).join("");
  return words
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .replace(/o/g, "0")
    .replace(/[il|]/g, "1")
    .replace(/s/g, "5")
    .replace(/b/g, "8");
}
/** Whether a document laid since ends a hold: one that entered the record after the removal, and is of a kind that counts
 *  more than what went, or of one that counts no less, and has another text than every document that the record holds.
 *  So neither a new copy nor a new scan of what was left does. Of one that isn't read whole that can't be told. */
export function isEnded(
  state: State,
  { key, all, counts, rows, list }: Pick<Given, "key" | "all" | "counts" | "rows" | "list">,
  held: readonly Pick<RemovedRow, "document" | "at" | "place">[],
): boolean {
  // An act or a firing may note a removal long after it was: a document that came between is one that came after it.
  const last = held
    .map(({ document, at }) => [at, wentAt(state, document) ?? at].sort()[0] ?? at)
    .sort()
    .at(-1);
  if (last === undefined) return true;
  const most = Math.min(...held.map(({ place }) => place));
  const question = list.list.questions.find((one) => one.question === key);
  const slots = laidStill(rows, key).flatMap((one) => one.slots);
  // Of a question a document ends it once it is laid, and not while it waits unread.
  const now = [
    ...new Set(question === undefined ? all : slots.filter((one) => !isTerm(one)).map((one) => one.document)),
  ].filter(counts);
  const facts = documentFacts(state.given.capturing, now.map(idOf));
  const since = now.filter((_, n) => {
    const entered = facts[n]?.entered;
    return entered !== undefined && entered > last;
  });
  const placeNow = (document: string): number =>
    question === undefined ? 0 : placeOf(question, slots.find((slot) => slot.document === document)?.as ?? null);
  const isWhole = (document: string) => searchedIn(state, document).through !== "part";
  if (since.some((document) => question !== undefined && placeNow(document) < most && isWhole(document))) return true;
  const able = since.filter((document) => placeNow(document) <= most);
  const texts = able.map((document) => textOf(state, document)).filter((text) => text !== null);
  if (texts.length === 0) return false;
  const others = [...digestsOf(state.given.capturing, null).keys()].filter((document) => !able.includes(document));
  const known = new Set(others.map((document) => textOf(state, document)));
  return texts.some((text) => !known.has(text));
}

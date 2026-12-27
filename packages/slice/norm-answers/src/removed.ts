// A removal gives no outcome. When a document that counted for a question goes, or one that nobody had read, the question is
// worked out from what is left, before anything laid since. Where it reads as it was noted, nothing changed; else it is
// held, and not known.
import type { AbsenceFrom, RuleQuestion } from "@civicsmith/found-rule-questions";
import { digestsOf, documentFacts } from "@civicsmith/intake-capture";
import { searchedIn } from "./found.ts";
import { wentAt } from "./gone.ts";
import type { ListHeld } from "./list.ts";
import type { NotedRow } from "./noted-row.ts";
import { documentsLaid, isTerm, type LaidRow, laidStill, type RemovedRow, type Rows } from "./standing.ts";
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
  /** Those by which it reads as it does (`Part`). */
  readonly tells: readonly string[] | null;
  readonly says: readonly string[];
  readonly noted: NotedRow | null;
  readonly rows: Rows;
  readonly counts: (document: string) => boolean;
  /** Whether one is kept from the project (`isElsewhere`). */
  readonly isElsewhere: (document: string) => boolean;
  readonly list: ListHeld;
};
/** One that went: whether it is `new`, or was noted; and the documents laid since that ended what it held and still
 *  stand, none while it holds. */
export type Lost = {
  readonly document: string;
  readonly place: number;
  readonly isNew: boolean;
  readonly endedBy: readonly string[];
};
/** What a removal comes to: whether it holds the question; whether it holds it still, but while it reads as it was noted
 *  before (`rests`); by which documents laid since it doesn't any more, for as long as one of them stands, `null` where
 *  none did; and whether one holds again that had been ended, by which what was noted since is compared with no more. */
export type Hold = {
  readonly held: boolean;
  readonly rests: boolean;
  readonly endedBy: readonly string[] | null;
  readonly isAgain: boolean;
};
export const isOpen = ({ endedBy }: Lost): boolean => endedBy.length === 0;
const NONE: Hold = Object.freeze({ held: false, rests: false, endedBy: null, isAgain: false });
/** Whether what went holds the question. A paper that ends a hold ends it while it stands: were it enough that one was
 *  laid once, a paper that says nothing could be laid and left out again, and what was left would give the outcome. So
 *  where a question reads as noted by a paper that by itself ends no hold, as one held all along, the hold rests alone,
 *  and holds again once the question reads otherwise. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function holdOf(state: State, given: Given, lost: readonly Lost[]): Hold {
  const open = lost.filter(isOpen);
  if (open.length === 0) return NONE;
  const { key, digest, tells, noted, rows } = given;
  const names = new Set(open.map(({ document }) => document));
  const known = rows.removed.filter((one) => one.key === key && one.holds && names.has(one.document));
  const isAgain = known.some(({ endedBy }) => endedBy !== null);
  const before = noted?.each[key];
  const isCompared = !isAgain && before !== undefined && !open.some(({ document }) => before.u.includes(document));
  if (isCompared && before.d === digest) {
    if (known.length === 0) return NONE;
    // How the rule stood reads as noted by what came since, though it came while the hold lasted and was noted then.
    const isSince = (one: string) => !before.c.includes(one) || before.h?.includes(one) === true;
    const by = tells === null ? standingIn(given).filter(isSince) : endersOf(state, given, known);
    return by.length === 0 ? { ...NONE, rests: true } : { ...NONE, endedBy: by };
  }
  if (open.some(({ isNew }) => isNew)) return { ...NONE, held: true, isAgain };
  const endedBy = endersOf(state, given, known);
  return endedBy.length > 0 ? { ...NONE, endedBy } : { ...NONE, held: true, isAgain };
}
/** What went of a question, or of the act's days or the rule, and wasn't found before to have changed nothing. */
export function lostOf(given: Given): readonly Lost[] {
  const { key, digest, all, noted, rows, counts, list } = given;
  const ofKey = rows.removed.filter((one) => one.key === key);
  const known = new Map(ofKey.filter(({ holds }) => holds).map((one) => [one.document, one]));
  // Of two events that were merged since, one may be held by what changed nothing for the other.
  const settled = new Set(ofKey.map(({ document }) => document).filter((one) => !known.has(one)));
  const { c = [], u = [] } = noted?.each[key] ?? {};
  const question = list.list.questions.find((one) => one.question === key);
  // Of one laid as several kinds that which counts most is asked after.
  const placeIn = (document: string): number => Math.min(...placesOf(rows, question, key, document));
  const stands = new Set(standingIn(given));
  // One of several that is gone may have been that by which it read so.
  const endersOn = (by: readonly string[]): readonly string[] => {
    const still = by.filter((one) => stands.has(one));
    return still.length < by.length && noted?.each[key]?.d !== digest ? [] : still;
  };
  return [...new Set([...known.keys(), ...all, ...c, ...u])]
    .filter((document) => !settled.has(document) && !counts(document))
    .sort()
    .map((document) => ({
      document,
      place: known.get(document)?.place ?? placeIn(document),
      isNew: !known.has(document),
      endedBy: endersOn(known.get(document)?.endedBy ?? []),
    }));
}
/** The place of each kind that a document was laid as before a question, and stands; the first where it is none. */
function placesOf(rows: Rows, question: RuleQuestion | undefined, key: string, document: string): readonly number[] {
  const its = laidStill(rows, key).flatMap(({ slots }) =>
    slots.filter((slot) => slot.document === document && !isTerm(slot)),
  );
  return its.length === 0 ? [0] : its.map(({ as }) => placeOf(question, as));
}
/** The documents that stand for a thing now and count: of a question those laid, and not one that waits unread. */
function standingIn({ key, all, counts, rows, list }: Pick<Given, "key" | "all" | "counts" | "rows" | "list">) {
  const isQuestion = list.list.questions.some((one) => one.question === key);
  return (isQuestion ? documentsLaid(laidStill(rows, key)) : [...new Set(all)]).filter(counts);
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
/** Whether a document stands in the place of each that went. A passage or the keeper's writing says itself what is asked. A
 *  paper of a look says it only with all the others, so it takes the place of one alone that a look held for the same
 *  day, or that listed days as it does, and of which no passage was laid by itself. */
function takesPlace(
  { key, rows, says }: Pick<Given, "key" | "rows" | "says">,
  document: string,
  went: readonly string[],
): boolean {
  if (says.includes(document)) return true;
  const all = laidStill(rows, key);
  const still = all.filter(({ slots }) => documentsLaid([{ slots }]).includes(document));
  const apart = new Set(documentsLaid(all.filter(({ lays }) => lays !== "look")));
  const inLooks = rows.laid.filter((row) => row.question === key && row.lays === "look");
  const daysFor = (of: readonly LaidRow[], one: string) =>
    of.flatMap(({ slots }) =>
      slots
        .filter((slot) => slot.document === one && !isTerm(slot))
        .map(({ slot, day }) => `${slot.split(":")[0]} ${day}`),
    );
  const its = daysFor(still, document);
  return went.every((one) => !apart.has(one) && daysFor(inLooks, one).some((place) => its.includes(place)));
}
/** The documents laid since that end a hold, none while it lasts: each by which the question reads as it does, that
 *  entered the record after the removal, is of a kind that counts
 *  no less than what went, and has another text than every other held. One of other projects alone that was never here is passed over,
 *  so that a paper of a project that is hidden from whoever reads this doesn't tell of itself by a hold that lasts; but one
 *  that was here and counts no more, as while it is out of use, is not, or a copy of it would end what the going of
 *  another holds.
 *  So neither a new copy nor a new scan of what was left does, nor one that says nothing or tells of something else. Of
 *  one that isn't read whole that can't be told. How the rule stood is held until it reads as it did, since of many
 *  facts that bear on it a new one says nothing of the one that went. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function endersOf(
  state: State,
  given: Pick<Given, "key" | "all" | "tells" | "says" | "counts" | "isElsewhere" | "rows" | "list">,
  held: readonly Pick<RemovedRow, "document" | "at" | "place">[],
): readonly string[] {
  const { key, tells, rows, list, isElsewhere } = given;
  // An act or a firing may note a removal long after it was: a document that came between is one that came after it.
  const last = held
    .map(({ document, at }) => [at, wentAt(state, document) ?? at].sort()[0] ?? at)
    .sort()
    .at(-1);
  if (last === undefined) return [];
  const most = Math.min(...held.map(({ place }) => place));
  const question = list.list.questions.find((one) => one.question === key);
  const isAsked = question !== undefined;
  const went = held.map(({ document }) => document);
  const now = standingIn(given).filter(
    (one) => tells?.includes(one) === true && (!isAsked || takesPlace(given, one, went)),
  );
  const facts = documentFacts(state.given.capturing, now.map(idOf));
  const since = now.filter((_, n) => {
    const entered = facts[n]?.entered;
    return entered !== undefined && entered > last;
  });
  const able = since.filter((document) => Math.max(...placesOf(rows, question, key, document)) <= most);
  const texts = able
    .map((document) => ({ document, text: textOf(state, document) }))
    .filter(({ text }) => text !== null);
  if (texts.length === 0) return [];
  const here = new Set([
    ...rows.laid.flatMap(({ slots }) => slots.map(({ document }) => document)),
    ...rows.leftOut.flatMap(({ document }) => document ?? []),
    ...rows.removed.map(({ document }) => document),
  ]);
  const others = [...digestsOf(state.given.capturing, null).keys()].filter(
    (document) => !able.includes(document) && (here.has(document) || !isElsewhere(document)),
  );
  const known = new Set(others.map((document) => textOf(state, document)));
  return texts.filter(({ text }) => !known.has(text)).map(({ document }) => document);
}

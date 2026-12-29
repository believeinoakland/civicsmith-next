// The parts of a draft as they are held: read whole, written one at a time with a new stamp for every change of what
// they hold, and compared by their words.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MachineDraft } from "@civicsmith/slice-case-document";
import type {
  Began,
  DraftableByMachine,
  DraftCite,
  DraftFact,
  DraftPart,
  DraftParts,
  DraftSentence,
  DraftWords,
  PartShown,
  PartStamp,
  Unseen,
} from "../contract.ts";
import { putText, runIn, type Shelf } from "./state.ts";
import { PART, PART_WORDS } from "./tables.ts";
import { json, keyOf, textOrNull } from "./values.ts";

/** The parts that are sentences and nothing else: the account and the statements, but for what was left out. */
export const SENTENCE_PARTS = Object.freeze([
  "account",
  "says",
  "why_this_subject",
  "scope",
  "acknowledgment",
  "what_changed",
] as const);
export type SentencePart = (typeof SENTENCE_PARTS)[number];
/** Every part, in the order a copy shows them. */
export const PARTS: readonly DraftPart[] = Object.freeze([
  "left_out",
  "title",
  "addressed",
  "area",
  "findings",
  "rules",
  ...SENTENCE_PARTS,
  "disclosures",
  "people",
  "person_facts",
  "related_work",
  "comments",
  "offices",
]);

/** The parts in which a machine's draft may stand. */
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
// canon:t8gkv3 — The completeness statement is an explicit authored act at publication, never prefilled
const DRAFTABLE: Readonly<Record<DraftableByMachine, true>> = {
  title: true,
  addressed: true,
  area: true,
  account: true,
  says: true,
  scope: true,
  what_changed: true,
};
export const isDraftable = (part: DraftPart): part is DraftableByMachine => Object.hasOwn(DRAFTABLE, part);

export const isUnseen = (value: unknown): value is Unseen =>
  typeof value === "object" && value !== null && Object.hasOwn(value, "unseen");
/** A cite as a row holds it, which hides nothing. */
export const cited = (cite: DraftCite | Unseen): DraftCite => {
  if (isUnseen(cite)) throw new TypeError("case-drafts: a part is held with a cite unseen");
  return cite;
};

/** The calculations that go by a fact, as the cites that name them. */
export const goingBy = ({ calculations }: DraftFact): readonly (DraftCite | Unseen)[] =>
  calculations.map((one) => (isUnseen(one) ? one : { to: "calculation", calculation: one as Id<string> }));

const ownerOf = (draft: string, part: DraftPart): string => `${draft} ${part}`;
/** The key by which the words of one part are expunged. */
export const wordsKeyed = (shelf: Shelf, draft: string, part: DraftPart) => ({
  project: shelf.project,
  owner: ownerOf(draft, part),
});

/** Every part of a draft as it is held, nothing in it unseen. */
export function partsOf(shelf: Shelf, draft: string): DraftParts {
  const words = new Map<string, string>();
  for (const row of shelf.rows(
    sql`SELECT w.owner, w.words FROM ${PART} AS p JOIN ${PART_WORDS} AS w ON w.project = p.project AND w.owner = p.draft || ' ' || p.part WHERE p.project = ${shelf.project} AND p.draft = ${draft} ORDER BY w.owner, w.piece`,
  ))
    words.set(String(row.owner), (words.get(String(row.owner)) ?? "") + String(row.words));
  const parts = shelf.rows(sql`SELECT * FROM ${PART} WHERE project = ${shelf.project} AND draft = ${draft}`);
  const held = parts.map((row): [string, PartShown<DraftPart>] => {
    const text = words.get(ownerOf(draft, row.part as DraftPart)) ?? null;
    return [
      String(row.part),
      {
        words: text === null ? null : json(text),
        removed: row.removed === null ? null : json(row.removed),
        stamp: String(row.stamp) as PartStamp,
        by: textOrNull<Actor>(row.written_by),
        at: textOrNull<Instant>(row.written_at),
        began: row.began === null ? null : json(row.began),
      },
    ];
  });
  const whole = Object.fromEntries(held) as { -readonly [Part in keyof DraftParts]: DraftParts[Part] };
  // A draft from before this part and this reason were asked has neither.
  whole.person_facts ??= { ...NOBODYS, stamp: `${draft} person_facts` as PartStamp };
  if (whole.people.words !== null)
    whole.people = {
      ...whole.people,
      words: whole.people.words.map((one) => ({ ...one, beside: one.beside ?? null })),
    };
  return whole;
}
const NOBODYS = { words: null, removed: null, by: null, at: null, began: null } as const;

/** Writes one part whole. */
export function putPart<Part extends DraftPart>(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  part: Part,
  held: PartShown<Part>,
): void {
  const [began, removed] = [held.began, held.removed].map((one) => (one === null ? null : keyOf(one)));
  runIn(
    tx,
    sql`INSERT INTO ${PART} (project, draft, part, stamp, written_by, written_at, began, removed) VALUES (${shelf.project}, ${draft}, ${part}, ${held.stamp}, ${held.by}, ${held.at}, ${began ?? null}, ${removed ?? null}) ON CONFLICT (project, draft, part) DO UPDATE SET stamp = excluded.stamp, written_by = excluded.written_by, written_at = excluded.written_at, began = excluded.began, removed = excluded.removed`,
  );
  putText(tx, shelf, PART_WORDS, ownerOf(draft, part), held.words === null ? null : keyOf(held.words));
}

/** A new stamp, which no part ever had. */
export const newStamp = (shelf: Shelf): PartStamp => shelf.state.draw(16) as PartStamp;

/** What tells whether two versions of a part have the same words: the sentences, names and reasons somebody wrote and
 *  the things they chose, and neither the keys this package gives nor what a sentence cites or how it is stated. */
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
export function wordsIn(part: DraftPart, words: DraftWords[DraftPart]): string | null {
  if (words === null) return null;
  if (part === "left_out") return leftOutWords(words as NonNullable<DraftWords["left_out"]>);
  if ((SENTENCE_PARTS as readonly string[]).includes(part))
    return keyOf((words as readonly DraftSentence[]).map(({ text }) => text));
  if (part === "findings")
    return keyOf((words as NonNullable<DraftWords["findings"]>).map(({ question, role }) => ({ question, role })));
  if (part === "rules") return keyOf((words as NonNullable<DraftWords["rules"]>).map(({ rule }) => rule));
  if (part === "disclosures")
    return keyOf((words as NonNullable<DraftWords["disclosures"]>).map(({ of, says }) => ({ of, says })));
  if (part === "people")
    return keyOf(
      (words as NonNullable<DraftWords["people"]>).map(({ name, basis, beside }) => ({ name, basis, beside })),
    );
  if (part === "person_facts")
    return keyOf((words as NonNullable<DraftWords["person_facts"]>).map(({ fact, why }) => ({ fact, why })));
  return keyOf(words);
}
/** The words of a statement of what was left out: its sentences, and each thing left out with why. */
export const leftOutWords = ({ sentences, exclusions }: NonNullable<DraftWords["left_out"]>): string =>
  keyOf([sentences.map(({ text }) => text), exclusions.map(({ what, why }) => [what, why])]);

/** A part as it stands once other words, or another mark, are put in it: the same part where nothing changes; else with
 *  a new stamp, its writer new where its words are, or where a proposal was taken up into it (`isTaken`), whatever its
 *  words. `began` is the mark of a draft placed in it, `null` where none was, which keeps the one it has, and `clear`
 *  where the words that take its place are no machine's; words that stay as they were keep the mark they had. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:343836 — A write over a stale base is never silently applied
// canon:xx89t3 — Every authored act is attributed
export function rewritten<Part extends DraftPart>(
  shelf: Shelf,
  by: Actor,
  part: Part,
  was: PartShown<Part>,
  words: DraftWords[Part],
  began: Began | "clear" | null,
  isTaken: boolean,
): { readonly now: PartShown<Part>; readonly isChanged: boolean; readonly isReworded: boolean } {
  const isReworded = wordsIn(part, was.words) !== wordsIn(part, words);
  const kept = was.began === null ? null : { ...was.began, edited: was.began.edited || isReworded };
  const cleared = isReworded ? null : kept;
  const mark = words === null ? null : began === "clear" ? cleared : (began ?? kept);
  const isAnothers = isReworded || (isTaken && was.by !== by);
  const isChanged = isAnothers || keyOf(was.words) !== keyOf(words) || keyOf(was.began) !== keyOf(mark);
  if (!isChanged) return { now: was, isChanged, isReworded };
  const isNobodys = words === null;
  return {
    now: {
      words,
      removed: null,
      stamp: newStamp(shelf),
      by: isNobodys ? null : isAnothers ? by : was.by,
      at: isNobodys ? null : isAnothers ? shelf.state.instant() : was.at,
      began: mark,
    },
    isChanged,
    isReworded,
  };
}

/** Which parts of a draft began as a machine's, in the case document's own form. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const machineDrafts = (parts: DraftParts): readonly MachineDraft[] =>
  PARTS.filter(isDraftable).flatMap((part): MachineDraft[] => {
    const { began } = parts[part];
    return began === null ? [] : [{ part, then: began.edited ? "revised" : "adopted" }];
  });

/** What the words of one part cite, as they are held. */
export function citedIn(part: DraftPart, words: DraftWords[DraftPart]): readonly DraftCite[] {
  if (words === null) return [];
  if (part === "person_facts") return (words as NonNullable<DraftWords["person_facts"]>).flatMap(goingBy).map(cited);
  const citing: readonly { readonly cites: readonly (DraftCite | Unseen)[] }[] =
    part === "left_out"
      ? (words as NonNullable<DraftWords["left_out"]>).sentences
      : part === "people" || (SENTENCE_PARTS as readonly string[]).includes(part)
        ? (words as NonNullable<DraftWords["people"]> | readonly DraftSentence[])
        : [];
  return citing.flatMap((one) => one.cites.map(cited));
}

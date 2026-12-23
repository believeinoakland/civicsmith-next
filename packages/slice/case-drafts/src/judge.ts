// The words a member gives for a part, judged and brought to the form they are held in: texts within their bounds, cites
// that name something the member may see, hidden ones given back by their place, and entries by their keys.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type StatementRef, statementInForce } from "@civicsmith/slice-bias";
import type { NamedPerson, RelatedWork } from "@civicsmith/slice-case-document";
import type * as C from "../contract.ts";
import { DRAFT_LIMITS } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { cited, type SentencePart } from "./parts.ts";
import { disclosed, type Eyes } from "./sight.ts";
import type { DraftsState, Shelf } from "./state.ts";
import { COMMENT } from "./tables.ts";
import { keyOf, lineOf, wordsOf } from "./values.ts";

type Judged<T, Codes extends string> = Outcome<T, Codes>;
type CiteAsked = C.DraftCiteAsked | C.CiteKept;
type Cites = readonly C.DraftCite[];
type CiteRefused = C.TooMany | C.CiteUnknown | C.KeepUnknown;
export type PartRefused =
  | C.TextMalformed
  | C.TooMany
  | C.QuestionUnknown
  | C.CiteUnknown
  | C.KeepUnknown
  | C.EntryUnknown
  | C.CommentUnknown
  | C.FramingUndeclared;

/** What a part is judged against: the draft's parts as they stand, which edition it would be, the keys of what it
 *  leaves out once the write is done, and the member's sight. */
export type Against = {
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly eyes: Eyes;
  readonly draft: string;
  readonly stands: C.DraftStands;
  readonly parts: C.DraftParts;
  readonly exclusions: ReadonlySet<string>;
};

const hasTwice = (keys: readonly string[]): boolean => new Set(keys).size < keys.length;

/** A text that names a person, or whom a case is addressed to, on one line, with no telephone number and no street address in it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
export function nameOf(state: DraftsState, value: string): string | null {
  const name = lineOf(value, DRAFT_LIMITS.line);
  if (name === null) return null;
  return contactFinder(state.given.jurisdiction().view).in(name).length === 0 ? name : null;
}

/** Whether every cite names something held that the member may see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function areKnown(against: Against, cites: Cites): boolean {
  const { eyes, exclusions, stands } = against;
  const isHeld = (cite: C.DraftCite): boolean => {
    if (cite.to === "exclusion") return exclusions.has(cite.key);
    if (cite.to === "previous_edition") return stands.as !== "new_case" && stands.edition > 1;
    return true;
  };
  return cites.every(isHeld) && !eyes.sees(cites).includes(false);
}

/** The cites of each sentence or person as they are held. One given back by its place is taken from there, and only
 *  where the member was answered that it is unseen. The same thing twice is judged of what was given and never of what a
 *  place holds, since that would tell a member whether a guess at a hidden cite is right. */
// canon:343836 — A write over a stale base is never silently applied
// canon:yw3b6b — A hidden project answers as an id that names nothing
function citesOf(
  against: Against,
  asked: readonly (readonly CiteAsked[])[],
  before: readonly (readonly (C.DraftCite | C.Unseen)[])[],
): Judged<readonly Cites[], CiteRefused> {
  const fresh: C.DraftCite[] = [];
  const kept: C.DraftCite[] = [];
  const out: Cites[] = [];
  for (const cites of asked) {
    if (cites.length > DRAFT_LIMITS.cites || hasTwice(cites.map(keyOf))) return refuse("too_many");
    const mine: C.DraftCite[] = [];
    for (const cite of cites) {
      if ("keep" in cite) {
        const held = before[cite.keep.in]?.[cite.keep.cite];
        if (held === undefined) return refuse("keep_unknown");
        mine.push(cited(held));
        kept.push(cited(held));
      } else {
        mine.push(cite as C.DraftCite);
        fresh.push(cite as C.DraftCite);
      }
    }
    out.push(mine);
  }
  if (against.eyes.sees(kept).includes(true)) return refuse("keep_unknown");
  return areKnown(against, fresh) ? accept(out) : refuse("cite_unknown");
}

/** Sentences as they are held. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
function sentencesOf(
  against: Against,
  asked: readonly C.DraftSentenceAsked[],
  before: readonly C.DraftSentence[],
): Judged<readonly C.DraftSentence[], C.TextMalformed | C.FramingUndeclared | CiteRefused> {
  if (asked.length > DRAFT_LIMITS.sentences) return refuse("too_many");
  const texts = asked.map(({ text }) => wordsOf(text, DRAFT_LIMITS.sentence));
  if (texts.includes(null)) return refuse("text_malformed");
  const cites = citesOf(
    against,
    asked.map((one) => one.cites),
    before.map((one) => one.cites),
  );
  if (!cites.ok) return cites;
  const { bias } = against.shelf.state.given;
  const inForce = new Map<string, boolean>();
  for (const { framedBy } of asked) {
    if (framedBy === null || inForce.has(keyOf(framedBy))) continue;
    const standing = statementInForce(bias, against.ctx, against.shelf.project, framedBy as StatementRef);
    inForce.set(keyOf(framedBy), standing.inForce === true);
  }
  if ([...inForce.values()].includes(false)) return refuse("framing_undeclared");
  return accept(
    asked.map((one, at) => ({
      text: texts[at] ?? "",
      cites: cites.value[at] ?? [],
      as: one.as,
      framedBy: one.framedBy as StatementRef | null,
    })),
  );
}

const newKey = (shelf: Shelf): C.EntryKey => `entry-${shelf.state.draw(8)}` as C.EntryKey;

/** The entries given, each with the key it had, or a new one; or that one given names none. */
function keyed<T extends { readonly key: string | null }>(
  shelf: Shelf,
  asked: readonly T[],
  before: readonly { readonly key: C.EntryKey }[],
): Judged<readonly (T & { readonly key: C.EntryKey })[], C.EntryUnknown | C.TooMany> {
  const held = new Set<string>(before.map(({ key }) => key));
  const given = asked.flatMap(({ key }) => (key === null ? [] : [key]));
  if (hasTwice(given)) return refuse("too_many");
  if (!given.every((key) => held.has(key))) return refuse("entry_unknown");
  return accept(asked.map((one) => ({ ...one, key: (one.key ?? newKey(shelf)) as C.EntryKey })));
}

/** What was left out as it is held, but for whether its sentences cite something held: an exclusion it names may be one
 *  of its own. */
// canon:e8rc8v — Completeness statement
export function exclusionsOf(
  shelf: Shelf,
  asked: NonNullable<C.DraftWordsAsked["left_out"]>["exclusions"],
  before: C.DraftParts["left_out"],
): Judged<C.LeftOut["exclusions"], C.TextMalformed | C.TooMany | C.EntryUnknown> {
  if (asked.length > DRAFT_LIMITS.entries) return refuse("too_many");
  const entries = keyed(shelf, asked, before.words?.exclusions ?? []);
  if (!entries.ok) return entries;
  const read = entries.value.map(({ key, what, why }) => ({
    key,
    what: lineOf(what, DRAFT_LIMITS.line),
    why: wordsOf(why, DRAFT_LIMITS.sentence),
  }));
  if (read.some(({ what, why }) => what === null || why === null)) return refuse("text_malformed");
  if (hasTwice(read.map(({ what }) => what ?? ""))) return refuse("too_many");
  return accept(read as C.LeftOut["exclusions"]);
}

function findingsOf(
  { shelf, eyes, parts }: Against,
  asked: NonNullable<C.DraftWordsAsked["findings"]>,
): Judged<readonly C.DraftFinding[], C.TooMany | C.EntryUnknown | C.QuestionUnknown> {
  if (asked.length > DRAFT_LIMITS.findings) return refuse("too_many");
  const before = parts.findings.words ?? [];
  const out: C.DraftFinding[] = [];
  for (const one of asked) {
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown");
      out.push({ ...held, role: one.role });
      continue;
    }
    const question = one.question as Id<string>;
    if (!eyes.question(question)) return refuse("question_unknown");
    const held = before.find((other) => other.question === question);
    out.push({ key: held?.key ?? newKey(shelf), question, role: one.role });
  }
  return hasTwice(out.map((one) => String(one.question))) ? refuse("too_many") : accept(out);
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:yw3b6b — A hidden project answers as an id that names nothing
function disclosuresOf(
  against: Against,
  asked: NonNullable<C.DraftWordsAsked["disclosures"]>,
): Judged<readonly C.DraftDisclosure[], C.TextMalformed | C.TooMany | C.EntryUnknown | C.CiteUnknown> {
  if (asked.length > DRAFT_LIMITS.entries) return refuse("too_many");
  const before = against.parts.disclosures.words ?? [];
  const out: C.DraftDisclosure[] = [];
  const named: C.DraftCite[] = [];
  for (const one of asked) {
    const says = wordsOf(one.says, DRAFT_LIMITS.sentence);
    if (says === null) return refuse("text_malformed");
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown");
      out.push({ ...held, says });
      continue;
    }
    const of = one.of as Exclude<C.DraftDisclosure["of"], C.Unseen>;
    named.push(disclosed(of));
    const held = before.find((other) => keyOf(other.of) === keyOf(of));
    out.push({ key: held?.key ?? newKey(against.shelf), of, says });
  }
  // Sight is judged first: a hidden one given back by its key beside a guess at it says nothing of the guess.
  if (!areKnown(against, named)) return refuse("cite_unknown");
  return hasTwice(out.map(({ of }) => keyOf(of))) ? refuse("too_many") : accept(out);
}

// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
function peopleOf(
  against: Against,
  asked: NonNullable<C.DraftWordsAsked["people"]>,
): Judged<readonly C.DraftPerson[], C.TextMalformed | C.EntryUnknown | CiteRefused> {
  if (asked.length > DRAFT_LIMITS.entries) return refuse("too_many");
  const before = against.parts.people.words ?? [];
  const entries = keyed(against.shelf, asked, before);
  if (!entries.ok) return entries;
  const names = asked.map(({ name }) => nameOf(against.shelf.state, name));
  if (names.includes(null)) return refuse("text_malformed");
  if (hasTwice(names.map((name, at) => keyOf([name, asked[at]?.basis])))) return refuse("too_many");
  const cites = citesOf(
    against,
    asked.map((one) => one.cites),
    before.map((one) => one.cites),
  );
  if (!cites.ok) return cites;
  return accept(
    entries.value.map(({ key, basis }, at) => ({
      key,
      name: names[at] ?? "",
      basis: basis as NamedPerson["basis"],
      cites: cites.value[at] ?? [],
    })),
  );
}

function relatedOf(asked: readonly RelatedWork[]): Judged<readonly RelatedWork[], C.TextMalformed | C.TooMany> {
  if (asked.length > DRAFT_LIMITS.entries) return refuse("too_many");
  const read = asked.map(({ team, title, address }) =>
    [team, title, address].map((one) => lineOf(one, DRAFT_LIMITS.line)),
  );
  if (read.some((lines) => lines.includes(null))) return refuse("text_malformed");
  const works = read.map(([team, title, address]) => ({ team, title, address }) as RelatedWork);
  return hasTwice(works.map(keyOf)) ? refuse("too_many") : accept(works);
}

/** The comments a case is to carry: each one of this draft's that still has its words. */
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
function commentsOf(
  { shelf, draft }: Against,
  asked: readonly string[],
): Judged<readonly C.CommentId[], C.TooMany | C.CommentUnknown> {
  if (asked.length > DRAFT_LIMITS.entries || hasTwice(asked)) return refuse("too_many");
  const held = new Set(
    shelf
      .rows(
        sql`SELECT comment FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft} AND removed IS NULL AND comment IN (SELECT value FROM json_each(${JSON.stringify(asked)}))`,
      )
      .map(({ comment }) => String(comment)),
  );
  return asked.every((one) => held.has(one)) ? accept(asked as readonly C.CommentId[]) : refuse("comment_unknown");
}

const lineFor = (value: string): Judged<string, C.TextMalformed> => {
  const line = lineOf(value, DRAFT_LIMITS.line);
  return line === null ? refuse("text_malformed") : accept(line);
};

/** One part's words as they are held, or why they can't be. What is left out is given its entries judged already. */
export function judgePart(
  against: Against,
  part: C.DraftPart,
  given: C.DraftWordsAsked[C.DraftPart],
  exclusions: C.LeftOut["exclusions"] | null,
): Judged<C.DraftWords[C.DraftPart], PartRefused> {
  if (given === null) return accept(null);
  const { parts } = against;
  switch (part) {
    case "title":
    case "area":
      return lineFor(given as string);
    case "addressed": {
      const { to, for: what } = given as NonNullable<C.DraftWordsAsked["addressed"]>;
      const [name, wanted] = [nameOf(against.shelf.state, to), lineFor(what)];
      if (name === null) return refuse("text_malformed");
      return wanted.ok ? accept({ to: name, for: wanted.value }) : wanted;
    }
    case "findings":
      return findingsOf(against, given as NonNullable<C.DraftWordsAsked["findings"]>);
    case "left_out": {
      const { sentences } = given as NonNullable<C.DraftWordsAsked["left_out"]>;
      const read = sentencesOf(against, sentences, parts.left_out.words?.sentences ?? []);
      return read.ok ? accept({ sentences: read.value, exclusions: exclusions ?? [] }) : read;
    }
    case "disclosures":
      return disclosuresOf(against, given as NonNullable<C.DraftWordsAsked["disclosures"]>);
    case "people":
      return peopleOf(against, given as NonNullable<C.DraftWordsAsked["people"]>);
    case "related_work":
      return relatedOf(given as readonly RelatedWork[]);
    case "comments":
      return commentsOf(against, given as readonly string[]);
    default: {
      const written: SentencePart = part;
      return sentencesOf(against, given as readonly C.DraftSentenceAsked[], parts[written].words ?? []);
    }
  }
}

/** Sentences proposed for a part, as they are held: stated as a fact, an opinion or a question, with no framing, and
 *  citing only what the caller sees. */
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
export function judgeProposed(
  against: Against,
  sentences: readonly C.ProposedSentence[],
): Judged<readonly C.DraftSentence[], C.StatedAsRefused | C.TextMalformed | C.TooMany | C.CiteUnknown> {
  if (!sentences.every(isDrafted)) return refuse("stated_as_refused");
  const read = sentencesOf(against, sentences, []);
  if (read.ok) return read;
  if (read.code === "framing_undeclared" || read.code === "keep_unknown")
    throw new TypeError(`case-drafts: a sentence with no framing and nothing kept was refused (${read.code})`);
  return refuse(read.code);
}
const isDrafted = ({ as, framedBy }: C.ProposedSentence): boolean =>
  framedBy === null && (as === "fact" || as === "opinion" || as === "question");

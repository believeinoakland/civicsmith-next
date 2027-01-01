// The words a member gives for a part, judged and brought to the form they are held in: texts within their bounds, cites
// that name something the member may see, hidden ones given back by their place, and entries by their keys. A refusal
// says which sentence, entry, cite or text it is about.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { type StatementRef, statementInForce } from "@civicsmith/slice-bias";
import type { NamedPerson, RelatedWork } from "@civicsmith/slice-case-document";
import type * as C from "../contract.ts";
import { nameFinder } from "./inside.ts";
import { DRAFT_LIMITS } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { cited, type SentencePart } from "./parts.ts";
import { determinedBy, disclosed, type Eyes, occurring } from "./sight.ts";
import { DraftsState, type Shelf } from "./state.ts";
import { citeTold, type Field, faultTold, fieldTold, overTold, partTold, placeTold, type Told, tells } from "./told.ts";
import { keyOf, lineOf, wordsOf } from "./values.ts";

type Judged<T, Codes extends string> = Outcome<T, Codes, Told>;
type CiteAsked = C.DraftCiteAsked | C.CiteKept;
type Cites = readonly C.DraftCite[];
type CiteRefused = C.TooMany | C.CiteUnknown | C.KeepUnknown;
/** What a refusal is told of beside its own: the part, and a field where the part has two lists. */
type At = readonly RefusalFact[];
export type PartRefused =
  | C.TextMalformed
  | C.TooMany
  | C.QuestionUnknown
  | C.CiteUnknown
  | C.KeepUnknown
  | C.EntryUnknown
  | C.CommentUnknown
  | C.FramingUndeclared;

/** What a part is judged against: the draft as it stands, its parts and which edition it would be, the keys of what it
 *  leaves out once the write is done, and the member's sight. */
export type Against = {
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly eyes: Eyes;
  readonly draft: C.CaseDraftId;
  readonly stands: C.DraftStands;
  readonly parts: C.DraftParts;
  readonly exclusions: ReadonlySet<string>;
};

/** Where a list first holds something it held before, or `null`. */
function twiceIn(keys: readonly string[]): number | null {
  const at = keys.findIndex((key, place) => keys.indexOf(key) < place);
  return at < 0 ? null : at;
}
/** The refusal of a list with more than its bound, or `null`. */
const longer = (at: At, list: readonly unknown[], most: number) =>
  list.length > most ? refuse("too_many", tells(...at, ...overTold(list.length, most))) : null;
/** The refusal of a list that holds the same thing twice, or `null`. */
function repeated(at: At, keys: readonly string[]) {
  const twice = twiceIn(keys);
  return twice === null ? null : refuse("too_many", tells(...at, placeTold(twice)));
}
/** A refusal said to be of what stands at a place. */
const placed = <T, Codes extends string>(judged: Judged<T, Codes>, ...at: At): Judged<T, Codes> =>
  judged.ok ? judged : { ...judged, ...tells(...at, ...(judged.facts ?? [])) };

/** The texts of a list, each judged alike, or the first refusal with its place. */
function textsOf(
  at: At,
  given: readonly string[],
  kept: (text: string) => Judged<string, C.TextMalformed>,
  field: Field | null = null,
): Judged<readonly string[], C.TextMalformed> {
  const out: string[] = [];
  for (const [place, text] of given.entries()) {
    const read = placed(kept(text), ...at, placeTold(place), ...(field === null ? [] : [fieldTold(field)]));
    if (!read.ok) return read;
    out.push(read.value);
  }
  return accept(out);
}
const line = (text: string) => lineOf(text, DRAFT_LIMITS.line);
const sentence = (text: string) => wordsOf(text, DRAFT_LIMITS.sentence);

/** A text that names a person, or whom a case is addressed to, on one line, with no telephone number and no street
 *  address in it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function nameOf(state: DraftsState, value: string): Judged<string, C.TextMalformed> {
  const name = line(value);
  if (!name.ok) return name;
  const found = contactFinder(state.given.jurisdiction().view).in(name.value);
  return found.length === 0 ? name : refuse("text_malformed", tells(faultTold("contact")));
}
export const textKept: typeof C.textKept = (drafts, text, as) =>
  as === "name" ? nameOf(DraftsState.of(drafts), text) : wordsOf(text, DRAFT_LIMITS.comment);

type Placed = { readonly cite: C.DraftCite; readonly at: At };

/** The first cite that names nothing held, or nothing that the member may see, or `null`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function unknownIn({ eyes, exclusions, stands }: Against, cites: readonly Placed[]): Placed | null {
  const seen = eyes.sees(cites.map(({ cite }) => cite));
  const isHeld = (cite: C.DraftCite): boolean => {
    if (cite.to === "exclusion") return exclusions.has(cite.key);
    if (cite.to === "previous_edition") return stands.as !== "new_case" && stands.edition > 1;
    return true;
  };
  return cites.find(({ cite }, at) => !isHeld(cite) || seen[at] !== true) ?? null;
}

/** The cites of each sentence or person as they are held. One given back by its place is taken from there, and only
 *  where the member was answered that it is unseen. The same thing twice is judged of what was given and never of what a
 *  place holds, since that would tell a member whether a guess at a hidden cite is right. */
// canon:343836 — A write over a stale base is never silently applied
// canon:yw3b6b — A hidden project answers as an id that names nothing
function citesOf(
  against: Against,
  at: At,
  asked: readonly (readonly CiteAsked[])[],
  before: readonly (readonly (C.DraftCite | C.Unseen)[])[],
): Judged<readonly Cites[], CiteRefused> {
  const fresh: Placed[] = [];
  const kept: Placed[] = [];
  const out: Cites[] = [];
  for (const [place, cites] of asked.entries()) {
    const here = [...at, placeTold(place)];
    if (cites.length > DRAFT_LIMITS.cites)
      return refuse("too_many", tells(...here, ...overTold(cites.length, DRAFT_LIMITS.cites)));
    const twice = twiceIn(cites.map(keyOf));
    if (twice !== null) return refuse("too_many", tells(...here, citeTold(twice)));
    const mine: C.DraftCite[] = [];
    for (const [nth, cite] of cites.entries()) {
      const its = [...here, citeTold(nth)];
      if ("keep" in cite) {
        const held = before[cite.keep.in]?.[cite.keep.cite];
        if (held === undefined) return refuse("keep_unknown", tells(...its));
        mine.push(cited(held));
        kept.push({ cite: cited(held), at: its });
      } else {
        mine.push(cite as C.DraftCite);
        fresh.push({ cite: cite as C.DraftCite, at: its });
      }
    }
    out.push(mine);
  }
  const open = kept[against.eyes.sees(kept.map(({ cite }) => cite)).indexOf(true)];
  if (open !== undefined) return refuse("keep_unknown", tells(...open.at));
  const unknown = unknownIn(against, fresh);
  return unknown === null ? accept(out) : refuse("cite_unknown", tells(...unknown.at));
}

/** Sentences as they are held. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
function sentencesOf(
  against: Against,
  at: At,
  asked: readonly C.DraftSentenceAsked[],
  before: readonly C.DraftSentence[],
): Judged<readonly C.DraftSentence[], C.TextMalformed | C.FramingUndeclared | CiteRefused> {
  const over = longer(at, asked, DRAFT_LIMITS.sentences);
  if (over !== null) return over;
  const texts = textsOf(
    at,
    asked.map(({ text }) => text),
    sentence,
  );
  if (!texts.ok) return texts;
  const cites = citesOf(
    against,
    at,
    asked.map((one) => one.cites),
    before.map((one) => one.cites),
  );
  if (!cites.ok) return cites;
  const { bias } = against.shelf.state.given;
  const inForce = new Map<string, boolean>();
  for (const [place, { framedBy }] of asked.entries()) {
    if (framedBy === null) continue;
    const key = keyOf(framedBy);
    if (!inForce.has(key))
      inForce.set(
        key,
        statementInForce(bias, against.ctx, against.shelf.project, framedBy as StatementRef).inForce === true,
      );
    if (inForce.get(key) !== true) return refuse("framing_undeclared", tells(...at, placeTold(place)));
  }
  return accept(
    asked.map((one, place) => ({
      text: texts.value[place] ?? "",
      cites: cites.value[place] ?? [],
      as: one.as,
      framedBy: one.framedBy as StatementRef | null,
    })),
  );
}

const newKey = (shelf: Shelf): C.EntryKey => `entry-${shelf.state.draw(8)}` as C.EntryKey;

/** The entries given, each with the key it had, or a new one; or that one given names none. */
function keyed<T extends { readonly key: string | null }>(
  shelf: Shelf,
  at: At,
  asked: readonly T[],
  before: readonly { readonly key: C.EntryKey }[],
): Judged<readonly (T & { readonly key: C.EntryKey })[], C.EntryUnknown | C.TooMany> {
  const held = new Set<string>(before.map(({ key }) => key));
  // One with no key is no other's twin.
  const wrong = repeated(
    at,
    asked.map(({ key }, place) => (key === null ? `${place}` : `key ${key}`)),
  );
  if (wrong !== null) return wrong;
  const unknown = asked.findIndex(({ key }) => key !== null && !held.has(key));
  if (unknown >= 0) return refuse("entry_unknown", tells(...at, placeTold(unknown)));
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
  const part = [partTold("left_out")];
  const at = [...part, fieldTold("exclusions")];
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const entries = keyed(shelf, at, asked, before.words?.exclusions ?? []);
  if (!entries.ok) return entries;
  const what = textsOf(
    part,
    asked.map((one) => one.what),
    line,
    "what",
  );
  if (!what.ok) return what;
  const why = textsOf(
    part,
    asked.map((one) => one.why),
    sentence,
    "why",
  );
  if (!why.ok) return why;
  return (
    repeated(at, what.value) ??
    accept(entries.value.map(({ key }, place) => ({ key, what: what.value[place] ?? "", why: why.value[place] ?? "" })))
  );
}

function findingsOf(
  { shelf, eyes, parts }: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["findings"]>,
): Judged<readonly C.DraftFinding[], C.TooMany | C.EntryUnknown | C.QuestionUnknown> {
  const over = longer(at, asked, DRAFT_LIMITS.findings);
  if (over !== null) return over;
  const before = parts.findings.words ?? [];
  const out: C.DraftFinding[] = [];
  for (const [place, one] of asked.entries()) {
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown", tells(...at, placeTold(place)));
      out.push({ ...held, role: one.role });
      continue;
    }
    const question = one.question as Id<string>;
    if (!eyes.question(question)) return refuse("question_unknown", tells(...at, placeTold(place)));
    const held = before.find((other) => other.question === question);
    out.push({ key: held?.key ?? newKey(shelf), question, role: one.role });
  }
  return (
    repeated(
      at,
      out.map((one) => String(one.question)),
    ) ?? accept(out)
  );
}

type OpenAsked = NonNullable<NonNullable<C.DraftWordsAsked["rules"]>[number]["open"]>;
/** The latest day it is anywhere at an instant: the writer's own calendar isn't known here. */
const latestDay = (now: number): string => new Date(now + 14 * 3_600_000).toISOString().slice(0, 10);
/** What is said of a rule's open words as it is held. That the words are the rule's, and that what each statement cites
 *  bears it out, is judged of the case composed. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
function openOf(
  against: Against,
  at: At,
  { words, says, unsettledOn }: OpenAsked,
  before: C.DraftOpen | undefined,
): Judged<C.DraftOpen, C.TextMalformed | CiteRefused> {
  const [ofWords, ofSays] = [
    [...at, fieldTold("open_words")],
    [...at, fieldTold("open_says")],
  ];
  if (words.length === 0) return refuse("text_malformed", tells(...ofWords, faultTold("blank")));
  const over = longer(ofWords, words, DRAFT_LIMITS.entries) ?? longer(ofSays, says, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const pieces = textsOf(ofWords, words, line);
  if (!pieces.ok) return pieces;
  const texts = textsOf(
    ofSays,
    says.map((one) => one.says),
    sentence,
  );
  if (!texts.ok) return texts;
  const twice =
    repeated(
      ofWords,
      pieces.value.map((one) => one.toLowerCase()),
    ) ??
    repeated(
      ofSays,
      says.map(({ is }, place) => keyOf([is, texts.value[place]])),
    );
  if (twice !== null) return twice;
  const idle = says.findIndex(({ cites }) => cites.length === 0);
  if (idle >= 0)
    return refuse("text_malformed", tells(...ofSays, placeTold(idle), fieldTold("open_shown"), faultTold("blank")));
  const cites = citesOf(
    against,
    ofSays,
    says.map((one) => one.cites),
    before?.says.map((one) => one.cites) ?? [],
  );
  if (!cites.ok) return cites;
  if (unsettledOn !== null && unsettledOn > latestDay(against.shelf.state.given.clock.now()))
    return refuse("text_malformed", tells(...at, fieldTold("unsettled_on"), faultTold("to_come")));
  return accept({
    words: pieces.value,
    says: says.map(({ is }, place) => ({ is, says: texts.value[place] ?? "", cites: cites.value[place] ?? [] })),
    unsettledOn,
  });
}

/** The rules that the case sets beside an act. Whether a determination has such a rule isn't asked. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:yw3b6b — A hidden project answers as an id that names nothing
function rulesOf(
  against: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["rules"]>,
): Judged<readonly C.DraftRule[], C.TextMalformed | C.EntryUnknown | CiteRefused> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const before = against.parts.rules.words ?? [];
  const out: C.DraftRule[] = [];
  const named: Placed[] = [];
  for (const [place, one] of asked.entries()) {
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown", tells(...at, placeTold(place)));
      // Who says something else of a rule's words has to see the rule.
      if (one.open !== undefined) named.push({ cite: determinedBy(chosenIn(held)), at: [...at, placeTold(place)] });
      out.push(held);
      continue;
    }
    const { open: _, ...given } = one;
    const rule = given as C.RuleChosen;
    named.push({ cite: determinedBy(rule), at: [...at, placeTold(place)] });
    const held = before.find((other) => keyOf(other.rule) === keyOf(rule));
    out.push(held ?? { key: newKey(against.shelf), rule });
  }
  // Sight is judged first: a hidden one given back by its key beside a guess at it says nothing of the guess.
  const unknown = unknownIn(against, named);
  if (unknown !== null) return refuse("cite_unknown", tells(...unknown.at));
  const twice = repeated(
    at,
    out.map(({ rule }) => keyOf(rule)),
  );
  if (twice !== null) return twice;
  const whole: C.DraftRule[] = [];
  for (const [place, { key, rule, open: was }] of out.entries()) {
    const given = asked[place]?.open;
    const open = given == null ? null : openOf(against, [...at, placeTold(place)], given, was);
    if (open?.ok === false) return open;
    const its = given === undefined ? was : open?.value;
    whole.push({ key, rule, ...(its === undefined ? {} : { open: its }) });
  }
  return accept(whole);
}
/** The rule of an entry as it is held, where nothing is unseen. */
const chosenIn = ({ rule }: C.DraftRule): C.RuleChosen => {
  if ("unseen" in rule) throw new TypeError("case-drafts: a rule is held unseen");
  return rule;
};

/** The events that the owners leave out of the timeline. Whether the case would tell one, or it bears on a claim, isn't
 *  asked. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:yw3b6b — A hidden project answers as an id that names nothing
function eventsOf(
  against: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["timeline_out"]>,
): Judged<readonly C.DraftEvent[], C.TooMany | C.EntryUnknown | C.CiteUnknown> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const before = against.parts.timeline_out.words ?? [];
  const out: C.DraftEvent[] = [];
  const named: Placed[] = [];
  for (const [place, one] of asked.entries()) {
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown", tells(...at, placeTold(place)));
      out.push(held);
      continue;
    }
    const event = against.eyes.event(one.event);
    named.push({ cite: occurring(event), at: [...at, placeTold(place)] });
    const held = before.find((other) => other.event === event);
    out.push(held ?? { key: newKey(against.shelf), event });
  }
  // Sight is judged first: a hidden one given back by its key beside a guess at it says nothing of the guess.
  const unknown = unknownIn(against, named);
  if (unknown !== null) return refuse("cite_unknown", tells(...unknown.at));
  return (
    repeated(
      at,
      out.map(({ event }) => String(event)),
    ) ?? accept(out)
  );
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:yw3b6b — A hidden project answers as an id that names nothing
function disclosuresOf(
  against: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["disclosures"]>,
): Judged<readonly C.DraftDisclosure[], C.TextMalformed | C.TooMany | C.EntryUnknown | C.CiteUnknown> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const before = against.parts.disclosures.words ?? [];
  const says = textsOf(
    at,
    asked.map((one) => one.says),
    sentence,
    "explanation",
  );
  if (!says.ok) return says;
  const out: C.DraftDisclosure[] = [];
  const named: Placed[] = [];
  for (const [place, one] of asked.entries()) {
    const its = { says: says.value[place] ?? "" };
    if ("key" in one) {
      const held = before.find(({ key }) => key === one.key);
      if (held === undefined) return refuse("entry_unknown", tells(...at, placeTold(place)));
      out.push({ ...held, ...its });
      continue;
    }
    const of = one.of as Exclude<C.DraftDisclosure["of"], C.Unseen>;
    named.push({ cite: disclosed(of), at: [...at, placeTold(place)] });
    const held = before.find((other) => keyOf(other.of) === keyOf(of));
    out.push({ key: held?.key ?? newKey(against.shelf), of, ...its });
  }
  // Sight is judged first: a hidden one given back by its key beside a guess at it says nothing of the guess.
  const unknown = unknownIn(against, named);
  if (unknown !== null) return refuse("cite_unknown", tells(...unknown.at));
  return (
    repeated(
      at,
      out.map(({ of }) => keyOf(of)),
    ) ?? accept(out)
  );
}

// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
function peopleOf(
  against: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["people"]>,
): Judged<readonly C.DraftPerson[], C.TextMalformed | C.EntryUnknown | CiteRefused> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const before = against.parts.people.words ?? [];
  const entries = keyed(against.shelf, at, asked, before);
  if (!entries.ok) return entries;
  const names = textsOf(
    at,
    asked.map(({ name }) => name),
    (name) => nameOf(against.shelf.state, name),
    "name",
  );
  if (!names.ok) return names;
  const wrong = repeated(
    at,
    names.value.map((name, place) => keyOf([name, asked[place]?.basis])),
  );
  if (wrong !== null) return wrong;
  const told: C.PersonTold[] = [];
  for (const [place, { told: how }] of asked.entries()) {
    if (how.is === "by_name") {
      told.push({ is: how.is });
      continue;
    }
    const title = placed(nameOf(against.shelf.state, how.title), ...at, placeTold(place), fieldTold("person_title"));
    if (!title.ok) return title;
    // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
    if (nameFinder([names.value[place] ?? ""])(title.value).some(({ whole }) => whole))
      return refuse(
        "text_malformed",
        tells(...at, placeTold(place), fieldTold("person_title"), faultTold("has_the_name")),
      );
    told.push({ is: how.is, title: title.value });
  }
  const reasons: (string | null)[] = [];
  for (const [place, { beside }] of asked.entries()) {
    const why = beside === null ? accept(null) : placed(sentence(beside), ...at, placeTold(place), fieldTold("beside"));
    if (!why.ok) return why;
    reasons.push(why.value);
  }
  const cites = citesOf(
    against,
    at,
    asked.map((one) => one.cites),
    before.map((one) => one.cites),
  );
  if (!cites.ok) return cites;
  return accept(
    entries.value.map(({ key, basis }, place) => ({
      key,
      name: names.value[place] ?? "",
      told: told[place] ?? { is: "by_name" },
      basis: basis as NamedPerson["basis"],
      beside: reasons[place] ?? null,
      cites: cites.value[place] ?? [],
    })),
  );
}

const isToldSo = (a: Pick<C.DraftPerson, "told">, b: Pick<C.DraftPerson, "told">): boolean =>
  keyOf(a.told) === keyOf(b.told);
/** Whether a write of the people named gives a reason for naming somebody beside such a fact, or puts another person in
 *  the place of whom one was given for. */
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export const givesReason = (
  asked: NonNullable<C.DraftWordsAsked["people"]>,
  before: readonly C.DraftPerson[],
): boolean =>
  asked.some((one) => {
    const held = before.find(({ key }) => key === one.key);
    return (
      one.beside !== null &&
      !(held?.beside === one.beside && held.name === one.name && isToldSo(held, one) && held.basis === one.basis)
    );
  });

// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
function factsOf(
  against: Against,
  at: At,
  asked: NonNullable<C.DraftWordsAsked["person_facts"]>,
): Judged<readonly C.DraftFact[], C.TextMalformed | C.EntryUnknown | CiteRefused> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const before = against.parts.person_facts.words ?? [];
  const entries = keyed(against.shelf, at, asked, before);
  if (!entries.ok) return entries;
  const facts = textsOf(
    at,
    asked.map(({ fact }) => fact),
    line,
    "person_fact",
  );
  if (!facts.ok) return facts;
  const why = textsOf(
    at,
    asked.map((one) => one.why),
    sentence,
    "why",
  );
  if (!why.ok) return why;
  const wrong = repeated(
    at,
    facts.value.map((one) => one.toLowerCase()),
  );
  if (wrong !== null) return wrong;
  const cites = citesOf(
    against,
    at,
    asked.map((one) => one.cites),
    before.map((one) => one.cites),
  );
  if (!cites.ok) return cites;
  const idle = cites.value.findIndex((its) => !its.some((one) => "to" in one && one.to === "finding"));
  if (idle >= 0)
    return refuse("text_malformed", tells(...at, placeTold(idle), fieldTold("findings"), faultTold("blank")));
  return accept(
    entries.value.map(({ key }, place) => ({
      key,
      fact: facts.value[place] ?? "",
      why: why.value[place] ?? "",
      cites: cites.value[place] ?? [],
    })),
  );
}

function relatedOf(at: At, asked: readonly RelatedWork[]): Judged<readonly RelatedWork[], C.TextMalformed | C.TooMany> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const lines = (field: Field, of: (work: RelatedWork) => string) => textsOf(at, asked.map(of), line, field);
  const teams = lines("team", ({ team }) => team);
  if (!teams.ok) return teams;
  const titles = lines("work_title", ({ title }) => title);
  if (!titles.ok) return titles;
  const addresses = lines("address", ({ address }) => address);
  if (!addresses.ok) return addresses;
  const works = teams.value.map(
    (team, place) => ({ team, title: titles.value[place], address: addresses.value[place] }) as RelatedWork,
  );
  return repeated(at, works.map(keyOf)) ?? accept(works);
}

/** The comments a case is to carry: each one of this draft's that still has its words. */
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
function commentsOf(
  { shelf, draft, stands }: Against,
  at: At,
  asked: readonly string[],
): Judged<readonly C.CommentId[], C.TooMany | C.CommentUnknown> {
  const wrong = longer(at, asked, DRAFT_LIMITS.entries) ?? repeated(at, asked);
  if (wrong !== null) return wrong;
  if (asked.length === 0) return accept([]);
  const held = shelf.state.keeper.comments({ project: shelf.project, draft, stands }, asked);
  const unknown = asked.findIndex((_, place) => held[place] !== true);
  return unknown < 0
    ? accept(asked as readonly C.CommentId[])
    : refuse("comment_unknown", tells(...at, placeTold(unknown)));
}

/** The numbers and addresses that are an office's, each on one line and once. That one of them is written in the draft
 *  is not asked, since the words it stands in may be written after it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function officesOf(at: At, asked: readonly string[]): Judged<readonly string[], C.TextMalformed | C.TooMany> {
  const over = longer(at, asked, DRAFT_LIMITS.entries);
  if (over !== null) return over;
  const lines = textsOf(at, asked, line);
  if (!lines.ok) return lines;
  return repeated(at, lines.value) ?? lines;
}

/** One part's words as they are held, or why they can't be. What is left out is given its entries judged already. */
export function judgePart(
  against: Against,
  part: C.DraftPart,
  asked: C.DraftWordsAsked[C.DraftPart],
  exclusions: C.LeftOut["exclusions"] | null,
): Judged<C.DraftWords[C.DraftPart], PartRefused> {
  if (asked === null) return accept(null);
  const given = against.eyes.known(asked);
  const { parts } = against;
  const at = [partTold(part)];
  switch (part) {
    case "title":
    case "area":
      return placed(line(given as string), ...at);
    case "addressed": {
      const { to, for: what } = given as NonNullable<C.DraftWordsAsked["addressed"]>;
      const name = placed(nameOf(against.shelf.state, to), ...at, fieldTold("to"));
      if (!name.ok) return name;
      const wanted = placed(line(what), ...at, fieldTold("for"));
      return wanted.ok ? accept({ to: name.value, for: wanted.value }) : wanted;
    }
    case "findings":
      return findingsOf(against, at, given as NonNullable<C.DraftWordsAsked["findings"]>);
    case "rules":
      return rulesOf(against, at, given as NonNullable<C.DraftWordsAsked["rules"]>);
    case "timeline_out":
      return eventsOf(against, at, given as NonNullable<C.DraftWordsAsked["timeline_out"]>);
    case "left_out": {
      const { sentences } = given as NonNullable<C.DraftWordsAsked["left_out"]>;
      const its = [...at, fieldTold("sentences")];
      const read = sentencesOf(against, its, sentences, parts.left_out.words?.sentences ?? []);
      return read.ok ? accept({ sentences: read.value, exclusions: exclusions ?? [] }) : read;
    }
    case "disclosures":
      return disclosuresOf(against, at, given as NonNullable<C.DraftWordsAsked["disclosures"]>);
    case "people":
      return peopleOf(against, at, given as NonNullable<C.DraftWordsAsked["people"]>);
    case "person_facts":
      return factsOf(against, at, given as NonNullable<C.DraftWordsAsked["person_facts"]>);
    case "related_work":
      return relatedOf(at, given as readonly RelatedWork[]);
    case "comments":
      return commentsOf(against, at, given as readonly string[]);
    case "offices":
      return officesOf(at, given as readonly string[]);
    default: {
      const written: SentencePart = part;
      return sentencesOf(against, at, given as readonly C.DraftSentenceAsked[], parts[written].words ?? []);
    }
  }
}

/** Sentences proposed for a part, as they are held: stated as a fact or a question, or by a member as an opinion too, with
 *  no framing, and citing only what the caller sees. */
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
export function judgeProposed(
  against: Against,
  part: C.DraftPart,
  sentences: readonly C.ProposedSentence[],
): Judged<readonly C.DraftSentence[], C.StatedAsRefused | C.TextMalformed | C.TooMany | C.CiteUnknown> {
  const at = [partTold(part)];
  const wrong = sentences.findIndex((one) => !isDrafted(one, against.ctx.class === "assistant"));
  if (wrong >= 0) return refuse("stated_as_refused", tells(...at, placeTold(wrong)));
  const read = sentencesOf(against, at, against.eyes.known(sentences), []);
  if (read.ok) return read;
  const { code } = read;
  if (code === "framing_undeclared" || code === "keep_unknown")
    throw new TypeError(`case-drafts: a sentence with no framing and nothing kept was refused (${code})`);
  return { ...read, code };
}
const isDrafted = ({ as, framedBy }: C.ProposedSentence, isMachines: boolean): boolean =>
  framedBy === null && (as === "fact" || as === "question" || (as === "opinion" && !isMachines));

// What was searched to assemble the case, at each level, over what the case itself rests on, as it stands when the case
// is composed: the documents its legs lead to, and the addresses those came from. The log answers of each; it never
// says what to ask of.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CaseDocument, capturesOf } from "@civicsmith/slice-case-document";
import type { LevelSearched, Look, Searched, SearchLevel, SearchOutcome } from "@civicsmith/slice-case-facts";
import {
  LOOKS_PAGE_MAX,
  type LookId,
  type Look as LookRead,
  readLook,
  type SubjectAsked,
  type SubjectSeen,
  subjectsLooked,
} from "@civicsmith/slice-looks";
import type { CopyMaterial } from "@civicsmith/slice-review-copies";
import { entityOf } from "@civicsmith/substrate-entities";
import type { ChainMade } from "./chain.ts";
import { citeKey, type Held, type Making } from "./making.ts";
import { addressFree, originTold } from "./person-facts.ts";
import { FOUND, OPEN_WEB } from "./said.ts";
import { tellsUnfree } from "./unfree.ts";
import { STATEMENTS, sentencesOf } from "./words.ts";

type Answer = ReturnType<typeof subjectsLooked>[number];
/** What a level's search came to, by its counts: the first that holds. */
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
function outcomeOf(subjects: number, looked: number, neverLooked: number, unidentified: number): SearchOutcome {
  if (subjects === 0) return unidentified === 0 ? "no_subjects" : "partial";
  if (looked === subjects && unidentified === 0) return "searched";
  if (looked > 0) return "partial";
  return neverLooked === subjects && unidentified === 0 ? "never_looked" : "undetermined";
}

/** What was searched, or `null` where the case has no chain or no list of documents to ask it over. */
// canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
export function searchedStated(
  making: Making,
  { chain }: ChainMade,
  materials: readonly CopyMaterial[] | null,
  calculations: CaseDocument["calculations"] | null,
): Searched | null {
  if (chain === null || materials === null || calculations === null) return null;
  const { given } = making.state;
  // A leg on another question leads to that one's own legs; one on a published finding, ours or another team's, or on
  // what is held in no document, leads to nothing that was searched for here.
  const legs = chain.flatMap((finding) => finding.legs).filter(({ target }) => target.kind !== "inquiry");
  const lists = {
    // What a case still wants to say of a source is nothing that a leg leads to.
    materials: new Map(materials.map((one) => [one.sha256, one as CaseDocument["materials"][number]])),
    calculations: new Map(calculations.map((one) => [one.calculation, one])),
    answering: new Map(chain.map((one) => [one.inquiry, one])),
  };
  const unidentified = legs.filter((leg) => capturesOf(lists, leg).length === 0).length;
  const documents = [...making.held.values()];

  const askedOf = (level: SearchLevel, asked: readonly SubjectAsked[]): readonly Answer[] => {
    const answers: Answer[] = [];
    for (let from = 0; from < asked.length; from += LOOKS_PAGE_MAX)
      answers.push(...subjectsLooked(given.looks, making.ctx, level, asked.slice(from, from + LOOKS_PAGE_MAX)));
    return answers;
  };
  const at = (one: Answer | undefined): Instant | null => (one?.looked ? (one.latest.lastSeen ?? one.latest.at) : null);
  const levelOf = (
    counts: Omit<LevelSearched, "outcome" | "unidentified" | "lastLooked">,
    seen: (Instant | null)[],
  ) => {
    const last = seen.reduce((a, b) => (a === null || (b !== null && Date.parse(b) > Date.parse(a)) ? b : a), null);
    const { subjects, looked, neverLooked } = counts;
    return {
      ...counts,
      outcome: outcomeOf(subjects, looked, neverLooked, unidentified),
      unidentified,
      lastLooked: last === null ? null : making.moment(last),
    };
  };
  const counted = (answers: readonly { readonly looked: boolean; readonly isNever: boolean }[]) => {
    const looked = answers.filter((one) => one.looked).length;
    const neverLooked = answers.filter((one) => !one.looked && one.isNever).length;
    return { subjects: answers.length, looked, neverLooked, undetermined: answers.length - looked - neverLooked };
  };
  const isNever = (one: Answer | undefined) => one?.looked === false && one.missing.missing === "nobody_looked";
  /** At the levels of content and of meaning a case speaks of its documents alone. */
  // canon:ch27vq — At the meaning level, the statement covers only captures
  const overText = (level: "content" | "meaning"): LevelSearched => {
    const answers = askedOf(
      level,
      documents.map(({ own, entered }) => ({
        subject: { kind: "capture", capture: own },
        entered,
        // A reading leaves a trace beside the log only where it found something.
        trace: "positive_only",
      })),
    );
    return levelOf(counted(answers.map((one) => ({ looked: one.looked, isNever: isNever(one) }))), answers.map(at));
  };

  const sites = new Map<string, Held>();
  for (const one of documents) {
    const { address, entered } = one;
    const before = address === null ? undefined : sites.get(address);
    if (address !== null && (before === undefined || entered < before.entered)) sites.set(address, one);
  }
  const addresses = [...sites].map(([address, { entered }]) => ({
    subject: { kind: "address" as const, address },
    entered,
    trace: "held" as const,
  }));
  const held = askedOf("documents", addresses);
  const online = askedOf("internet", addresses);
  // To hold a document is to have looked; the log adds when it was last looked for again.
  // canon:mfcbfe — At the document level, possession is the look
  const possessed = counted(documents.map(() => ({ looked: true, isNever: false })));
  // A page that was captured is logged among the documents, and one that was not as a look on the internet: of an
  // address either is a look at it there.
  // canon:arfq6z — What each level's looks record
  const reached = addresses.map((_, n) => ({
    looked: held[n]?.looked === true || online[n]?.looked === true,
    isNever: isNever(held[n]) && isNever(online[n]),
  }));
  return {
    at: making.moment(making.asked.at),
    levels: {
      meaning: overText("meaning"),
      content: overText("content"),
      documents: levelOf(possessed, [...documents.map(({ entered }) => entered), ...held.map(at)]),
      internet: levelOf(counted(reached), [...held, ...online].map(at)),
    },
    looks: looksNamed(making, chain),
  };
}

/** The searches that the draft's sentences cite, each once. One that the call may not see, or whose words are gone, is
 *  not stated, so that what cites it cites nothing; nor is one that would give words of a text not known to be free
 *  (`tellsUnfree`), which its owner is told. */
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function looksNamed(making: Making, chain: NonNullable<ChainMade["chain"]>): readonly Look[] {
  const looks: Look[] = [];
  const cites = [...STATEMENTS, "account" as const].flatMap((part) =>
    sentencesOf(making, part).flatMap((sentence) => sentence.cites),
  );
  for (const cite of cites) {
    if (!("to" in cite) || cite.to !== "look" || making.places.has(citeKey(cite))) continue;
    const read = readLook(making.state.given.looks, making.ctx, cite.look as LookId);
    const asked = read.ok ? askedFor(making, read.value.subject) : null;
    if (!read.ok || asked === null) continue;
    if (isKeptBack(making, chain, read.value, asked)) {
      const { looks: leftOut } = making.rests.leftOut;
      if (!leftOut.includes(cite.look)) leftOut.push(cite.look);
      continue;
    }
    for (const document of readFrom(read.value)) making.lookedIn.add(document);
    making.places.set(citeKey(cite), { to: "look", item: looks.length });
    const { level, state, at, lastSeen } = read.value;
    looks.push({ level, asked, outcome: FOUND[state], at: making.moment(lastSeen ?? at) });
  }
  return looks;
}
/** Whether what was looked for is words of a text not known to be free: a reference, as its document writes it, but where
 *  a passage of that document that a finding rests on says the same; or whom such a document names, where the search
 *  was a reading of it. An address isn't the text. */
function isKeptBack(making: Making, chain: NonNullable<ChainMade["chain"]>, look: LookIn, asked: string): boolean {
  const tells = (document: Id<string>) => {
    // Nor are they given of a list of private persons that wasn't public, or of what may be one while nobody looked.
    const as = making.stated(document)?.travels.as;
    const isKept = as === "private_list" || as === "unchecked";
    return isKept || making.travelling.get(document)?.as === "passages_only" || tellsUnfree(making.state, document);
  };
  const { subject } = look;
  const isSaid = subject.kind === "reference" && isRelied(chain, making.stated(subject.document)?.stated, asked);
  return !isSaid && readFrom(look).some(tells);
}
type LookIn = Pick<LookRead, "subject" | "authority">;
/** The documents whose words a search gives: that of a reference; and of somebody, those they were read out of. */
function readFrom({ subject, authority }: LookIn): readonly Id<string>[] {
  if (subject.kind === "reference") return [subject.document];
  if (subject.kind !== "entity") return [];
  if (authority.kind === "extraction") return [authority.document];
  return authority.kind === "derivation" ? authority.from : [];
}
const isRelied = (chain: NonNullable<ChainMade["chain"]>, stated: unknown, words: string): boolean =>
  chain.some(({ legs }) =>
    legs.some((leg) =>
      "passages" in leg
        ? leg.passages.some(({ capture, quoted }) => capture === stated && quoted.includes(words))
        : "standard" in leg &&
          leg.standard.heldIn.some((one) => one === stated) &&
          leg.standard.text?.includes(words) === true,
    ),
  );
/** What was looked for, as a reader meets it; `null` where it can't be said. A document is named as the case states it,
 *  and one the case doesn't state isn't named. */
function askedFor(making: Making, subject: SubjectSeen): string | null {
  switch (subject.kind) {
    case "address":
    case "cut_address": {
      const { address } = subject;
      if (address === null) return null;
      // Several documents may have come from one address; and of one that somebody gave, none is told here.
      const from = [...making.held].flatMap(([id, held]) => (held.address === address ? [making.stated(id)] : []));
      const isGiven =
        from.length > 0 && from.every((one) => one !== null && originTold(making, one, address) === address);
      return isGiven ? address : addressFree(making, address);
    }
    case "described":
    case "lead":
      return subject.words;
    case "reference":
      return making.stated(subject.document) === null ? null : subject.reference;
    case "capture":
      return (
        [...making.materials.keys()].map((id) => making.stated(id)).find((one) => one?.own === subject.capture)
          ?.stated ?? null
      );
    case "passage":
      return making.stated((subject.passage as { readonly document: Id<string> }).document)?.stated ?? null;
    case "entity": {
      const read = entityOf(making.state.given.entities, making.ctx, subject.entity);
      return read.ok ? making.calls(read.value) : null;
    }
    case "web_search":
      return OPEN_WEB;
    case "run":
      return null;
  }
}

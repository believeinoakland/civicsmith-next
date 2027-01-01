// What one call may see of what a draft names: a question by inquiry's own read, and everything else by the
// keeper of copies.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { questionOf } from "@civicsmith/slice-inquiry";
import type {
  DraftCite,
  DraftDisclosure,
  DraftEvent,
  DraftFact,
  DraftParts,
  DraftPerson,
  DraftRule,
  DraftSentence,
  RuleChosen,
  Unseen,
} from "../contract.ts";
import { cited, isUnseen, SENTENCE_PARTS } from "./parts.ts";
import type { Shelf } from "./state.ts";

const UNSEEN: Unseen = Object.freeze({ unseen: true });

export class Eyes {
  readonly #shelf: Shelf;
  readonly #ctx: CallContext;
  readonly #questions = new Map<string, boolean>();

  constructor(shelf: Shelf, ctx: CallContext) {
    this.#shelf = shelf;
    this.#ctx = ctx;
  }

  question(id: Id<string>): boolean {
    const known = this.#questions.get(id);
    if (known !== undefined) return known;
    const seen = questionOf(this.#shelf.state.given.inquiries, this.#ctx, id).ok;
    this.#questions.set(id, seen);
    return seen;
  }

  /** Whether the call may see what each cite names; what names nothing is not seen. An exclusion, a level and the
   *  edition before are the draft's own to name. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  sees(cites: readonly DraftCite[]): readonly boolean[] {
    const asked = cites.filter((cite) => !OWN.includes(cite.to));
    const { state, project } = this.#shelf;
    const answers = asked.length === 0 ? [] : state.keeper.sees(this.#ctx, project, asked);
    let next = 0;
    return cites.map((cite) => {
      if (cite.to === "finding") return this.question(cite.question);
      if (OWN.includes(cite.to)) return true;
      const isSeen = answers[next++] === true;
      return cite.to === "leg" ? isSeen && this.question(cite.question) : isSeen;
    });
  }

  /** What a draft is given, with each event of the timeline by the id that the call knows it by (`knownAs` of the keeper). */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  known<T>(given: T): T {
    const { keeper } = this.#shelf.state;
    const named = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(named);
      if (typeof value !== "object" || value === null) return value;
      const { to, occurrence } = value as { readonly to?: unknown; readonly occurrence?: unknown };
      if (to === "timeline" && typeof occurrence === "string") return { ...value, occurrence: this.event(occurrence) };
      return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, named(one)]));
    };
    return keeper.knownAs === undefined ? given : (named(given) as T);
  }
  /** An event of the timeline by the id that the call knows it by. */
  event(id: string): Id<string> {
    return this.#shelf.state.keeper.knownAs?.(this.#ctx, id as Id<string>) ?? (id as Id<string>);
  }

  /** Whether something that these cites name is gone, and the call may see all the rest. What is hidden from it alone,
   *  or can't be told, is neither. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:8ghvb1 — Undetermined is a first-class answer
  missesOnlyGone(cites: readonly DraftCite[]): boolean {
    const seen = this.sees(cites);
    const unseen = cites.filter((_, at) => seen[at] !== true);
    if (unseen.length === 0) return false;
    const { state, project } = this.#shelf;
    const gone = state.keeper.gone?.(project, unseen) ?? [];
    return unseen.every((_, at) => gone[at] === true);
  }
}
/** What a cite names that is judged here and never asked of the keeper. */
const OWN: readonly DraftCite["to"][] = ["finding", "level", "exclusion", "previous_edition"];

/** The determination of a rule beside an act, as the cite that names it. */
export const determinedBy = ({ determination }: RuleChosen): DraftCite => ({ to: "determination", determination });
/** An event of the timeline, as the cite that names it. */
export const occurring = (occurrence: Id<string>): DraftCite => ({ to: "timeline", occurrence });
/** What a disclosure is of, as the cite that names it. */
export const disclosed = (of: Exclude<DraftDisclosure["of"], Unseen>): DraftCite =>
  "contradiction" in of
    ? { to: "contradiction", contradiction: of.contradiction }
    : { to: "calculation", calculation: of.calculation };

/** The parts as a call may see them, each finding, rule, event, cite and disclosure it may not said to be unseen in its place. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function shownTo(eyes: Eyes, parts: DraftParts): DraftParts {
  const all: DraftCite[] = [];
  /** Notes a cite, and answers what stands in its place once all are asked of at once. */
  const later = (cite: DraftCite) => all.push(cite) - 1;
  const inSentences = (sentences: readonly DraftSentence[]) =>
    sentences.map((one) => ({ ...one, cites: one.cites.map((cite) => later(cited(cite))) }));
  const texts = SENTENCE_PARTS.map((part) => [part, inSentences(parts[part].words ?? [])] as const);
  const leftOut = inSentences(parts.left_out.words?.sentences ?? []);
  const people = (parts.people.words ?? []).map((one) => ({
    ...one,
    cites: one.cites.map((cite) => later(cited(cite))),
  }));
  const facts = (parts.person_facts.words ?? []).map((one) => ({
    ...one,
    cites: one.cites.map((cite) => later(cited(cite))),
  }));
  const disclosures = (parts.disclosures.words ?? []).map((one) => ({
    ...one,
    of: isUnseen(one.of) ? -1 : later(disclosed(one.of)),
  }));
  const rules = (parts.rules.words ?? []).map(({ rule, open }) => ({
    at: isUnseen(rule) ? -1 : later(determinedBy(rule)),
    says: open?.says.map((one) => ({ ...one, cites: one.cites.map((cite) => later(cited(cite))) })) ?? [],
  }));
  const events = (parts.timeline_out.words ?? []).map((one) =>
    isUnseen(one.event) ? -1 : later(occurring(one.event)),
  );
  const seen = eyes.sees(all);
  const shown = (at: number): DraftCite | Unseen => (seen[at] === true ? (all[at] as DraftCite) : UNSEEN);
  const sentences = (given: ReturnType<typeof inSentences>): readonly DraftSentence[] =>
    given.map((one) => ({ ...one, cites: one.cites.map(shown) }));
  const of = (one: (typeof disclosures)[number], at: number): DraftDisclosure["of"] =>
    seen[one.of] === true ? (parts.disclosures.words?.[at]?.of ?? UNSEEN) : UNSEEN;
  const out: { -readonly [Part in keyof DraftParts]?: unknown } = { ...parts };
  for (const [part, given] of texts)
    if (parts[part].words !== null) out[part] = { ...parts[part], words: sentences(given) };
  if (parts.left_out.words !== null)
    out.left_out = { ...parts.left_out, words: { ...parts.left_out.words, sentences: sentences(leftOut) } };
  if (parts.people.words !== null)
    out.people = {
      ...parts.people,
      words: people.map((one): DraftPerson => ({ ...one, cites: one.cites.map(shown) })),
    };
  if (parts.person_facts.words !== null)
    out.person_facts = {
      ...parts.person_facts,
      words: facts.map((one): DraftFact => ({ ...one, cites: one.cites.map(shown) })),
    };
  if (parts.disclosures.words !== null)
    out.disclosures = {
      ...parts.disclosures,
      words: disclosures.map((one, at): DraftDisclosure => ({ ...one, of: of(one, at) })),
    };
  if (parts.rules.words !== null)
    out.rules = {
      ...parts.rules,
      words: parts.rules.words.map(({ key, rule, open }, at): DraftRule => {
        const its = rules[at];
        if (its === undefined || seen[its.at] !== true) return { key, rule: UNSEEN };
        const says = its.says.map((one) => ({ ...one, cites: one.cites.map(shown) }));
        return { key, rule, ...(open === undefined ? {} : { open: { ...open, says } }) };
      }),
    };
  if (parts.timeline_out.words !== null)
    out.timeline_out = {
      ...parts.timeline_out,
      words: parts.timeline_out.words.map(
        (one, at): DraftEvent => (seen[events[at] ?? -1] === true ? one : { ...one, event: UNSEEN }),
      ),
    };
  if (parts.findings.words !== null)
    out.findings = {
      ...parts.findings,
      words: parts.findings.words.map((one) => ({
        ...one,
        question: isUnseen(one.question) || !eyes.question(one.question) ? UNSEEN : one.question,
      })),
    };
  return out as DraftParts;
}

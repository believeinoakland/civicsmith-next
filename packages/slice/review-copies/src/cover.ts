// What of a draft's own words a reader outside the team is not shown, judged as the copy is read: a text that a court
// order withholds, a sentence that cites what may not be shown now, and a telephone number or a street address that no
// member said is an office's.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { DraftCite, DraftHeld, DraftPart } from "@civicsmith/slice-case-drafts";
import { barsOver } from "@civicsmith/slice-public-docket";
import { publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { cited, PARTS, SPOKEN, sentencesIn } from "./parts.ts";
import type { CopiesState } from "./state.ts";
import { keyOf } from "./values.ts";

export const COVER_MARK = "▮▮▮";

type Place = NonNullable<C.WordsCovered["place"]> | null;
/** One text of a draft's own words, where it stands, and what it cites. */
type Field = {
  readonly part: DraftPart;
  readonly place: Place;
  readonly text: string;
  readonly cites: readonly DraftCite[];
};
type Stretch = { readonly from: number; readonly to: number };

/** Every text of a draft's own words that a copy shows, by itself or within the evidence. */
function fieldsIn({ parts }: DraftHeld): readonly Field[] {
  const fields: Field[] = [];
  const add = (part: DraftPart, place: Place, text: string, cites: readonly DraftCite[] = []) =>
    fields.push({ part, place, text, cites });
  const each = <T extends object>(part: DraftPart, all: readonly T[] | null | undefined, names: (keyof T & string)[]) =>
    all?.forEach((one, entry) => {
      for (const field of names) add(part, { entry, field }, String(one[field]));
    });
  for (const part of SPOKEN)
    for (const [sentence, { text, cites }] of sentencesIn(parts, part).entries())
      add(part, { sentence }, text, cites.map(cited));
  each("left_out", parts.left_out.words?.exclusions, ["what", "why"]);
  if (parts.title.words !== null) add("title", null, parts.title.words);
  if (parts.area.words !== null) add("area", null, parts.area.words);
  const addressed = parts.addressed.words;
  if (addressed !== null)
    for (const field of ["to", "for"] as const) add("addressed", { entry: null, field }, addressed[field]);
  each("related_work", parts.related_work.words, ["team", "title", "address"]);
  each("disclosures", parts.disclosures.words, ["says"]);
  return fields.sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
}

/** Which of the texts a court order that stands withholds. The docket names the first field alone, so all are asked of
 *  at once, and each by itself only where that finds one. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function orderedOf(state: CopiesState, texts: readonly string[]): ReadonlySet<string> {
  const isBarred = (words: readonly string[]): boolean =>
    barsOver(state.given.docket, {
      documents: [],
      files: [],
      words: words.map((says, at) => ({ at: String(at), says })),
    }).length > 0;
  const all = [...new Set(texts)];
  return new Set(all.length > 0 && isBarred(all) ? all.filter((one) => isBarred([one])) : []);
}

/** Which of the cites, none of them judged here, name what may be shown now; none where that can't be told. */
// canon:fef1ad — The outside reviewer
// canon:8ghvb1 — Undetermined is a first-class answer
function shownOf(state: CopiesState, project: DraftHeld["project"], cites: readonly DraftCite[]): ReadonlySet<string> {
  const asked = [...new Map(cites.map((cite) => [keyOf(cite), cite])).entries()];
  if (state.composer === null || asked.length === 0) return new Set();
  try {
    const may = state.composer.mayShow(
      project,
      asked.map(([, cite]) => cite),
    );
    return new Set(asked.filter((_, at) => may[at] === true).map(([key]) => key));
  } catch {
    return new Set();
  }
}

/** Whether the edition before the one a draft is for may be shown now: neither deleted nor withheld whole. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function isBeforeShown(state: CopiesState, stands: DraftHeld["stands"]): boolean {
  if (stands.as === "new_case") return false;
  const before = publishedEdition(state.given.publication, { case: stands.case, edition: stands.edition - 1 });
  return before.ok && (before.value.document.shown === "whole" || before.value.document.shown === "in_part");
}

/** The stretches of a text that a member wrote down among the draft's offices, each wherever it stands there. */
function officesIn(text: string, offices: readonly string[]): readonly Stretch[] {
  return offices.flatMap((office) => {
    const found: Stretch[] = [];
    for (let at = text.indexOf(office); at >= 0 && office !== ""; at = text.indexOf(office, at + 1))
      found.push({ from: at, to: at + office.length });
    return found;
  });
}

/** A draft's words as a reader outside is shown them. */
export type Cover = {
  /** What is covered, and where. */
  readonly covered: readonly C.WordsCovered[];
  /** The text that stands at a place, as a reader outside is shown it. */
  readonly says: (part: DraftPart, place: Place, text: string) => string;
  /** A text of the draft's that the evidence states, as a reader outside is shown it. */
  readonly states: (text: string) => string;
  /** Whether what a sentence cites may be told: not where any of it may not be shown, whatever its text is covered for. */
  readonly areCitesTold: (part: DraftPart, sentence: number) => boolean;
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function coverOf(state: CopiesState, held: DraftHeld): Cover {
  const fields = fieldsIn(held);
  const ordered = orderedOf(
    state,
    fields.map(({ text }) => text),
  );
  const may = shownOf(
    state,
    held.project,
    fields.flatMap(({ cites }) => cites.filter(({ to }) => to !== "exclusion" && to !== "previous_edition")),
  );
  const { left_out, offices } = held.parts;
  const exclusions = new Map(
    left_out.words?.exclusions.map(({ key, what, why }) => [String(key), !ordered.has(what) && !ordered.has(why)]),
  );
  const isBefore = isBeforeShown(state, held.stands);
  const isShown = (cite: DraftCite): boolean => {
    if (cite.to === "exclusion") return exclusions.get(cite.key) === true;
    return cite.to === "previous_edition" ? isBefore : may.has(keyOf(cite));
  };
  const finder = contactFinder(state.given.jurisdiction().view);
  const contactsIn = (text: string): readonly Stretch[] => {
    const known = officesIn(text, offices.words ?? []);
    // A stretch may end with the full stop of its sentence, which is no part of what an office's address is.
    const endOf = ({ from, to }: Stretch) => from + text.slice(from, to).replace(/[\s\p{P}]+$/u, "").length;
    return finder.in(text).filter((found) => !known.some((one) => one.from <= found.from && endOf(found) <= one.to));
  };
  const states = (text: string): string => {
    if (ordered.has(text)) return COVER_MARK;
    let [shown, at] = ["", 0];
    for (const { from, to } of contactsIn(text)) {
      shown += text.slice(at, from) + COVER_MARK;
      at = to;
    }
    return shown + text.slice(at);
  };
  const whole = new Map<string, "by_order" | "not_shown">();
  const untold = new Set<string>();
  const covered = fields.flatMap(({ part, place, text, cites }): C.WordsCovered[] => {
    const areShown = cites.every(isShown);
    if (!areShown) untold.add(keyOf([part, place]));
    const why = ordered.has(text)
      ? "by_order"
      : !areShown
        ? "not_shown"
        : contactsIn(text).length > 0
          ? "contact"
          : null;
    if (why === null) return [];
    if (why !== "contact") whole.set(keyOf([part, place]), why);
    return [{ part, place, why }];
  });
  const wholeAt = (part: DraftPart, place: Place) => whole.get(keyOf([part, place])) ?? null;
  return {
    covered,
    says: (part, place, text) => (wholeAt(part, place) === null ? states(text) : COVER_MARK),
    states,
    areCitesTold: (part, sentence) => !untold.has(keyOf([part, { sentence }])),
  };
}

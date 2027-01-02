// What of a draft's own words a reader outside the team is not shown, judged as the copy is read: a sentence that
// cites what may not be shown now, and a telephone number, a street address or an e-mail address that no member said is
// an office's.
import { detailFinder, type View } from "@civicsmith/found-jurisdictions";
import { type DraftCite, type DraftHeld, type DraftPart, nameFinder, namesInside } from "@civicsmith/slice-case-drafts";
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
  parts.people.words?.forEach(({ told: how, beside }, entry) => {
    if (how.is !== "by_name") add("people", { entry, field: "title" }, how.title);
    if (beside !== null) add("people", { entry, field: "beside" }, beside);
  });
  each("person_facts", parts.person_facts.words, ["fact", "why"]);
  // What is said of a rule's open words stands within the evidence.
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  parts.rules.words?.forEach(({ open }, entry) => {
    const place = { entry, field: "open" };
    // That a piece is the rule's own is held by the draft's page as it is entered, and by the checks of the case.
    for (const piece of open?.words ?? []) add("rules", place, piece);
    for (const { says, cites } of open?.says ?? []) add("rules", place, says, cites.map(cited));
  });
  return fields.sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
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

/** The stretches of a text that a member wrote down among the draft's offices, each wherever it stands there. */
function officesIn(text: string, offices: readonly string[]): readonly Stretch[] {
  return offices.flatMap((office) => {
    const found: Stretch[] = [];
    for (let at = text.indexOf(office); at >= 0 && office !== ""; at = text.indexOf(office, at + 1))
      found.push({ from: at, to: at + office.length });
    return found;
  });
}

/** The stretches found in a text but those that stand in one of the offices' whole. */
function outside(found: readonly Stretch[], text: string, offices: readonly string[]): readonly Stretch[] {
  const known = officesIn(text, offices);
  return found.filter(
    (one) => !known.some(({ from, to }) => from <= one.from && one.from + told(text, one).length <= to),
  );
}
/** What a stretch holds, without the full stop of its sentence, which is no part of an address. */
const told = (text: string, { from, to }: Stretch): string => text.slice(from, to).replace(/[\s\p{P}]+$/u, "");
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function contactsOutside(
  view: View,
  offices: readonly string[],
  of?: "name",
): (text: string) => readonly string[] {
  const find = detailFinder(view, of);
  return (text) => outside(find(text), text, offices).map((one) => told(text, one).trim());
}

/** Every name of those whom a draft tells of by title alone, its own and the record's others; `null` where that can't be
 *  told, when none of its words are shown. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
function insideOf(state: CopiesState, { parts }: DraftHeld): readonly string[] | null {
  const people = parts.people.words ?? [];
  const own = namesInside(people);
  if (own.length === 0) return [];
  try {
    return state.composer === null ? null : [...own, ...state.composer.names(people)];
  } catch {
    return null;
  }
}

/** A draft's words as a reader outside is shown them. */
export type Cover = {
  /** What is covered, and where. */
  readonly covered: readonly C.WordsCovered[];
  /** The text that stands at a place, as a reader outside is shown it. */
  readonly says: (part: DraftPart, place: Place, text: string) => string;
  /** A text of the draft's that the evidence states, as a reader outside is shown it. */
  readonly states: (text: string) => string;
  /** The evidence's facts without the same numbers and addresses in the case's own words, as a reader outside is shown
   *  them: of names these have none that is told by title alone. */
  readonly stated: (facts: C.CopyEvidence["facts"]) => C.CopyEvidence["facts"];
  /** Whether what a sentence cites may be told: not where any of it may not be shown. */
  readonly areCitesTold: (part: DraftPart, sentence: number) => boolean;
  /** Whether a statement on a rule's open words, by its place there, may be told with what shows it: not where any of what
   *  it cites may not be shown. */
  readonly isOpenTold: (rule: OpenIn, at: number) => boolean;
};
/** The rule on whose open words something is said. */
export type OpenIn = { readonly determination: string; readonly norm: string; readonly portion: string | null };
const ruleKey = ({ determination, norm, portion }: OpenIn): string => keyOf([determination, norm, portion]);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function coverOf(state: CopiesState, held: DraftHeld): Cover {
  const fields = fieldsIn(held);
  const may = shownOf(
    state,
    held.project,
    fields.flatMap(({ cites }) => cites.filter(({ to }) => to !== "exclusion" && to !== "previous_edition")),
  );
  const { left_out, offices } = held.parts;
  const exclusions = new Set(left_out.words?.exclusions.map(({ key }) => String(key)));
  // Only a draft of a next edition has an edition before, which is published for good.
  const hasBefore = held.stands.as !== "new_case" && held.stands.edition > 1;
  const isShown = (cite: DraftCite): boolean => {
    if (cite.to === "exclusion") return exclusions.has(cite.key);
    return cite.to === "previous_edition" ? hasBefore : may.has(keyOf(cite));
  };
  const find = detailFinder(state.given.jurisdiction().view);
  const contactsIn = (text: string): readonly Stretch[] => outside(find(text), text, offices.words ?? []);
  const inside = insideOf(state, held);
  const given = (held.parts.people.words ?? []).flatMap(({ name, told }) => (told.is === "by_title" ? [] : [name]));
  const namesIn = nameFinder(inside ?? [], given);
  const without = (text: string, found: readonly Stretch[]): string => {
    let [shown, at] = ["", 0];
    for (const { from, to } of [...found].sort((a, b) => a.from - b.from)) {
      if (from >= at) shown += text.slice(at, from) + COVER_MARK;
      at = Math.max(at, to);
    }
    return shown + text.slice(at);
  };
  const states = (text: string): string =>
    inside === null ? COVER_MARK : without(text, [...contactsIn(text), ...namesIn(text)]);
  const whole = new Set<string>();
  const found = fields.flatMap(({ part, place, text, cites }): C.WordsCovered[] => {
    if (inside !== null && cites.every(isShown)) {
      if (namesIn(text).length > 0) return [{ part, place, why: "name_inside" }];
      return contactsIn(text).length > 0 ? [{ part, place, why: "contact" }] : [];
    }
    whole.add(keyOf([part, place]));
    return [{ part, place, why: "not_shown" }];
  });
  // Several texts may stand under one name, as the statements on one rule do.
  const covered = [...new Map(found.map((one) => [keyOf(one), one])).values()];
  const opened = new Map(
    (held.parts.rules.words ?? []).flatMap(({ rule, open }) =>
      open === undefined || "unseen" in rule ? [] : [[ruleKey(rule), open.says] as const],
    ),
  );
  const isWhole = (part: DraftPart, place: Place): boolean => whole.has(keyOf([part, place]));
  return {
    covered,
    says: (part, place, text) => (isWhole(part, place) ? COVER_MARK : states(text)),
    states,
    // With no composer there is no evidence.
    stated: (facts) => state.composer?.ownWords(facts, (text) => without(text, contactsIn(text))) ?? facts,
    areCitesTold: (part, sentence) => !isWhole(part, { sentence }),
    isOpenTold: (rule, at) =>
      inside !== null && opened.get(ruleKey(rule))?.[at]?.cites.every((cite) => isShown(cited(cite))) === true,
  };
}

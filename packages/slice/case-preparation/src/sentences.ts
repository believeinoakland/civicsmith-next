// A draft's words as a case states them: each sentence with the places its cites have in the case. A cite of something
// the case doesn't hold is stated as one of nothing, which the sentences' own check then refuses.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument, Cite, NamedPerson, Sentence, StatementKind } from "@civicsmith/slice-case-document";
import type { DraftCite, DraftParts, DraftSentence } from "@civicsmith/slice-case-drafts";
import { keyOfFinding, statementIdOf } from "./chain.ts";
import type { FindingIn } from "./gather.ts";
import type { Stated } from "./materials.ts";

/** Where everything a draft may cite stands in the case. */
export type Places = {
  readonly findings: ReadonlyMap<string, FindingIn>;
  readonly stated: ReadonlyMap<Id<string>, Stated>;
  readonly calculations: ReadonlySet<string>;
  readonly events: readonly string[];
  readonly acts: readonly string[];
  readonly determinations: readonly string[];
  readonly outcomes: readonly string[];
  readonly looks: readonly string[];
  readonly exclusions: readonly string[];
  readonly statements: ReadonlySet<string>;
  readonly conflicts: readonly string[];
  readonly hasPrevious: boolean;
};

const NOWHERE: Cite = { to: "finding", finding: "not-in-this-case" };

export function placeOf(places: Places, cite: DraftCite): Cite | null {
  const nth = (all: readonly string[], id: string, make: (item: number) => Cite): Cite | null => {
    const item = all.indexOf(id);
    return item === -1 ? null : make(item);
  };
  switch (cite.to) {
    case "finding":
      return places.findings.has(cite.question) ? { to: "finding", finding: keyOfFinding(cite.question) } : null;
    case "leg": {
      const leg = places.findings.get(cite.question)?.resolved.legs.findIndex((one) => one.leg === cite.leg) ?? -1;
      return leg === -1 ? null : { to: "leg", finding: keyOfFinding(cite.question), leg };
    }
    case "material": {
      const held = places.stated.get(cite.document);
      const isThat = held !== undefined && (cite.capture === null || cite.capture === held.capture);
      return isThat ? { to: "material", material: held.material.sha256 } : null;
    }
    case "calculation":
      return places.calculations.has(cite.calculation)
        ? { to: "calculation", calculation: cite.calculation as Id<"CALC"> }
        : null;
    case "timeline":
      return nth(places.events, cite.occurrence, (item) => ({ to: "timeline", lane: "they_did", item }));
    case "action":
      return nth(places.acts, cite.action, (item) => ({ to: "action", item }));
    case "determination":
      return nth(places.determinations, cite.determination, (item) => ({ to: "determination", item }));
    case "outcome":
      return nth(places.outcomes, cite.carried, (item) => ({ to: "outcome", item }));
    case "level":
      return { to: "level", level: cite.level };
    case "look":
      return nth(places.looks, cite.look, (item) => ({ to: "look", item }));
    case "exclusion":
      return nth(places.exclusions, cite.key, (item) => ({ to: "exclusion", item }));
    case "lens": {
      const statement = statementIdOf(cite.statement);
      return places.statements.has(statement) ? { to: "lens", statement } : null;
    }
    case "contradiction":
      return nth(places.conflicts, cite.contradiction, (item) => ({ to: "contradiction", item }));
    case "previous_edition":
      return places.hasPrevious ? { to: "previous_edition" } : null;
  }
}

const citesOf = (places: Places, cites: DraftSentence["cites"]): readonly (Cite | null)[] =>
  cites.map((cite) => ("unseen" in cite ? null : placeOf(places, cite)));

export const SENTENCED = [
  "account",
  "says",
  "why_this_subject",
  "scope",
  "left_out",
  "acknowledgment",
  "what_changed",
] as const;
type Sentenced = (typeof SENTENCED)[number];
export const sentencesIn = (parts: DraftParts, part: Sentenced): readonly DraftSentence[] =>
  part === "left_out" ? (parts.left_out.words?.sentences ?? []) : (parts[part].words ?? []);

export type Worded = {
  readonly account: CaseDocument["account"];
  readonly statements: CaseDocument["statements"];
  readonly people: readonly NamedPerson[];
  readonly cites: Readonly<Record<Sentenced, readonly (readonly (Cite | null)[])[]>>;
  /** Whether the draft holds commentary, narrative or framing, which no case carries. */
  readonly isFactual: boolean;
  readonly framed: readonly { readonly part: "account" | StatementKind; readonly sentence: number }[];
};
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
export function worded(places: Places, parts: DraftParts): Worded {
  const cites = Object.fromEntries(
    SENTENCED.map((part) => [part, sentencesIn(parts, part).map((one) => citesOf(places, one.cites))]),
  ) as unknown as Worded["cites"];
  const stated = (part: Sentenced): readonly Sentence[] =>
    sentencesIn(parts, part).map(({ text, as }, at) => ({
      text,
      cites: (cites[part][at] ?? []).map((cite) => cite ?? NOWHERE),
      as: as === "commentary" || as === "narrative" ? "opinion" : as,
    }));
  const all = SENTENCED.flatMap((part) => sentencesIn(parts, part).map((one, sentence) => ({ one, part, sentence })));
  return {
    account: stated("account"),
    statements: {
      says: stated("says"),
      why_this_subject: stated("why_this_subject"),
      scope: stated("scope"),
      left_out: stated("left_out"),
      acknowledgment: stated("acknowledgment"),
      what_changed: stated("what_changed"),
    },
    people: (parts.people.words ?? []).map(({ name, basis, cites: borne }) => ({
      name,
      basis,
      cites: citesOf(places, borne).map((cite) => cite ?? NOWHERE),
    })),
    cites,
    isFactual: all.every(({ one: { as, framedBy } }) => as !== "commentary" && as !== "narrative" && framedBy === null),
    framed: all.flatMap(({ one, part, sentence }) => (one.framedBy === null ? [] : [{ part, sentence }])),
  };
}

/** The looks a draft's sentences name, each once, in the order first named. */
export const looksCited = (parts: DraftParts): readonly string[] => [
  ...new Set(
    SENTENCED.flatMap((part) => sentencesIn(parts, part)).flatMap(({ cites }) =>
      cites.flatMap((cite) => ("to" in cite && cite.to === "look" ? [cite.look] : [])),
    ),
  ),
];

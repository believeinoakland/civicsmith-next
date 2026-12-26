// What a case's sentences rest on, named as a reader finds it on the page.

import { codeWord } from "@civicsmith/edge-words";
import type { Cite, Sentence } from "@civicsmith/slice-case-document";
import type { ChainFinding, Material } from "@civicsmith/slice-case-facts";
import { called, type Phrase, quiet, said, tag, together, type View, written } from "@civicsmith/ui-shell";
import type { Facts } from "./facts.ts";
import { joined } from "./parts.ts";

/** What a cite is looked up in: a case's facts, or as many of them as a draft has yet. */
export type Cited = {
  readonly [K in "findings" | "chain" | "materials"]: Facts[K] | null;
};

/** A finding's number on the page, from one, by its key; `null` for one that the case only rests on. */
export function numberOf({ findings }: Pick<Cited, "findings">, key: string | null): number | null {
  const at = (findings ?? []).findIndex((one) => one.key === key);
  return at < 0 ? null : at + 1;
}
/** One of the findings the case reaches, by its key. */
export const chainedOf = ({ chain }: Pick<Cited, "chain">, key: string | null): ChainFinding | null =>
  (chain ?? []).find((one) => one.key === key) ?? null;
/** A document of the case, by its fingerprint. */
export const materialOf = ({ materials }: Pick<Cited, "materials">, sha256: string | null): Material | null =>
  (materials ?? []).find((one) => one.sha256 === sha256) ?? null;

/** What a document of the case is called: its title, or that it has none. */
export function documentCalled(facts: Pick<Cited, "materials">, sha256: string | null): View {
  const held = materialOf(facts, sha256);
  if (held === null) return said("screen.published.a-document");
  return held.title === null ? said("screen.published.untitled") : called(held.title);
}
/** What a finding is called where another part of the page speaks of it. */
export function findingCalled(facts: Pick<Cited, "findings" | "chain">, key: string | null): View {
  const number = numberOf(facts, key);
  if (number !== null) return said({ key: "screen.published.finding", values: { n: number } });
  const held = chainedOf(facts, key);
  return held === null
    ? said("screen.published.a-finding-beneath")
    : together(said("screen.published.a-finding-beneath"), called(": "), written(held.question));
}

export function citeCalled(facts: Cited, cite: Cite): View {
  switch (cite.to) {
    case "finding":
      return findingCalled(facts, cite.finding);
    case "leg":
      return together(
        findingCalled(facts, cite.finding),
        called(", "),
        said({ key: "screen.published.leg-of", values: { n: cite.leg + 1 } }),
      );
    case "material":
      return documentCalled(facts, cite.material);
    default:
      return said(codeWord("case-document", cite.to));
  }
}

const STATED_AS: Readonly<Record<Exclude<Sentence["as"], "fact"> | "commentary" | "narrative", Phrase>> = {
  opinion: codeWord("case-document", "opinion"),
  question: codeWord("case-document", "question"),
  own_reason: codeWord("case-document", "own_reason"),
  commentary: codeWord("case-drafts", "commentary"),
  narrative: codeWord("case-drafts", "narrative"),
};

/** A sentence as a case states it, or as a draft does, which may cite what isn't shown to its reader (`null`). */
type Stated = Omit<Sentence, "as" | "cites"> & {
  readonly as: "fact" | keyof typeof STATED_AS;
  readonly cites: readonly (Cite | null)[];
};
/** A sentence of a case: its words, that it is no statement of fact where it is none, and what it rests on. */
export const sentence = (facts: Cited, { text, as, cites }: Stated): View => {
  const rests = cites.flatMap((one) => (one === null ? [] : [citeCalled(facts, one)]));
  return together(
    written(text),
    as === "fact" ? null : together(called(" "), tag(STATED_AS[as])),
    rests.length === 0 ? null : quiet(called(" ("), joined(rests, "; "), called(")")),
  );
};
/** Several, one after another. */
export const account = (facts: Cited, given: readonly Stated[]): View =>
  joined(
    given.map((one) => sentence(facts, one)),
    " ",
  );

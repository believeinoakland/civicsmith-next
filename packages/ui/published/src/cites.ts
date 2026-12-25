// What a case's sentences rest on, named as a reader finds it on the page.

import { codeWord } from "@civicsmith/edge-words";
import type { Cite, Sentence } from "@civicsmith/slice-case-document";
import type { Withholding } from "@civicsmith/slice-public-docket";
import {
  called,
  type Phrase,
  quiet,
  said,
  tag,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { each, type Facts, type Partly, seen, told } from "./facts.ts";
import { joined } from "./parts.ts";

/** What a cite is looked up in: a case's facts, or as many of them as a draft has yet. */
export type Cited = {
  readonly [K in "findings" | "chain" | "materials"]: Facts[K] | null;
};

const list = <T>(given: readonly T[] | Withholding | null): readonly T[] =>
  given === null ? [] : ((told(given) as readonly T[] | null) ?? []);

/** A finding's number on the page, from one, by its key; `null` for one that the case only rests on. */
export function numberOf({ findings }: Pick<Cited, "findings">, key: string | null): number | null {
  const at = list(findings).findIndex((one) => told((told(one) as { key?: never } | null)?.key ?? null) === key);
  return key === null || at < 0 ? null : at + 1;
}
/** One of the findings the case reaches, by its key. */
export type Chained = Exclude<Partly<Exclude<Extract<Facts["chain"], readonly unknown[]>[number], Withholding>>, never>;
export const chainedOf = ({ chain }: Pick<Cited, "chain">, key: string | null) =>
  list(chain).flatMap((one) => {
    const held = told(one) as Exclude<typeof one, Withholding> | null;
    return held !== null && key !== null && told(held.key) === key ? [held] : [];
  })[0] ?? null;
/** A document of the case, by its fingerprint. */
export const materialOf = ({ materials }: Pick<Cited, "materials">, sha256: string | null) =>
  list(materials).flatMap((one) => {
    const held = told(one) as Exclude<typeof one, Withholding> | null;
    return held !== null && sha256 !== null && told(held.sha256) === sha256 ? [held] : [];
  })[0] ?? null;

/** What a document of the case is called: its title, or that it has none. */
export function documentCalled(facts: Pick<Cited, "materials">, sha256: string | null): ViewPart {
  const held = materialOf(facts, sha256);
  if (held === null) return said("screen.published.a-document");
  return seen(held.title, (title) => (title === null ? said("screen.published.untitled") : called(title as string)));
}
/** What a finding is called where another part of the page speaks of it. */
export function findingCalled(facts: Pick<Cited, "findings" | "chain">, key: string | null): ViewPart {
  const number = numberOf(facts, key);
  if (number !== null) return said({ key: "screen.published.finding", values: { n: number } });
  const held = chainedOf(facts, key);
  return held === null
    ? said("screen.published.a-finding-beneath")
    : together(
        said("screen.published.a-finding-beneath"),
        called(": "),
        seen(held.question, (one) => written(one as string)),
      );
}

export function citeCalled(facts: Cited, cite: Cite): ViewPart {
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

type Stated = Partly<
  Omit<Sentence, "as" | "cites"> & { as: "fact" | keyof typeof STATED_AS; cites: readonly (Cite | null)[] }
>;
/** A sentence of a case: its words, that it is no statement of fact where it is none, and what it rests on. */
export const sentence = (facts: Cited, given: Stated): View =>
  together(
    seen(given, ({ text, as, cites }) => {
      const rests = each(cites as readonly (Cite | null)[], (one) =>
        together(one === null ? null : citeCalled(facts, one)),
      );
      return together(
        seen(text, (value) => written(value as string)),
        as === "fact" ? null : together(called(" "), tag(STATED_AS[as])),
        rests.length === 0 ? null : quiet(called(" ("), joined(rests, "; "), called(")")),
      );
    }),
  );
/** Several, one after another. */
export const account = (facts: Cited, given: readonly Stated[] | Withholding): View =>
  joined(
    each(given as readonly (Stated | Withholding)[], (one) => sentence(facts, one as Stated)),
    " ",
  );

// What a case's sentences rest on, named as a reader finds it on the page.

import { codeWord } from "@civicsmith/edge-words";
import type { Cite, SaidAndShown, Sentence, ShownBy } from "@civicsmith/slice-case-document";
import { type AcceptedWork, type ChainFinding, dayOf, type Material } from "@civicsmith/slice-case-facts";
import {
  called,
  identifier,
  layout,
  madeBy,
  origin,
  type Phrase,
  paragraph,
  quiet,
  recreated,
  said,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { fileAt } from "./addresses.ts";
import type { Facts } from "./facts.ts";
import { credited, dayWithin, joined, line, named, sentences, when } from "./parts.ts";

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

/** The address of a document's file as it travels with a published case: its own, or that of the copy made of it; `null`
 *  where no file of it does. */
export const fileOf = ({ travels: held, sha256 }: Material): string | null =>
  held.as === "whole" ? fileAt(sha256) : "copy" in held ? fileAt(held.copy) : null;

/** When the team took a document in, as the end of its custody tells it; `null` where that doesn't. */
function tookIn({ custody }: Titled) {
  const last = custody.at(-1);
  return last === undefined ? null : "at" in last ? last.at : last.day;
}
/** What a case calls a document that it states, within a sentence: its title; where it has none, as a page fetched from a
 *  site, the address that the case gives of it, and the day on which the team took it in, where its custody tells that; else
 *  that it has no title. Of an unnamed source's paper a case states no address, so nothing more is told of one. A sentence
 *  takes no instant that the page would tell in its own zone, so the day is the one by UTC, as a case counts days, and the
 *  words say so. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export function materialTitle(held: Titled): string | Exclude<Phrase, string> {
  const { title, origin } = held;
  if (title !== null) return title;
  if (!origin) return { key: "screen.published.untitled" };
  const at = tookIn(held);
  return at === null
    ? origin
    : {
        key: "screen.published.by-address",
        values: { address: origin, day: dayWithin(at.length > 10 ? dayOf(at as Parameters<typeof dayOf>[0]) : at) },
      };
}
export type Titled = Pick<Material, "title" | "origin" | "custody">;
/** The same by itself, where the instant at which it was taken in is told as every other on the page is. */
export function materialCalled(held: Titled): View {
  const at = tookIn(held);
  if (held.title === null && held.origin && at !== null)
    return sentences(said({ key: "screen.published.by-address-when", values: { address: held.origin } }), when(at));
  const title = materialTitle(held);
  return typeof title === "string" ? called(title) : said(title);
}
/** What a document of the case is called where another part of the page speaks of it. */
export function documentCalled(facts: Pick<Cited, "materials">, sha256: string | null): View {
  const held = materialOf(facts, sha256);
  return held === null ? said("screen.published.a-document") : materialCalled(held);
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

/** Something stated in a member's words, with what shows it. */
export const shown = (facts: Cited, { says, shownBy }: SaidAndShown): View =>
  together(
    written(says),
    called(" ("),
    joined(
      shownBy.map((one: ShownBy) =>
        "notCarried" in one ? said("screen.published.not-carried") : citeCalled(facts, one),
      ),
      "; ",
    ),
    called(")"),
  );

/** Several short facts under a name, or nothing where there is none. */
const notes = (name: Phrase, all: readonly string[]): ViewPart =>
  all.length === 0 ? null : layout("small", named(name, joined(all.map(called), "; ")));
/** Another team's work that this one accepted: whose, how far it was worked out again, and who accepted it and why; and
 *  what is `more` to be said of it. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export const theirWork = (work: AcceptedWork, ...more: readonly ViewPart[]): View =>
  madeBy(
    { by: "elsewhere", team: called(work.team) },
    line(
      called(work.case),
      said({ key: "screen.published.edition", values: { edition: work.edition } }),
      recreated(work.recreated === "recreated" ? "recreated" : "in_part"),
      origin({
        by: "accepted",
        facts: line(
          credited(work.accepted.by),
          when(work.accepted.at),
          named("screen.published.reason", written(work.accepted.reason)),
        ),
      }),
    ),
    ...more,
    layout("small", said(work.shownTheirs ? "screen.published.theirs" : "screen.published.theirs-not-shown")),
    layout("small", identifier(work.address)),
    notes("screen.published.work-missing", work.missing),
    notes("screen.published.work-unconfirmed", work.unconfirmed),
    notes("screen.published.work-issues", work.openIssues),
  );

type Own = Exclude<Sentence["as"], "fact"> | "commentary" | "narrative";
/** What stands before what isn't stated as fact, so that it is read first. */
const MARKED_AS: Readonly<Record<Own, Phrase>> = {
  opinion: "screen.published.mark-opinion",
  question: "screen.published.mark-question",
  own_reason: "screen.published.mark-own_reason",
  commentary: codeWord("case-drafts", "commentary"),
  narrative: codeWord("case-drafts", "narrative"),
};

/** A sentence as a case states it, or as a draft does, which may cite what isn't shown to its reader (`null`). */
type Stated = Omit<Sentence, "as" | "cites"> & {
  readonly as: "fact" | Own;
  readonly cites: readonly (Cite | null)[];
};
const cited = (facts: Cited, cites: Stated["cites"]): readonly View[] =>
  cites.flatMap((one) => (one === null ? [] : [citeCalled(facts, one)]));
/** A sentence of fact: its words, and what it rests on. */
const fact = (facts: Cited, { text, cites }: Stated): View => {
  const rests = cited(facts, cites);
  return together(written(text), rests.length === 0 ? null : quiet(called(" ("), joined(rests, "; "), called(")")));
};
/** One that is its author's own, in a block by itself: what it is, its words, and what it only speaks of. */
const own = (facts: Cited, { text, as, cites }: Stated & { readonly as: Own }): View => {
  const speaksOf = cited(facts, cites);
  return layout(
    "box",
    paragraph(named(MARKED_AS[as], written(text))),
    speaksOf.length === 0 ? null : layout("small", named("screen.published.speaks-of", joined(speaksOf, "; "))),
  );
};
const isOwn = (one: Stated): one is Stated & { readonly as: Own } => one.as !== "fact";
/** Sentences in their order: those of fact one after another in a paragraph, and between them each that is its author's
 *  own, apart, so that nobody takes the one for the other, in print neither. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
export function account(facts: Cited, given: readonly Stated[]): View {
  const blocks: View[] = [];
  let run: View[] = [];
  const ended = () => {
    if (run.length > 0) blocks.push(paragraph(joined(run, " ")));
    run = [];
  };
  for (const one of given) {
    if (isOwn(one)) {
      ended();
      blocks.push(own(facts, one));
    } else run.push(fact(facts, one));
  }
  ended();
  return together(...blocks);
}

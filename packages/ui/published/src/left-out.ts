// What Civicsmith states was left out of a case, or was suggested against a claim of it and set aside: drawn apart from
// the statement of the case's author, as Civicsmith's. Each fixed sentence here is the one the signed text has. Whatever
// it can't tell of stands behind one sentence, and nothing here says what kind of thing that was, or how many.

import type { LeftOutOfCase, LeftOutThing } from "@civicsmith/slice-case-document";
import {
  called,
  layout,
  link,
  list,
  madeBy,
  paragraph,
  said,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { editionAddress } from "./addresses.ts";
import { findingCalled } from "./cites.ts";
import { line, sentences } from "./parts.ts";
import { placeIn, rulesLeftOutOf, type Stated } from "./rules.ts";

type Facts = Stated["facts"];

/** What it is called: a document by its title and the place in it, a rule as it is cited, a finding by its case. */
function thingCalled(thing: LeftOutThing): View {
  switch (thing.is) {
    case "document":
      return line(
        strong(called(thing.title)),
        thing.place === null
          ? null
          : said({ key: "screen.published.left_out-place", values: { place: placeIn(thing.place) } }),
      );
    case "rule":
      return line(
        strong(called(thing.citedAs)),
        thing.portion === null
          ? null
          : said({ key: "screen.published.left_out-portion", values: { portion: thing.portion } }),
      );
    case "published_finding":
      return link(
        editionAddress(thing),
        said({ key: "screen.published.left_out-published", values: { case: thing.case, edition: thing.edition } }),
      );
  }
}
const against = (facts: Facts, finding: string): View =>
  together(said("screen.published.left_out-against"), called(" "), findingCalled(facts, finding), called(": "));

const evidenceSaid = (facts: Facts, { finding, thing }: LeftOutOfCase["evidence"][number]): View =>
  layout(
    "box",
    paragraph(against(facts, finding), thingCalled(thing)),
    layout("small", said("screen.published.left_out-evidence")),
  );

/** A suggestion that was set aside, as the AI's or a member's and never as evidence, with the reason where one was given. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function asideSaid(facts: Facts, one: LeftOutOfCase["suggestions"][number]): View {
  const { finding, by, claim, things, reason } = one;
  const body: readonly ViewPart[] = [
    paragraph(against(facts, finding), said(`screen.published.left_out-by_${by}`)),
    claim === null ? null : paragraph(said("screen.published.left_out-claims"), called(" "), written(claim)),
    list(
      things.map(({ thing, says }) =>
        says === null
          ? thingCalled(thing)
          : sentences(together(thingCalled(thing), called(".")), said("screen.published.left_out-says"), written(says)),
      ),
    ),
  ];
  // Whoever set it aside is a member, so their reason stands outside what is marked as an AI's.
  return layout(
    "box",
    ...(by === "ai" ? [madeBy({ by: "machine" }, ...body)] : body),
    paragraph(
      reason === null
        ? said("screen.published.left_out-no_reason")
        : sentences(said("screen.published.left_out-reason"), written(reason)),
    ),
  );
}

/** All that a case says of it, in the order of the signed text; `null` where it says nothing, of which nothing is said. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:bas156 — A published case shows no working material
export function notInIt(facts: Facts): ViewPart {
  const { leftOut } = facts;
  if (leftOut == null) return null;
  const { evidence, suggestions, others, othersAside } = leftOut;
  return subsection(
    "screen.published.left_out-title",
    together(
      layout("small", said("screen.published.left_out-whose")),
      ...evidence.map((one) => evidenceSaid(facts, one)),
      rulesLeftOutOf(facts),
      others ? paragraph(said("screen.published.rule-left_out_others")) : null,
      ...suggestions.map((one) => asideSaid(facts, one)),
      othersAside ? paragraph(said("screen.published.left_out-others_aside")) : null,
    ),
  );
}

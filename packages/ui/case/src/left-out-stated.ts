// What Civicsmith states that a case leaves out, or that was suggested against a claim of it and set aside, as the edition
// prints it: on a draft, before signing and on a review copy, apart from the statement that its author writes. What can't
// be told of stands behind one sentence, and nothing here says what kind of thing that was, or how many.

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
import { placedAt } from "./case-home.ts";
import type { Evidence } from "./case-seen.ts";
import { line, publicCase, sentences, small } from "./parts.ts";
import { actInCase, partSaid } from "./rules-stated.ts";

/** What it is called: a document by its title and the place in it, a rule as it is cited, a finding by its case. */
export function thingCalled(thing: LeftOutThing): View {
  switch (thing.is) {
    case "document":
      return line(strong(called(thing.title)), thing.place === null ? null : placedAt(thing.place));
    case "rule":
      return line(
        strong(called(thing.citedAs)),
        thing.portion === null
          ? null
          : said({ key: "screen.published.left_out-portion", values: { portion: thing.portion } }),
      );
    case "published_finding":
      return link(
        publicCase(thing.case, thing.edition),
        said({ key: "screen.published.left_out-published", values: { case: thing.case, edition: thing.edition } }),
      );
  }
}

/** What a finding of the case is called, by its key. */
type Named = (finding: string) => View;
const against = (named: Named, finding: string): View =>
  together(said("screen.published.left_out-against"), called(" "), named(finding));

/** A suggestion that was set aside, as the AI's or a member's and never as evidence, with the reason where one was given. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function asideSaid(named: Named, one: LeftOutOfCase["suggestions"][number]): View {
  const { finding, by, claim, things, reason } = one;
  const body: readonly ViewPart[] = [
    paragraph(against(named, finding)),
    small(said(`screen.published.left_out-by_${by}`)),
    claim === null ? null : paragraph(sentences(said("screen.published.left_out-claims"), written(claim))),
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
    small(
      reason === null
        ? said("screen.published.left_out-no_reason")
        : sentences(said("screen.published.left_out-reason"), written(reason)),
    ),
  );
}

/** All of it, in the order of the edition; `null` where the case says nothing of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function leftOutStated(facts: Pick<Evidence, "leftOut" | "determinations"> | null, named: Named): View | null {
  const left = facts?.leftOut ?? null;
  if (left === null) return null;
  return subsection(
    "screen.published.left_out-title",
    layout(
      "stack",
      small(said("screen.published.left_out-whose")),
      ...left.evidence.map(({ finding, thing }) =>
        layout(
          "box",
          paragraph(against(named, finding)),
          paragraph(thingCalled(thing)),
          small(said("screen.published.left_out-evidence")),
        ),
      ),
      ...left.rules.map(({ at, citedAs, portion, part }) => {
        const act = facts?.determinations?.[at];
        return layout(
          "box",
          act === undefined ? null : paragraph(strong(actInCase(act, false))),
          paragraph(
            sentences(
              said({ key: "screen.published.rule-left_out_against", values: { cited_as: citedAs } }),
              portion === null ? null : said({ key: "screen.published.against-portion", values: { portion } }),
            ),
          ),
          small(partSaid(part)),
        );
      }),
      left.others ? paragraph(said("screen.published.rule-left_out_others")) : null,
      ...left.suggestions.map((one) => asideSaid(named, one)),
      left.othersAside ? paragraph(said("screen.published.left_out-others_aside")) : null,
    ),
  );
}

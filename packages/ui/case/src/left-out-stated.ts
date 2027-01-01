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
import { line, materialCalled, publicCase, sentences, small, worldTime } from "./parts.ts";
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

type Facts = Pick<Evidence, "findings" | "materials" | "leftOut" | "determinations">;
/** What of a finding that its number stands for in a sentence, from one; its key, for one that others rest on. */
export const numberIn = (facts: Pick<Facts, "findings"> | null, key: string): number | string => {
  const at = (facts?.findings ?? []).findIndex((one) => one.key === key);
  return at < 0 ? key : at + 1;
};
/** That the law or the order behind a cited duty ended, and what shows it, which the case doesn't carry. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function endSaid(facts: Facts, named: Named, { finding, leg, thing }: LeftOutOfCase["ends"][number]): View {
  const number = numberIn(facts, finding);
  return layout(
    "box",
    typeof number === "number" ? null : paragraph(named(finding)),
    paragraph(
      sentences(
        said({ key: "screen.published.left_out-end", values: { leg: leg + 1, finding: number } }),
        together(thingCalled(thing), called(".")),
      ),
    ),
  );
}
/** An event that the owners left out of the timeline though it bears on a claim, whichever way it points. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
function eventSaid({ materials }: Facts, { when, what, source }: LeftOutOfCase["events"][number]): View {
  const held = (materials ?? []).find(({ sha256 }) => sha256 === source.material);
  return layout(
    "box",
    paragraph(
      sentences(
        said("screen.published.left_out-event"),
        together(when === null ? said("screen.published.no-date") : worldTime(when), called(": "), written(what)),
      ),
    ),
    // The edition says of one with neither a title nor an address that it has no title.
    small(
      held === undefined
        ? said("screen.published.a-document")
        : held.title === null && !held.origin
          ? said("screen.published.untitled")
          : materialCalled(held),
    ),
  );
}

/** All of it, in the order of the edition; `null` where the case says nothing of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function leftOutStated(facts: Facts | null, named: Named): View | null {
  const left = facts?.leftOut ?? null;
  if (facts === null || left === null) return null;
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
        const act = facts.determinations?.[at];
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
      ...left.ends.map((one) => endSaid(facts, named, one)),
      left.others ? paragraph(said("screen.published.rule-left_out_others")) : null,
      ...left.events.map((one) => eventSaid(facts, one)),
      ...left.suggestions.map((one) => asideSaid(named, one)),
      left.othersAside ? paragraph(said("screen.published.left_out-others_aside")) : null,
    ),
  );
}

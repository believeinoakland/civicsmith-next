// What the owners alone are told of what bears on a question of the case and the case leaves out: what was once connected
// against a claim of it, which the case says, or in support of one, which it doesn't; and what shows that a cited duty's
// law had ended. Each with the way in.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { LeftOutThing } from "@civicsmith/slice-case-document";
import {
  day,
  fold,
  layout,
  thing as named,
  type Phrase,
  row,
  said,
  strong,
  subsection,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { isDocument } from "./against-seen.ts";
import { calculationNamed } from "./case-needs.ts";
import { findingHere, questionHere } from "./case-seen.ts";
import { type CeremonyView, materialNamed, noticesIn, which } from "./ceremony-seen.ts";
import { thingCalled } from "./left-out-stated.ts";
import { isOwner, line, sentences, small, way } from "./parts.ts";

type Left = Extract<CaseNotice, { readonly notice: "evidence_left_out" | "support_left_out" }>;
type Ended = Extract<CaseNotice, { readonly notice: "duty_ended" }>;
const isLeft = (one: CaseNotice): one is Left =>
  one.notice === "evidence_left_out" || one.notice === "support_left_out";
/** That a cited duty's law ended, where what shows it isn't in the case. */
const isEndLeft = (one: CaseNotice): one is Ended => one.notice === "duty_ended" && one.stated !== "shown";
export const isOfLeftOut = (one: CaseNotice): boolean => isLeft(one) || isEndLeft(one);

const FROM: Readonly<Record<Left["from"], Phrase>> = {
  basis: "screen.publish.left-from-basis",
  version: "screen.publish.left-from-version",
  withdrawn: "screen.publish.left-from-withdrawn",
  held_without: "screen.publish.left-from-held-without",
};

/** The thing by the name that the case has or would have for it, else by its own page. */
function thingHere(view: CeremonyView, { thing, of }: Pick<Left, "thing" | "of">): View {
  if (thing !== null) return thingCalled(thing as LeftOutThing);
  const id = String(of);
  if (isDocument(id)) return materialNamed(view, id);
  if (id.startsWith("INQ-")) return questionHere(view, id);
  if (id.startsWith("CALC-")) return calculationNamed(id);
  const name = said(id.startsWith("STD-") ? "screen.question.a-rule" : "screen.publish.against-thing");
  return id.startsWith("STD-") ? named({ kind: "norm", id, name, card: [name] }) : name;
}
const toQuestion = (view: CeremonyView, finding: string, words: Phrase): View =>
  small(way(`/app/question/${encodeURIComponent(finding)}/${encodeURIComponent(which(view).project)}`, words));
const leftRow = (view: CeremonyView, one: Left, at: number): View =>
  row({
    key: `${one.notice}-${at}`,
    mark: withIcon("sever"),
    words: strong(thingHere(view, one)),
    beneath: line(findingHere(view, String(one.finding)), said(FROM[one.from])),
    says: layout(
      "stack",
      one.notice === "support_left_out"
        ? one.thing === null
          ? small(said("screen.publish.support-not-named"))
          : null
        : small(said(one.named ? "screen.publish.left-named" : "screen.publish.left-unnamed")),
      toQuestion(view, String(one.finding), "screen.publish.left-way"),
    ),
  });

/** What an owner is told of a cited duty whose law or order ended first: its last day, what shows that, what the case says
 *  of it, and how what shows it is brought in. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export const endedSaid = (view: CeremonyView, one: Ended): View =>
  layout(
    "stack",
    small(
      line(
        said({ key: "screen.published.leg-of", values: { n: one.leg + 1 } }),
        sentences(said(one.exact ? "screen.publish.ended-last" : "screen.publish.ended-latest"), day(one.lastDay)),
        one.of === null
          ? said("screen.publish.ended-unshown")
          : sentences(said("screen.publish.ended-shown"), thingHere(view, { thing: one.thing, of: one.of })),
      ),
    ),
    small(said(codeWord("case-checks", one.stated))),
    one.stated === "shown" || one.of === null
      ? null
      : toQuestion(view, String(one.finding), "screen.publish.ended-way"),
  );
const endedRow = (view: CeremonyView, one: Ended, at: number): View =>
  row({
    key: `${one.notice}-${at}`,
    mark: withIcon("sever"),
    words: findingHere(view, String(one.finding)),
    says: endedSaid(view, one),
  });

/** Each kind, told apart; what supports a claim folded, since a question with many accounts may have a long list of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export function leftOutTold(view: CeremonyView): View | null {
  const told = isOwner(view) ? (noticesIn(view) ?? []) : [];
  const [all, ends] = [told.filter(isLeft), told.filter(isEndLeft)];
  if (all.length + ends.length === 0) return null;
  const against = all.filter(({ notice }) => notice === "evidence_left_out");
  const support = all.filter(({ notice }) => notice === "support_left_out");
  return subsection(
    "screen.publish.left-owners",
    layout(
      "stack",
      against.length === 0
        ? null
        : layout(
            "stack",
            small(said(codeWord("case-checks.notice", "evidence_left_out"))),
            layout("sheet", ...against.map((one, at) => leftRow(view, one, at))),
          ),
      ends.length === 0
        ? null
        : layout(
            "stack",
            small(said(codeWord("case-checks.notice", "duty_ended"))),
            layout("sheet", ...ends.map((one, at) => endedRow(view, one, at))),
          ),
      support.length === 0
        ? null
        : fold(
            "support-left-out",
            { key: "screen.publish.support-left", values: { count: support.length } },
            layout(
              "stack",
              small(said(codeWord("case-checks.notice", "support_left_out"))),
              layout("sheet", ...support.map((one, at) => leftRow(view, one, at))),
            ),
          ),
    ),
  );
}

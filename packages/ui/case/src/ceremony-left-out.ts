// What the owners alone are told of what was once connected to a question of the case and the case leaves out: against a
// claim of it, which the case says; and in support of one, which it doesn't. Each with how it left, and the way back in.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { LeftOutThing } from "@civicsmith/slice-case-document";
import {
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
import { isOwner, line, small, way } from "./parts.ts";

type Left = Extract<CaseNotice, { readonly notice: "evidence_left_out" | "support_left_out" }>;
export const isOfLeftOut = (one: CaseNotice): one is Left =>
  one.notice === "evidence_left_out" || one.notice === "support_left_out";

const FROM: Readonly<Record<Left["from"], Phrase>> = {
  basis: "screen.publish.left-from-basis",
  version: "screen.publish.left-from-version",
  withdrawn: "screen.publish.left-from-withdrawn",
  held_without: "screen.publish.left-from-held-without",
};

/** The thing by the name that the case has or would have for it, else by its own page. */
function thingHere(view: CeremonyView, { thing, of }: Left): View {
  if (thing !== null) return thingCalled(thing as LeftOutThing);
  const id = String(of);
  if (isDocument(id)) return materialNamed(view, id);
  if (id.startsWith("INQ-")) return questionHere(view, id);
  if (id.startsWith("CALC-")) return calculationNamed(id);
  const name = said(id.startsWith("STD-") ? "screen.question.a-rule" : "screen.publish.against-thing");
  return id.startsWith("STD-") ? named({ kind: "norm", id, name, card: [name] }) : name;
}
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
      small(
        way(
          `/app/question/${encodeURIComponent(String(one.finding))}/${encodeURIComponent(which(view).project)}`,
          "screen.publish.left-way",
        ),
      ),
    ),
  });

/** Both kinds, told apart; the second folded, since a question with many accounts may have a long list of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export function leftOutTold(view: CeremonyView): View | null {
  const all = isOwner(view) ? (noticesIn(view) ?? []).filter(isOfLeftOut) : [];
  if (all.length === 0) return null;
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

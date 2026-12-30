// What the record holds against the claims of a draft: what is connected to each finding as cutting against it, for whoever
// may see that; and for an owner what of it the case leaves out, withdrawn since too, and the way to what an AI suggested.

import { codeWord } from "@civicsmith/edge-words";
import { layout, row, said, section, state, strong, tag, type View, withIcon } from "@civicsmith/ui-shell";
import { legNamed } from "./case-citing.ts";
import {
  type CaseView,
  chosenOf,
  type Draft,
  draftOf,
  FINDINGS,
  findingHere,
  isChecked,
  type Leg,
  projectOf,
  type Question,
} from "./case-seen.ts";
import { leftRow } from "./ceremony-left-out.ts";
import { asked, at, byAndWhen, isUnread, line, note, small, valueIn, way } from "./parts.ts";

const legSaid = (view: CaseView, leg: Leg): View =>
  row({
    key: `against-${leg.leg}`,
    mark: withIcon("sever"),
    words: strong(legNamed(view, leg)),
    beneath: line(
      leg.by.by === "member" ? byAndWhen(leg.by.member, leg.at) : said("screen.case.cited-by-machine"),
      leg.hunch ? tag("screen.document.a-hunch", { as: "attention" }) : null,
    ),
  });
/** What is connected to one finding as cutting against it. That something is out of the reader's sight is said wherever it
 *  is so, whatever it is, and never that it is against the finding. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function connected(view: CaseView, { basis }: Question): View {
  const against = basis.legs.filter(({ role }) => role === "cuts_against");
  return layout(
    "stack",
    against.length === 0
      ? note("screen.case.against-nothing")
      : layout("sheet", ...against.map((leg) => legSaid(view, leg))),
    basis.withheld ? small(said("screen.projects.some-withheld")) : null,
  );
}

/** What an owner alone is told: what was once connected against a claim and the case leaves out, by the check of the case as
 *  it would be signed now; and where suggestions are decided on, said alike whether any waits or not. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:m3nb22 — A count is a disclosure
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function forOwners(view: CaseView, draft: Draft): View | null {
  if (!isChecked(view, draft)) return null;
  const { check } = view.readings;
  const checked = valueIn(check)?.given;
  const left = (checked?.notices ?? []).flatMap((one) => (one.notice === "evidence_left_out" ? [one] : []));
  // Where the findings couldn't be read, the check tells of nothing left out against them.
  const isUntold = checked?.wants.some((one) => one.want === "readable" && one.part === "chain") ?? isUnread(check);
  return layout(
    "stack",
    left.length === 0
      ? null
      : layout(
          "stack",
          small(said(codeWord("case-checks.notice", "evidence_left_out"))),
          layout("sheet", ...left.map((one, place) => leftRow(view, one, place))),
        ),
    isUntold ? small(said("screen.case.against-unread")) : null,
    small(said("screen.case.against-suggested")),
    layout("links", way(at("publish", projectOf(view.address), draftOf(view.address) ?? ""), "screen.publish.against")),
  );
}

/** By finding, of those the reader may see. */
// canon:1xppq4 — Case
export function heldAgainst(view: CaseView, draft: Draft): View | null {
  const chosen = chosenOf(draft);
  if (chosen.length === 0) return null;
  return section(
    "screen.case.against",
    layout(
      "stack",
      state(asked(view.readings.questions), ({ each }) =>
        each.map((one, place) =>
          layout(
            "stack",
            strong(findingHere(view, chosen[place] ?? "")),
            state(one, ({ given }) => connected(view, given)),
          ),
        ),
      ),
      chosen.length > FINDINGS ? small(said({ key: "screen.case.cited-more", values: { count: FINDINGS } })) : null,
      forOwners(view, draft),
    ),
    { means: "screen.case.against-means" },
  );
}

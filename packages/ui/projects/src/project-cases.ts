// Project: its cases, each as ready as its own evidence says, and, for owners, what its published ones met since they
// were signed.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseReadiness } from "@civicsmith/slice-projects";
import {
  called,
  type LadderStep,
  ladder,
  layout,
  link,
  moment,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { line, sentences, turning } from "./parts.ts";
import { caseTitle, isOwner, type ProjectView, publicCase, questionKnown } from "./project-seen.ts";

/** A rung that rests on recorded evaluations: passed, failed, or not yet evaluated, which nothing else says. */
const evaluated = (step: "internally_checked" | "externally_compliant", how: CaseReadiness["internal"]): LadderStep => {
  const word = codeWord("projects", step);
  if (how === "not_yet_evaluated") return { word, state: "unjudged" };
  return { word, state: how === "passed" ? "reached" : "ahead", how: said(codeWord("projects", how)) };
};

/** The rungs of one case. A published one is distributed, whatever is being written for its next edition. */
// canon:dcwvjr — A work product's readiness
const rungs = ({ draft, internal, external, editions }: CaseReadiness): View =>
  ladder("readiness", [
    {
      word: codeWord("projects", "draft"),
      state: "reached",
      how: said(draft === null || editions > 0 ? "screen.project.case-was-draft" : "screen.project.case-is-draft"),
    },
    evaluated("internally_checked", internal),
    evaluated("externally_compliant", external),
    editions > 0
      ? {
          word: codeWord("projects", "distributed"),
          state: "reached",
          how: said({ key: "screen.project.case-editions", values: { count: editions } }),
        }
      : { word: codeWord("projects", "distributed"), state: "ahead", how: said("screen.project.case-unpublished") },
  ]);

const named = (view: ProjectView, one: CaseReadiness): View => {
  const title = caseTitle(view, one);
  const words = title === null ? said("screen.project.case-untitled") : called(title);
  return one.case === null ? words : link(publicCase(one.case), words);
};

// canon:wy6bqk — See where a project stands: its stage and its cases' readiness
export const cases = (view: ProjectView): View =>
  section(
    "screen.project.cases",
    state(view.readings.cases, ({ given: { cases: page, draftsUnread } }) =>
      together(
        page.items.length === 0
          ? layout("note", said(draftsUnread ? "screen.project.cases-none-published" : "screen.project.cases-none"))
          : layout(
              "sheet",
              ...page.items.map((one) =>
                row({
                  key: `${one.draft}-${one.case}`,
                  mark: withIcon(one.case === null ? "document" : "signed"),
                  words: strong(named(view, one)),
                  beneath: said(codeWord("projects", one.readiness)),
                  says: rungs(one),
                }),
              ),
            ),
        draftsUnread && page.items.length > 0 ? layout("small", said("screen.project.drafts-unread")) : null,
        page.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
        turning("cases", view.memory.casesOn, page.next, (casesOn) => view.remember({ casesOn })),
      ),
    ),
    { means: "screen.project.cases-means" },
  );

type Owed = Answer<"docketOwes">["items"][number];
const isSince = ({ owes }: Owed): boolean => owes === "contradiction" || owes === "late";

/** What would have to be said of a published case if it were signed today and the case doesn't say; the signed edition
 *  stays as it is. An owner alone is told. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export function metSince(view: ProjectView): View | null {
  const { cases: read } = view.readings;
  if (!isOwner(view) || read.is !== "read") return null;
  const shown = read.value.given.cases.items.filter((one) => one.case !== null);
  const all = read.value.each.flatMap((one, at) =>
    one.is === "read" ? [{ of: shown[at], owed: one.value.items.filter(isSince), told: one.value }] : [],
  );
  const untold = [...new Set(all.flatMap(({ told }) => told.untold))];
  const unread = read.value.each.some(({ is }) => is === "refused" || is === "unreached");
  if (all.every(({ owed }) => owed.length === 0) && untold.length === 0 && !unread) return null;
  return section(
    "screen.project.since",
    together(
      layout(
        "sheet",
        ...all.flatMap(({ of, owed }) =>
          owed.map((one, at) =>
            row({
              key: `${one.case}-${at}`,
              mark: withIcon("flagged"),
              words: sentences(
                strong(said(codeWord("docket-signing", one.owes))),
                of === undefined ? null : named(view, of),
              ),
              beneath: line(
                moment(one.since),
                "edition" in one && one.edition !== null
                  ? said({ key: "screen.project.since-edition", values: { number: one.edition } })
                  : null,
              ),
              says: together(
                one.owes === "contradiction" ? questionKnown(view, one.finding) : null,
                "mayBeDisclosed" in one && one.mayBeDisclosed
                  ? layout("small", said("screen.project.since-maybe-said"))
                  : null,
              ),
            }),
          ),
        ),
      ),
      ...untold.map((one) => layout("small", said(codeWord("docket-signing", one)))),
      unread ? layout("small", said("screen.project.since-unread")) : null,
      all.some(({ told }) => told.next !== null) ? layout("small", said("screen.project.since-more")) : null,
    ),
    { means: "screen.project.since-means" },
  );
}

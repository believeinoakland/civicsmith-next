// Project: its cases, each as ready as its own evidence says, and, for owners, what its published ones met since they
// were signed.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseReadiness } from "@civicsmith/slice-projects";
import {
  called,
  changed,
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
import { line, noneOf, sentences, turning } from "./parts.ts";
import { caseTitle, isIn, isOwner, type ProjectView, projectOf, publicCase, questionKnown } from "./project-seen.ts";

/** A rung that rests on recorded evaluations: passed, failed, or not yet evaluated, which nothing else says. */
const evaluated = (step: "internally_checked" | "externally_compliant", how: CaseReadiness["internal"]): LadderStep => {
  const word = codeWord("projects", step);
  if (how === "not_yet_evaluated") return { word, state: "unjudged" };
  return { word, state: how === "passed" ? "reached" : "ahead", how: said(codeWord("projects", how)) };
};

/** The addresses of `ui/case`'s screens about a project's cases (its contract states them). */
export const caseAt = (project: string, draft?: string): string =>
  ["/app/case", project, ...(draft === undefined ? [] : [draft])]
    .map((one, at) => (at === 0 ? one : encodeURIComponent(one)))
    .join("/");
const reviewAt = (project: string, draft: string): string =>
  `/app/review-copy/${encodeURIComponent(project)}/${encodeURIComponent(draft)}`;
const publishAt = (project: string, draft: string): string =>
  `/app/publish/${encodeURIComponent(project)}/${encodeURIComponent(draft)}`;

const docketOf = (of: string): string => `/app/docket/${encodeURIComponent(of)}`;

/** Where a case is worked on, for whoever takes part: its draft, the copy a reader outside is shown, and publishing it;
 *  and the docket of a published one, for every reader. */
const waysTo = (view: ProjectView, { draft, case: of }: CaseReadiness): View | null => {
  const project = projectOf(view.address);
  const own = draft === null || !isIn(view) ? null : String(draft);
  return own === null && of === null
    ? null
    : layout(
        "links",
        own === null ? null : link(caseAt(project, own), said("screen.project.case-open")),
        own === null ? null : link(reviewAt(project, own), said("screen.project.case-review")),
        own === null ? null : link(publishAt(project, own), said("screen.project.case-publish")),
        of === null ? null : link(docketOf(of), said("screen.project.case-docket")),
      );
};

/** That each published edition of a case was withdrawn, or which of them were; nothing where none was. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const withdrawnOf = (one: CaseReadiness): View | null => {
  const numbers = one.withdrawn ?? [];
  if (numbers.length === 0) return null;
  if (isWithdrawn(one)) return changed("screen.project.case-withdrawn");
  const each = numbers.map((edition) => said({ key: "screen.published.edition", values: { edition } }));
  return sentences(changed("screen.project.case-withdrawn-some"), line(...each));
};
/** Whether a case was published and each edition of it withdrawn. */
export const isWithdrawn = ({ editions, withdrawn = [] }: CaseReadiness): boolean =>
  editions > 0 && withdrawn.length === editions;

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
          ? noneOf(draftsUnread ? "screen.project.cases-none-published" : "screen.project.cases-none", page.withheld)
          : layout(
              "sheet",
              ...page.items.map((one) =>
                row({
                  key: `${one.draft}-${one.case}`,
                  mark: withIcon(one.case === null ? "document" : "signed"),
                  words: strong(named(view, one)),
                  beneath: line(said(codeWord("projects", one.readiness)), withdrawnOf(one)),
                  says: together(rungs(one), waysTo(view, one)),
                }),
              ),
            ),
        draftsUnread && (page.items.length > 0 || page.withheld)
          ? layout("small", said("screen.project.drafts-unread"))
          : null,
        page.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
        turning("cases", view.memory.casesOn, page.next, (casesOn) => view.remember({ casesOn })),
        isIn(view)
          ? layout(
              "links",
              link(caseAt(projectOf(view.address)), withIcon("case", said("screen.project.case-prepare"))),
            )
          : null,
      ),
    ),
    { means: "screen.project.cases-means" },
  );

type Owed = Answer<"docketOwes">["items"][number];
/** Whether the record bears out again what an edition states, and an entry on the docket says otherwise. */
const isBorneOut = (one: Owed): boolean => one.owes === "late" && one.late.stated?.reads === "borne_out";
const isSince = (one: Owed): boolean => one.owes === "contradiction" || (one.owes === "late" && !isBorneOut(one));

/** The entries on the dockets of published cases that the record no longer bears out, for an owner to put right: nothing is
 *  missing from the case there, so it stands apart from what was met since. What couldn't be read is said there. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function entriesUntrue(view: ProjectView): View | null {
  const { cases: read } = view.readings;
  if (!isOwner(view) || read.is !== "read") return null;
  const shown = read.value.given.cases.items.filter((one) => one.case !== null);
  const rows = read.value.each.flatMap((one, at) => {
    const of = shown[at];
    if (one.is !== "read" || of === undefined) return [];
    return one.value.items.flatMap((owed) =>
      owed.owes === "late" && isBorneOut(owed)
        ? [
            row({
              key: `${owed.case}-${owed.late.key}`,
              mark: withIcon("flagged"),
              words: strong(named(view, of)),
              beneath: line(
                moment(owed.since),
                owed.entry === undefined
                  ? null
                  : said({ key: "screen.project.entry-untrue-number", values: { number: owed.entry } }),
                said({ key: "screen.project.since-edition", values: { number: owed.edition } }),
              ),
              says: link(docketOf(owed.case), said("screen.project.case-docket")),
            }),
          ]
        : [],
    );
  });
  return rows.length === 0
    ? null
    : section("screen.project.entry-untrue", layout("sheet", ...rows), { means: "screen.project.entry-untrue-means" });
}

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
  const hasMore = all.some(({ told }) => told.next !== null);
  if (all.every(({ owed }) => owed.length === 0) && untold.length === 0 && !unread && !hasMore) return null;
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
      hasMore ? layout("small", said("screen.project.since-more")) : null,
    ),
    { means: "screen.project.since-means" },
  );
}

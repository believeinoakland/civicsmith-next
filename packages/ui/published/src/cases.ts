// The published cases, listed.

import type { CasesPage } from "@civicsmith/slice-public-read";
import {
  called,
  changed,
  empty,
  heading,
  identifier,
  layout,
  link,
  look,
  moment,
  row,
  type Screen,
  said,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { AT, caseAddress } from "./addresses.ts";
import { withheldBy } from "./facts.ts";
import { OPS } from "./ops.ts";
import { line, PAGE, pageAt, type Turned, turning } from "./parts.ts";

type Listed = CasesPage["cases"][number];

/** A case by its title; by its number where that is withheld, or its newest edition was deleted. */
const listed = ({ case: id, title, newest, publishedAt, standing, firstReliedOn }: Listed): View =>
  row({
    key: id,
    mark: withIcon("case"),
    words: strong(link(caseAddress(id), title === null ? identifier(id) : called(title))),
    beneath: [
      line(said({ key: "screen.published.edition", values: { edition: newest } }), moment(publishedAt)),
      // canon:jz05sp — Change weighs as much as state
      standing.deletedBy !== null
        ? changed("screen.front.case-deleted")
        : standing.withdrawn
          ? changed("screen.front.case-withdrawn")
          : null,
    ],
    says:
      firstReliedOn === null
        ? null
        : typeof firstReliedOn === "string"
          ? called(firstReliedOn)
          : withheldBy(firstReliedOn.withheld),
  });

export const publishedCases: Screen<{ readonly cases: CasesPage }, { readonly turned: Turned }> = {
  id: "cases",
  at: AT.cases,
  frame: "published",
  title: "screen.cases.title",
  memory: { turned: [] },
  asks: (_, { turned }) => ({
    cases: look(OPS.listCases, { project: null, after: pageAt(turned), limit: PAGE }),
  }),
  draw: ({ readings, memory, remember }) =>
    together(
      heading("screen.cases.purpose", "screen.cases.title", said("screen.cases.lede")),
      state(
        readings.cases,
        ({ cases, next }) =>
          together(
            layout("sheet", ...cases.map(listed)),
            turning(memory.turned, next, (turned) => remember({ turned })),
          ),
        { none: ({ cases }) => cases.length === 0, empty: empty("screen.front.published-none") },
      ),
    ),
};

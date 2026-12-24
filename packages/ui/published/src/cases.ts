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
  moment,
  type PathStep,
  type Reading,
  row,
  said,
  screenAddress,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { AT, caseAddress } from "./addresses.ts";
import { withheldBy } from "./facts.ts";
import { line, type Turned, turning } from "./parts.ts";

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

/** The way back to the list, in the path of a case. */
export const toCases: PathStep = { words: said("screen.cases.title"), to: screenAddress(AT.case) };

/** Every published case, the most recently published first. */
export const casesOf = (reading: Reading<CasesPage>, turned: Turned, turn: (to: Turned) => void): View =>
  together(
    heading("screen.cases.purpose", "screen.cases.title", said("screen.cases.lede")),
    state(reading, ({ cases, next }) => together(layout("sheet", ...cases.map(listed)), turning(turned, next, turn)), {
      none: ({ cases }) => cases.length === 0,
      empty: empty("screen.front.published-none"),
    }),
  );

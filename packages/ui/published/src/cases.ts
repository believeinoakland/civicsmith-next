// The published cases, listed.

import { codeWord } from "@civicsmith/edge-words";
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
  paragraph,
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
import {
  identityOf,
  lacksDocument,
  line,
  matterStake,
  mayLack,
  type Turned,
  teamStake,
  titleOrder,
  turning,
} from "./parts.ts";

type Listed = CasesPage["cases"][number];

/** A case by its title; by its number where an order withholds that, which is said, or its newest edition was deleted. */
// canon:5c6yd3 — Published cases
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
const listed = ({
  case: id,
  title,
  newest,
  publishedAt,
  standing,
  firstReliedOn,
  matterStake: stake,
  laterMissing,
}: Listed): View => {
  const order = title === null && standing.deletedBy === null ? titleOrder(standing) : null;
  return row({
    key: id,
    mark: withIcon("case"),
    words: [
      strong(link(caseAddress(id), title === null ? identifier(id) : called(title))),
      order === null ? null : together(called(" "), withheldBy(order)),
    ],
    beneath: [
      line(said({ key: "screen.published.edition", values: { edition: newest } }), moment(publishedAt)),
      // canon:jz05sp — Change weighs as much as state
      standing.deletedBy !== null
        ? changed("screen.front.case-deleted")
        : standing.withdrawn
          ? changed("screen.front.case-withdrawn")
          : null,
      standing.withheld.length === 0 ? null : changed(codeWord("public-docket", "ordered")),
      lacksDocument(standing) ? changed(codeWord("public-docket", "document_deleted")) : null,
      mayLack(laterMissing),
    ],
    says: together(
      firstReliedOn === null
        ? null
        : paragraph(typeof firstReliedOn === "string" ? called(firstReliedOn) : withheldBy(firstReliedOn.withheld)),
      layout("small", matterStake(stake)),
    ),
  });
};

/** The way back to the list, in the path of a case. */
export const toCases: PathStep = { words: said("screen.cases.title"), to: screenAddress(AT.case) };

/** Every published case, the most recently published first, with whose they are and what the team has at stake. */
// canon:5c6yd3 — Published cases
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const casesOf = (reading: Reading<CasesPage>, turned: Turned, turn: (to: Turned) => void): View =>
  together(
    heading("screen.cases.purpose", "screen.cases.title", said("screen.cases.lede")),
    state(
      reading,
      ({ cases, next, identity }) =>
        together(
          layout("explain", identityOf(identity), called(". "), teamStake(identity)),
          layout("sheet", ...cases.map(listed)),
          turning(turned, next, turn),
        ),
      {
        none: ({ cases }) => cases.length === 0,
        empty: empty("screen.front.published-none"),
      },
    ),
  );

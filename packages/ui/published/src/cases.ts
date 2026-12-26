// The published cases, listed.

import { codeWord } from "@civicsmith/edge-words";
import type { CasesPage } from "@civicsmith/slice-public-read";
import {
  called,
  changed,
  empty,
  heading,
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
import { identityOf, lacksDocument, line, matterStake, mayLack, type Turned, teamStake, turning } from "./parts.ts";

type Listed = CasesPage["cases"][number];

/** A case by its title, with what has become of its newest edition and the first finding that relies on. */
// canon:5c6yd3 — Published cases
const listed = ({
  case: id,
  title,
  newest,
  publishedAt,
  standing,
  firstReliedOn,
  matterStake: stake,
  laterMissing,
}: Listed): View =>
  row({
    key: id,
    mark: withIcon("case"),
    words: strong(link(caseAddress(id), called(title))),
    beneath: [
      line(said({ key: "screen.published.edition", values: { edition: newest } }), moment(publishedAt)),
      // canon:jz05sp — Change weighs as much as state
      standing.withdrawn ? changed("screen.front.case-withdrawn") : null,
      lacksDocument(standing) ? changed(codeWord("public-docket", "document_deleted")) : null,
      mayLack(laterMissing),
    ],
    says: together(
      firstReliedOn === null ? null : paragraph(called(firstReliedOn)),
      layout("small", matterStake(stake)),
    ),
  });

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

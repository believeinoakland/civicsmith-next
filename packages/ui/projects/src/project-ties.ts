// Project: the ties that members told it of, each as its member chose to be named.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  layout,
  moment,
  type Phrase,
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
import { line, space, subjectAmong } from "./parts.ts";
import { isIn, type ProjectView } from "./project-seen.ts";

type Tie = Answer<"disclosedTies">[number];

/** Who is said to have it: no more than its member chose. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
const whose = ({ shownAs }: Tie): View =>
  "member" in shownAs
    ? called(shownAs.member)
    : "cover" in shownAs
      ? called(shownAs.cover)
      : said("team" in shownAs ? "screen.project.tie-of-team" : "screen.project.tie-of-project");
/** What the tie is, as it is said of somebody else. */
const kindOf = ({ kind }: Tie): Phrase =>
  kind === "holds"
    ? "screen.project.tie-work"
    : kind === "related_to"
      ? "screen.project.tie-close"
      : codeWord("organisations", kind);

const tieRow = (one: Tie, at: number, names: Answer<"labelsOf">): View =>
  row({
    key: `tie-${at}`,
    mark: withIcon(one.kind === "related_to" ? "subject" : "group"),
    words: line(
      strong(said(kindOf(one))),
      one.capacity === null ? null : said(codeWord("organisations", one.capacity)),
      subjectAmong(names, one.entity),
    ),
    beneath: line(together(said("screen.project.tie-told-by"), space, whose(one)), moment(one.at)),
    says:
      one.withdrawn === null
        ? null
        : layout("small", said("screen.project.tie-taken-back"), space, moment(one.withdrawn)),
  });

/** The ties told to the project, for those in it; nothing where none was, since nobody learns here who has one that they
 *  kept to themself. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function tiesTold(view: ProjectView): View | null {
  const { ties } = view.readings;
  if (!isIn(view) || ties.is === "waiting" || (ties.is === "read" && ties.value.given.length === 0)) return null;
  return section(
    "screen.project.ties",
    state(ties, ({ given, each: [names] }) =>
      layout("sheet", ...given.map((one, at) => tieRow(one, at, names?.is === "read" ? names.value : []))),
    ),
    { means: "screen.project.ties-means" },
  );
}

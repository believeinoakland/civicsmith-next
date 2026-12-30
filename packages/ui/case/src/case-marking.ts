// How the parts of a case are marked, as fact or as somebody's own: what seems to be marked wrongly, and the word of the
// owner who prepares the case that it is right.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import { act, layout, list, said, type View, written } from "@civicsmith/ui-shell";
import { type CaseView, draftOf, projectOf } from "./case-seen.ts";
import { OPS } from "./ops.ts";
import { line, sentences, small, told } from "./parts.ts";

type Marking = Extract<CaseWant, { readonly want: "marking_confirmed" }>;
const markedAs = (as: Marking["seems"][number]["as"]) =>
  as === "comment" ? codeWord("case-judging", as) : codeWord("case-document", as);

/** What an owner reads before they confirm it, and the act. That no list finds every claim is said beside it. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
export const marking = (view: CaseView, { seems, shown }: Marking): View =>
  layout(
    "stack",
    small(said("screen.case.marking-say")),
    seems.length === 0 ? null : small(said("screen.case.marking-seems")),
    seems.length === 0
      ? null
      : list(
          seems.map(({ as, says, why }) =>
            layout(
              "stack",
              line(said(markedAs(as)), written(says)),
              small(sentences(...why.map((one) => said(codeWord("case-judging.seems", one))))),
            ),
          ),
        ),
    small(said("screen.case.marking-misses")),
    layout(
      "acts",
      act(OPS.acknowledgeForCase, {
        key: "marking",
        label: "screen.case.marking-right",
        reason: "none",
        args: () => ({
          ...{ project: projectOf(view.address), draft: draftOf(view.address) ?? "" },
          ...{ shown, of: { marking: true as const } },
        }),
        ...told(view, OPS.acknowledgeForCase),
      }),
    ),
  );

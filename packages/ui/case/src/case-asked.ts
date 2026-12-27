// Case, as somebody meets it who is asked how a case would name them. They may take no part in the project, so nothing is
// told of it: not which it is, nor what the case is about.

import { codeWord } from "@civicsmith/edge-words";
import {
  heading,
  layout,
  moment,
  paragraph,
  refusal,
  said,
  section,
  state,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { choosing, contribution, forgetting } from "./case-credits.ts";
import { type CaseView, projectOf } from "./case-seen.ts";
import { OPS } from "./ops.ts";
import { asked, courtOver, docketOf, documentAmong, line, publicCase, sentences, small, way } from "./parts.ts";

/** What stands at an address that names neither a project nor a draft: where that thing is, if it is a published case, and
 *  the way to the member's projects. */
export const elsewhere = (id: string): View =>
  together(
    heading("screen.case.purpose", "screen.case.title"),
    layout("note", said("screen.case.names-another")),
    layout(
      "links",
      ...(id.startsWith("CASE-")
        ? [way(publicCase(id), "screen.publish.open-public"), way(docketOf(id), "screen.case.to-docket")]
        : []),
      way("/app/projects", "screen.case.to-projects"),
    ),
  );

/** What one member is asked, and their choice. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function whatIsAsked(view: CaseView): View {
  const read = asked(view.readings.named);
  const on = { ask: projectOf(view.address) };
  return together(
    heading("screen.case.named-purpose", "screen.case.named-title"),
    read.is === "refused"
      ? refusal({ refusal: read.refusal, op: read.op })
      : state(read, ({ given, each }) => {
          const { for: what, at, chosen, open, sayKnows } = given;
          const document = typeof what === "object" && "attested" in what ? what.attested : null;
          return [
            layout("note", said("screen.case.named-say")),
            layout(
              "box",
              paragraph(
                strong(
                  document === null
                    ? contribution(view, what)
                    : sentences(said("screen.case.credit-word-for"), documentAmong(each, document)),
                ),
              ),
              small(sentences(said("screen.case.credit-asked-on"), moment(at))),
              small(
                chosen === null
                  ? said("screen.case.named-none")
                  : line(
                      sentences(said("screen.case.named-now"), said(codeWord("basis", chosen.level))),
                      moment(chosen.at),
                    ),
              ),
            ),
            open ? null : layout("note", said("screen.case.named-closed")),
            open
              ? section(
                  "screen.case.credit-choose",
                  layout("stack", courtOver(view, OPS.chooseCredit), choosing(view, on, "asked", what)),
                )
              : null,
            sayKnows && document !== null
              ? layout("note", sentences(said("screen.case.named-knows"), documentAmong(each, document)))
              : null,
            chosen === null ? null : forgetting(view, on, "asked"),
          ];
        }),
  );
}

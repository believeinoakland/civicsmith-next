// How the parts of a case are marked, as fact or as somebody's own: all that is marked as something else than fact, then
// what seems to be marked wrongly, of which the owner who prepares the case says that it is right or changes it; and their
// word on the whole.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import {
  act,
  field,
  form,
  layout,
  type Phrase,
  row,
  said,
  section,
  subsection,
  tag,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Draft, isOpenTo } from "./case-seen.ts";
import { placeOfText } from "./case-statements.ts";
import { type CeremonyView, checkedIn, noticesIn, theirsIn, which } from "./ceremony-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  at,
  formDone,
  formOf,
  isOwner,
  line,
  missing,
  note,
  sentences,
  small,
  told,
  unreadSaid,
  way,
} from "./parts.ts";

type Marking = Extract<CaseWant, { readonly want: "marking_confirmed" }>;
type Marked = Marking["own"][number];
type As = Marked["as"];
const markedAs = (as: As): Phrase => (as === "comment" ? codeWord("case-judging", as) : codeWord("case-document", as));
const RIGHT: Readonly<Record<As, Phrase>> = {
  fact: "screen.publish.marking-is-fact",
  opinion: "screen.publish.marking-is-opinion",
  question: "screen.publish.marking-is-question",
  own_reason: "screen.publish.marking-is-own_reason",
  comment: "screen.publish.marking-is-comment",
};

/** One text by its words, how it is marked and where it stands, as far as that has a name. */
const text = ({ at: path, as, says }: Marked, more: { readonly key: string; readonly says?: View }): View => {
  const place = placeOfText(path);
  return row({
    ...more,
    mark: withIcon(as === "comment" ? "testimony" : "document"),
    words: written(says),
    beneath: line(tag(markedAs(as)), place === null ? null : said(place)),
  });
};

/** Where one is changed: in the draft; or, of what a reviewer said, whether the case carries it. */
const changing = (view: CeremonyView, as: As): View => {
  const { project, draft } = which(view);
  return as === "comment"
    ? small(way(at("review-copy", project, draft), "screen.publish.marking-comment"))
    : small(way(at("case", project, draft), "screen.publish.marking-change"));
};

function confirming(view: CeremonyView, { own, seems, shown }: Marking): View {
  const of = formOf(view, "marking");
  // A tick is of the case as it was read: once its words move, what is ticked is asked for anew.
  const name = (nth: number): string => `${of}-${shown}-${nth}`;
  const plain = own.filter((one) => !seems.some((each) => each.at === one.at));
  return form(
    note("screen.publish.marking-say"),
    plain.length === 0
      ? null
      : subsection(
          "screen.publish.marking-own",
          layout("sheet", ...plain.map((one) => text(one, { key: `own-${one.at}` }))),
        ),
    seems.length === 0
      ? null
      : subsection(
          "screen.publish.marking-seems",
          layout(
            "sheet",
            ...seems.map((one, nth) =>
              text(one, {
                key: `seems-${one.at}`,
                says: layout(
                  "stack",
                  small(sentences(...one.why.map((why) => said(codeWord("case-judging.seems", why))))),
                  field({
                    name: name(nth),
                    label: "screen.publish.marking-right-ask",
                    takes: { any: [{ value: "right", words: said(RIGHT[one.as]) }] },
                    choices: "plain",
                  }),
                  changing(view, one.as),
                ),
              }),
            ),
          ),
        ),
    small(said("screen.publish.marking-rest")),
    small(said("screen.publish.marking-misses")),
    layout(
      "acts",
      act(OPS.acknowledgeForCase, {
        key: "marking",
        label: "screen.publish.marking-right",
        reason: "none",
        args: ({ ticked }) =>
          seems.every((_, nth) => ticked(name(nth)).includes("right"))
            ? { ...which(view), shown, of: { marking: true as const } }
            : missing("screen.publish.marking-needed"),
        ...told(view, OPS.acknowledgeForCase),
        then: () => view.remember(formDone(view, "marking")),
      }),
    ),
  );
}

/** What an owner who agrees to another's case is shown of its marking: that whoever prepared it has confirmed it, and what
 *  seemed to be marked wrongly as they did. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
function theirs(view: CeremonyView): View {
  const notices = noticesIn(view);
  if (notices === null) return unreadSaid(asked(view.readings.check)) ?? note("screen.publish.marking-theirs");
  const seems = notices.flatMap((one) => (one.notice === "marking_seems" ? one.seems : []));
  return layout(
    "stack",
    note("screen.publish.marking-theirs"),
    seems.length === 0
      ? small(said("screen.publish.marking-seems-none"))
      : subsection(
          "screen.publish.marking-seems",
          layout(
            "sheet",
            ...seems.map((one) =>
              text(one, {
                key: `seems-${one.at}`,
                says: small(sentences(...one.why.map((why) => said(codeWord("case-judging.seems", why))))),
              }),
            ),
          ),
        ),
    small(said("screen.publish.marking-misses")),
  );
}

const MEANS = { means: "screen.publish.marking-means" } as const;
/** It is asked once nothing else keeps the case from having its whole text, and of whoever prepares it alone. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
// canon:cg6zej — Publication ceremony
export function marking(view: CeremonyView, draft: Draft): View | null {
  if (!isOwner(view) || !isOpenTo(view, draft)) return null;
  if (theirsIn(view) !== null) return section("screen.publish.marking", theirs(view), MEANS);
  const checked = checkedIn(view);
  const want = checked?.wants.find((one) => one.want === "marking_confirmed");
  return section(
    "screen.publish.marking",
    checked === null
      ? (unreadSaid(asked(view.readings.check)) ?? note("screen.publish.marking-later"))
      : want === undefined
        ? note(checked.wants.length === 0 ? "screen.publish.marking-done" : "screen.publish.marking-later")
        : confirming(view, want),
    MEANS,
  );
}

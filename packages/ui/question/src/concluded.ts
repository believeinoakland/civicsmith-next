// What was concluded: by the project the question was opened from, or, where it was opened as the team's, outside any
// project. It is shown as it was made, with what would overturn it and what its member answered of an office, and is
// taken back here. Beneath it stands all that the project decided on the question before.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  changed,
  fold,
  layout,
  moment,
  quiet,
  row,
  said,
  section,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, told } from "./acting.ts";
import { reopening } from "./changing.ts";
import { officeKept } from "./office.ts";
import { OPS } from "./ops.ts";
import { byWhom, line, space, valueIn } from "./parts.ts";
import {
  headKnown,
  knownOfVersion,
  type Naming,
  officeKeptIn,
  type Question,
  type QuestionView,
  type Stance,
  stanceIn,
  stoodOn,
} from "./seen.ts";
import { legNamed } from "./strength.ts";
import { labelsAsk, toldOf } from "./targets.ts";

type Own = NonNullable<Question["conclusion"]>;
type Projects = NonNullable<Stance["stance"]["conclusion"]>;

/** What would overturn a conclusion; that its member said nothing would; or that the words are gone, which is never
 *  taken for that. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
function overturns(falsifier: Own["falsifier"] | Projects["falsifier"], drafted: Own["drafted"]): View {
  if ("none" in falsifier)
    return together(
      said("screen.question.nothing-overturns"),
      space,
      byWhom(falsifier.acceptedBy, falsifier.acceptedAt),
    );
  return together(
    said("screen.question.overturns"),
    space,
    falsifier.stated === null
      ? "gone" in falsifier
        ? said(codeWord("project-stances", falsifier.gone))
        : null
      : written(`“${falsifier.stated}”`),
    drafted === null ? null : together(space, said("screen.question.drafted")),
  );
}

/** What its member answered when asked whether it is a finding against an office, with what the office and each leg it
 *  names are called. */
function ofOffice(view: QuestionView, question: Naming<Question>, conclusion: Own | Projects): View | null {
  const { address, memory, readings } = view;
  const project = address.within;
  const kept = conclusion.againstOffice;
  const each = project === null ? null : (valueIn(readings.stance)?.each ?? []);
  const version =
    each === null
      ? valueIn(valueIn(readings.ownConclusion)?.each[0])
      : (valueIn(stoodOn(each[0], "version"))?.version ?? null);
  const labels =
    each === null
      ? toldOf(headKnown(view, question), labelsAsk(officeKeptIn(kept)).key, "labels")?.labels
      : valueIn(stoodOn(each[4], "office"))?.labels;
  const id = question.given.question;
  const cited =
    version === null ? null : { basis: version.given.basis, known: knownOfVersion(version, id, memory.every, project) };
  return officeKept(kept, labels ?? [], (leg) =>
    cited === null ? said("screen.question.something-cited") : legNamed(cited, leg, id),
  );
}

/** Taking the project's conclusion back. The question's own is left standing. */
// canon:0cca4v — Withdraw a project's conclusion
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
const takingBack = (view: QuestionView, project: string, question: string, was: string): View =>
  act(OPS.withdrawConclusion, {
    args: ({ reason }) => ({ project, question, reason, was }),
    ...told(view, OPS.withdrawConclusion),
  });

type Entry = Stance["record"]["items"][number];
/** What an entry says beyond what was done: the member's words, or that they are gone. */
function entrySays(entry: Entry): View | null {
  const words = (one: { readonly words: string | null; readonly gone: string | null }): View =>
    one.words === null ? said(codeWord("project-stances", one.gone as "expunged")) : written(`“${one.words}”`);
  switch (entry.did) {
    case "concluded":
      return layout(
        "stack",
        layout("small", entry.claim === null ? said("screen.question.claim-removed") : written(`“${entry.claim}”`)),
        layout("small", overturns(entry.falsifier, entry.falsifierDrafted)),
      );
    case "looked_again":
      return layout("small", words(entry.note));
    case "withdrawn":
    case "set":
    case "stood_on":
      return layout("small", said("screen.question.reason"), space, words(entry.why));
    default:
      return null;
  }
}
/** What was done, in the words of what it came to where it could be one of several. */
const entryDid = (entry: Entry): View =>
  entry.did === "set"
    ? said(
        entry.to === "open"
          ? "screen.question.taken-up-here"
          : entry.to === "deferred"
            ? "screen.question.deferred-here"
            : entry.to === "dismissed"
              ? "screen.question.dismissed-here"
              : "screen.question.left-here",
      )
    : said(codeWord("project-stances.stance-entry.did", entry.did));

/** All that the project decided on the question, the newest first: each conclusion with its claim and what would overturn
 *  it, and what was taken back. */
// canon:vcecev — Question
export function decidedBefore(view: QuestionView): View | null {
  const stance = stanceIn(view);
  if (stance === null || stance.record.items.length === 0) return null;
  const { items, next, withheld } = stance.record;
  return fold(
    "decided",
    "screen.question.project-history",
    layout(
      "stack",
      layout(
        "sheet",
        ...items.map((entry) =>
          row({
            words: entryDid(entry),
            beneath: line(
              byWhom(entry.by, entry.at),
              "version" in entry && entry.version !== null
                ? together(said("screen.question.reading"), space, called(entry.version))
                : null,
            ),
            says: entrySays(entry),
          }),
        ),
      ),
      next === null ? null : layout("small", said("screen.question.project-history-more")),
      withheld ? layout("small", said("screen.question.project-history-withheld")) : null,
    ),
  );
}

/** A conclusion that stands, `null` where there is none. */
// canon:gt4ndz — Question and finding are one object
export function concluded(view: QuestionView, naming: Naming<Question>): View | null {
  const question = naming.given;
  const project = view.address.within;
  const own = project === null ? question.conclusion : null;
  const stance = stanceIn(view)?.stance ?? null;
  const theirs = stance?.conclusion ?? null;
  const conclusion = own ?? theirs;
  if (conclusion === null) return null;
  const drafted = own?.drafted ?? theirs?.falsifierDrafted ?? null;
  const comment = theirs?.comment ?? null;
  return section(
    "screen.question.concluded",
    layout(
      "sheet",
      row({
        key: "concluded",
        mark: withIcon("accepted", called("")),
        words: [
          strong(
            together(said("screen.question.concluded-by"), space, byWhom(conclusion.by, conclusion.at), called(": ")),
          ),
          conclusion.claim === null ? said("screen.question.claim-removed") : written(`“${conclusion.claim}”`),
        ],
        beneath: line(
          together(said("screen.question.reading"), space, called(conclusion.version)),
          own?.adopted === false ? said("screen.question.claim-changed") : null,
        ),
        says: layout(
          "stack",
          layout("small", overturns(conclusion.falsifier, drafted)),
          ofOffice(view, naming, conclusion),
          comment === null
            ? null
            : layout(
                "small",
                together(
                  said("screen.question.comment"),
                  space,
                  comment.words === null
                    ? said(codeWord("project-stances", comment.gone))
                    : written(`“${comment.words}”`),
                ),
                space,
                quiet(said("screen.question.comment-no-evidence")),
              ),
          ...(own?.conditions ?? []).flatMap(({ conditions }) =>
            conditions.map(({ what, since }) =>
              changed(codeWord("question-reading", what), since === null ? null : moment(since)),
            ),
          ),
          project === null || stance === null
            ? together(courtOver(view, OPS.reopenQuestion), reopening(view, question))
            : together(
                courtOver(view, OPS.withdrawConclusion),
                layout("acts", takingBack(view, project, question.question, stance.act)),
              ),
        ),
      }),
    ),
    {
      means: project === null ? "screen.question.concluded-means" : "screen.question.concluded-here-means",
    },
  );
}

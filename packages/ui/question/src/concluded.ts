// What was concluded: by the project the question was opened from, or, where it was opened as the team's, outside any
// project. It is shown as it was made, with what would overturn it, and is taken back here. Beneath it stands all that the
// project decided on the question before.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  changed,
  fold,
  layout,
  link,
  moment,
  quiet,
  row,
  said,
  section,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, told } from "./acting.ts";
import { reopening } from "./changing.ts";
import { OPS } from "./ops.ts";
import { byWhom, line, matterFrom, space, valueIn } from "./parts.ts";
import {
  claimsWith,
  conclusionSides,
  headKnown,
  knownOfVersion,
  type Naming,
  type Question,
  type QuestionView,
  readOf,
  type Stance,
  shownOf,
  sidesOfConclusion,
  stanceIn,
} from "./seen.ts";
import { effectShown, legNamed, supportShown } from "./strength.ts";
import { marksBeside, tensionsOn } from "./tension.ts";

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

/** Taking the project's conclusion back. The question's own is left standing. */
// canon:0cca4v — Withdraw a project's conclusion
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
const takingBack = (view: QuestionView, project: string, question: string, was: string): View =>
  act(OPS.withdrawConclusion, {
    args: ({ reason }) => ({ project, question, reason, was }),
    ...told(view, OPS.withdrawConclusion),
  });

/** What a project said beside its conclusion, which is no evidence. */
const commentShown = (comment: Projects["comment"]): View | null =>
  comment === null
    ? null
    : layout(
        "small",
        together(
          said("screen.question.comment"),
          space,
          comment.words === null ? said(codeWord("project-stances", comment.gone)) : written(`“${comment.words}”`),
        ),
        space,
        quiet(said("screen.question.comment-no-evidence")),
      );

type Entry = Stance["record"]["items"][number];
/** What an entry says beyond what was done: the member's words, or that they are gone. */
function entrySays(view: QuestionView, question: Naming<Question>, entry: Entry): View | null {
  const words = (one: { readonly words: string | null; readonly gone: string | null }): View =>
    one.words === null ? said(codeWord("project-stances", one.gone as "expunged")) : written(`“${one.words}”`);
  switch (entry.did) {
    case "concluded":
      return layout(
        "stack",
        layout("small", entry.claim === null ? said("screen.question.claim-removed") : written(`“${entry.claim}”`)),
        layout("small", overturns(entry.falsifier, entry.falsifierDrafted)),
        commentShown(entry.comment),
      );
    case "applied":
      return entry.effect === null
        ? layout("small", said("screen.question.statement-off"))
        : layout("small", effectShown(entry.effect));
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

/** All that the project decided on the question, the newest first: each conclusion with its claim, what would overturn it,
 *  and what was said beside it; and what was taken back. */
// canon:vcecev — Question
export function decidedBefore(view: QuestionView, question: Naming<Question>): View | null {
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
            says: entrySays(view, question, entry),
          }),
        ),
      ),
      next === null ? null : layout("small", said("screen.question.more-than-shown")),
      withheld ? layout("small", said("screen.question.project-history-withheld")) : null,
    ),
  );
}

/** What a conclusion was drawn under and what became of its words: the statements of bias applied to it, whether its
 *  reading still says it, and what conflicts with it. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
function marksOfOwn(view: QuestionView, naming: Naming<Question>, own: Own): readonly (View | null)[] {
  const { given } = naming;
  const shown = {
    known: headKnown(view, naming),
    claims: claimsWith(given, null),
  };
  return [
    tensionsOn(
      { view, question: given.question },
      shown,
      shownOf(given.basis.legs, view.memory.every),
      { claim: { question: given.question, version: own.version } },
      "own-conclusion",
    ),
    own.adopted === null ? layout("small", undetermined(said("screen.question.claim-untold"))) : null,
    ...own.applied.map(({ effect, by, at }) =>
      layout(
        "small",
        line(together(said("screen.question.on-the-claim"), called(": "), effectShown(effect)), byWhom(by, at)),
      ),
    ),
  ];
}
/** What conflicts with the project's conclusion, or with the claim that it took over. */
function marksOfProject(view: QuestionView, question: string, project: string, version: string): View | null {
  const marks = valueIn(view.readings.conclusionMarks);
  if (marks === null) return null;
  const asked = conclusionSides(question, marks.given);
  return marksBeside(
    { view, question },
    asked,
    marks.each[0],
    sidesOfConclusion(question, project, version),
    "conclusion",
  );
}

/** Whether nothing for what was concluded counts, as whoever concluded reads it now, and which of the things cited are
 *  why: worked out at each reading, and the conclusion stands all the same. A project that has since stood on another
 *  reading is told nothing here, since what is read for it is that one and not what it concluded on. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
function supportOfConclusion(
  view: QuestionView,
  naming: Naming<Question>,
  own: Own | null,
  version: Projects["version"],
): View | null {
  const { question, basis } = naming.given;
  const stance = valueIn(view.readings.stance);
  const stoodOn = own === null ? (readOf(stance?.each ?? [], "version")[0]?.version ?? null) : null;
  const cited =
    stoodOn === null
      ? { basis, known: headKnown(view, naming) }
      : {
          basis: stoodOn.given.basis,
          known: knownOfVersion(stoodOn, question, view.memory.every, view.address.within),
        };
  const named = (leg: string): View | null =>
    cited.basis.legs.some((one) => one.leg === leg) ? legNamed(cited, leg, question) : null;
  // Of the question's own conclusion no more is told than whether, and what is why: something may be withheld besides.
  if (own !== null) return supportShown({ support: own.support, axes: null, withheld: true }, named);
  if (stance === null || stance.given.reading.version !== version) return null;
  return supportShown({ ...stance.given.reading, axes: stance.given.axes }, named);
}

/** The way to where an act of an office is set beside a rule, with what the evidence does there. It stands with every
 *  conclusion alike: nobody is asked whether this one is about an office. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
const besideARule = (question: string): View =>
  layout(
    "note",
    said("screen.question.matter-says"),
    space,
    link(matterFrom(question), withIcon("standard", said("screen.matter.new-title"))),
  );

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
  return section(
    "screen.question.concluded",
    together(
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
            ...(own === null ? [] : marksOfOwn(view, naming, own)),
            project === null ? null : marksOfProject(view, question.question, project, conclusion.version),
            layout("small", overturns(conclusion.falsifier, drafted)),
            commentShown(theirs?.comment ?? null),
            supportOfConclusion(view, naming, own, conclusion.version),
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
      besideARule(question.question),
    ),
    {
      means: project === null ? "screen.question.concluded-means" : "screen.question.concluded-here-means",
    },
  );
}

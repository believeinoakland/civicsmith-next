// Action: what it is and says, at the head of the page: that something it rests on has changed, first, where that is so; what
// it asks and of whom; what it rests on, each with what it is worth; where it came from; and how it ended.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  facts,
  gap,
  layout,
  link,
  list,
  type Phrase,
  paragraph,
  type Reading,
  row,
  said,
  section,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { questionNamed } from "./action-letters.ts";
import { type Action, type Around, keyOf, type Seen, type Told } from "./action-seen.ts";
import { documentNamed } from "./holding.ts";
import {
  byAndWhen,
  isUnread,
  joined,
  type Labels,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  valueOf,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import { actionNamed, addresseeSaid, heldBySaid, kindSaid, moveSaid } from "./shown.ts";
import { discloses } from "./start-judged.ts";
import { carriedSaid, standingSaid, statementSaid } from "./stating.ts";
import { strengthOf } from "./worth.ts";

type More = { readonly [K in keyof Around]: Reading<Around[K]> };
/** What is known of the things an action names. */
export const moreOf = ({ readings }: Seen): More | null => valueOf(readings.whole)?.more ?? null;
export const labelsHere = (view: Seen): Reading<Labels> | undefined => maybe(moreOf(view)?.labels);

/** That something it rests on, or a statement it carries, has changed since. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const basisMoved = ({ basisMoved: isMoved, state: stands }: Action): View | null =>
  !isMoved || stands === "abandoned"
    ? null
    : layout("box", strong(said("screen.action.basis-moved")), said("screen.action.basis-moved-says"));

/** A determination that the action names, as it is read with it. */
const judgedIn = (view: Seen, id: string) => {
  const reading = maybe(moreOf(view)?.[`determination:${id}`]);
  return reading?.is === "read" ? ({ is: "read", value: reading.value.given.determination } as const) : reading;
};

/** Something an action rests on by its name, and what it is worth. */
function restOf(view: Told, { on, as }: Action["rests"][number]): View {
  const more = moreOf(view);
  const key = keyOf(on);
  let [name, what, worth]: readonly [View, View, ViewPart] = [said("screen.find.kind-question"), null as never, null];
  if ("question" in on) {
    const id = String(on.question);
    const evidence = maybe(more?.evidence);
    const drawn = valueOf(evidence)?.items.find(({ question }) => String(question) === id);
    name = questionNamed(view, id);
    what = said("screen.find.kind-question");
    worth =
      drawn !== undefined
        ? strengthOf(drawn.reading)
        : evidence === undefined
          ? small(said("screen.start-action.worth-no-project"))
          : evidence.is === "waiting"
            ? null
            : isUnread(evidence) || valueOf(evidence)?.next !== null
              ? undetermined(said("screen.start-action.worth-unread"))
              : small(said("screen.start-action.worth-not-drawn"));
  } else if ("document" in on) {
    name = documentNamed(String(on.document), more?.[key as `document:${string}`], true);
    what = said("screen.find.kind-document");
  } else if ("determination" in on) {
    const told = valueOf(more?.[key as `determination:${string}`]);
    what = said("screen.start-action.a-determination");
    name = thing({
      kind: "determination",
      id: String(on.determination),
      name: what,
      card: [what],
    });
    if (told !== null)
      name = together(name, called(": "), subjectNamed(told.more.labels, String(told.given.determination.act.office)));
    worth = together(told === null ? null : standingSaid(told.given.determination), wentFrom(view, on.removed));
  } else {
    const success = valueOf(more?.[key as `success:${string}`])?.success;
    what = said("screen.start-action.a-success");
    const words = success === undefined ? what : wordsOf(success.says);
    name = thing({ kind: "success", id: String(on.success), name: words, card: [words, what] });
  }
  return row({ key, words: name, beneath: line(what, said(codeWord("action", as))), says: worth });
}

/** What a letter of thanks is for: of rules that an act followed, each with what Civicsmith states of it, since the word
 *  alone tells no outcome. */
function thanking(view: Seen, { thanksFor }: Action): View | null {
  if (thanksFor === null) return null;
  const word = small(said(codeWord("action", thanksFor.is)));
  return "norms" in thanksFor
    ? together(word, ...thanksFor.norms.map((one) => statementSaid(judgedIn(view, String(one.determination)), one)))
    : word;
}

/** Everything it rests on or carries further, and what everything prepared from it would say of that. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export const restsOn = (view: Told, action: Action): View =>
  section(
    "screen.start-action.rests",
    layout(
      "stack",
      action.rests.length === 0
        ? note(said(action.withheld ? "screen.action.rests-withheld" : "screen.action.rests-none"))
        : layout("sheet", ...action.rests.map((one) => restOf(view, one))),
      thanking(view, action),
      action.discloses.length === 0
        ? null
        : together(small(said("screen.start-action.discloses")), list(action.discloses.map(discloses))),
    ),
  );

/** The statements of Civicsmith's that it carries, each whole, and whether the evidence still shows it. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const carries = (view: Seen, { states }: Action): View =>
  section(
    "screen.start-action.states",
    states.length === 0 ? note(said("screen.action.states-none")) : carriedSaid(states, (id) => judgedIn(view, id)),
    { means: "screen.start-action.states-means" },
  );

const otherAction = (view: Seen, id: string): View => {
  const told = valueOf(moreOf(view)?.[`action:${id}`]);
  return told === null
    ? link(`/app/action/${encodeURIComponent(id)}`, said("screen.find.kind-action"))
    : actionNamed(told.action);
};

/** The plan and the option of it that the action came from, as the plan reads now. */
function cameFrom(view: Seen, { from }: Action): View | null {
  if (from === null) return null;
  const plan = valueOf(maybe(moreOf(view)?.plan))?.plan;
  const title = plan === undefined ? said("screen.action.a-plan") : wordsOf(plan.title);
  const option = plan?.options.find((one) => String(one.option) === from.option);
  return together(
    thing({ kind: "plan", id: String(from.plan), name: title, card: [title, said("screen.action.a-plan")] }),
    option === undefined ? null : together(called(": "), wordsOf(option.summary)),
  );
}

type Press = NonNullable<Action["press"]>;
const pressSaid = ({ record, embargoUntil, releaseAt }: Press): View =>
  joined(
    [
      said(codeWord("action", record)),
      embargoUntil === null ? null : together(said(codeWord("action", "embargo_until")), space, day(embargoUntil)),
      releaseAt === null ? null : together(said(codeWord("action", "release_at")), space, day(releaseAt)),
    ],
    " · ",
  );

/** What it asks, of whom, for whom, and what it goes with, a line for each that something is held of. */
// canon:xh9rrm — Action
// canon:01a54q — An action is addressed to a role, never to a private individual
export function says(view: Told, action: Action): View {
  const labels = labelsHere(view);
  const { to, asks, contact, copied, partners, press, seeks, stake, follows, followedBy, step, replyOwed } = action;
  const reporter = to.is === "press" ? to.name : null;
  const lines: readonly (readonly [Phrase, ViewPart] | null)[] = [
    ["screen.action.kind", kindSaid(action)],
    [
      "screen.action.goes-to",
      together(
        addresseeSaid(to, labels),
        heldBySaid(view, to, labels),
        // Nobody named, or somebody this member may not be told of: it can't be told which, and isn't said to be nobody.
        to.is === "office" && to.heldBy === null ? small(said("screen.action.held-by-untold")) : null,
        reporter === null ? null : small(wordsOf(reporter), space, said("screen.action.reporter-inside")),
      ),
    ],
    ["screen.action.asks", asks === null ? undetermined(said("screen.action.asks-none")) : wordsOf(asks)],
    contact === null ? null : ["screen.action.contact", called(String(contact))],
    copied.length === 0
      ? null
      : [codeWord("action", "copied"), joined(copied.map((id) => subjectNamed(labels, String(id))))],
    partners.length === 0
      ? null
      : [
          codeWord("action", "partners"),
          joined(
            partners.map(({ role, of }) =>
              together(subjectNamed(labels, String(of)), called(" ("), wordsOf(role), called(")")),
            ),
          ),
        ],
    press === null ? null : [codeWord("action", "press"), pressSaid(press)],
    seeks.length === 0
      ? null
      : [
          codeWord("action", "seeks"),
          joined(
            seeks.map(({ progression, of, stage }) =>
              together(
                called(`${String(progression).replaceAll("_", " ")}, ${stage.replaceAll("_", " ")}: `),
                subjectNamed(labels, String(of)),
              ),
            ),
          ),
        ],
    stake === null ? null : [codeWord("action", "stake"), wordsOf(stake)],
    [
      "screen.start-action.reply-owed",
      replyOwed === null
        ? undetermined(said("screen.action.reply-owed-unsaid"))
        : said(replyOwed ? "screen.start-action.reply-owed-yes" : "screen.start-action.reply-owed-no"),
    ],
    action.from === null ? null : ["screen.action.came-from", cameFrom(view, action)],
    follows === null ? null : ["screen.start-action.follows", otherAction(view, String(follows.action))],
    followedBy.length === 0
      ? null
      : ["screen.action.followed-by", joined(followedBy.map((id) => otherAction(view, String(id))))],
    step === null ? null : ["screen.action.for-step", said("screen.action.for-step-says")],
  ];
  return layout(
    "stack",
    facts(lines.filter((one) => one !== null)),
    action.withheld ? gap("withheld") : null,
    small(line(said("screen.action.started"), byAndWhen({ by: String(action.by), at: action.at }))),
  );
}

/** Whose move it is, or how it ended, with what came of it in the words of whoever ended it. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
export function stands(action: Action): View {
  const { outcome, resolution, state: at, move } = action;
  return layout(
    "stack",
    paragraph(
      line(
        said(codeWord("action", at)),
        move === "nobody" && resolution === null ? null : moveSaid(action),
        action.confidential ? said("screen.action.is-confidential") : null,
      ),
    ),
    at !== "resolved" && at !== "abandoned"
      ? null
      : outcome === null
        ? at === "resolved"
          ? small(said("screen.action.outcome-none"))
          : null
        : layout("box", strong(said("screen.action.outcome-is")), wordsOf(outcome)),
  );
}

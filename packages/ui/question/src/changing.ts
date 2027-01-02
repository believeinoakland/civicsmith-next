// What ends or changes the question itself: taking up one that a machine raised, narrowing its words, dividing it, opening
// it to the whole team, setting it aside for the project or for the team, returning it to work, and removing words of it
// for good.

import { codeWord } from "@civicsmith/edge-words";
import { type Chosen, personsToTick } from "@civicsmith/ui-apart";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  strong,
  subsection,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, isWorked, knowingly, mayDo, naming, told, typedIn } from "./acting.ts";
import { questionAt } from "./head.ts";
import { OPS, type Takes } from "./ops.ts";
import { documentName, projectNamed, space, untold, valueIn, valueOf } from "./parts.ts";
import {
  alikeAmong,
  entitiesOf,
  headKnown,
  knownIn,
  type Naming,
  projectName,
  type Question,
  type QuestionView,
  restingHere,
  shownOf,
  stanceIn,
  THIS,
} from "./seen.ts";
import { legNamed } from "./strength.ts";
import { labelsAsk, plainName, toldOf } from "./targets.ts";

type Place = Takes<"expungeFromQuestion">["places"][number];
type Ground = Takes<"expungeFromQuestion">["ground"];
const missing = (what: Phrase): Missing => ({ missing: what });
const note = (what: Phrase): View => layout("note", said(what));

const isPublished = ({ published, publishedIn }: Question): boolean => published || publishedIn.length > 0;
/** Whether it has to be reopened before its words change or it is divided: its own answer stands, or it is a finding of a
 *  published case that nobody reopened. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
const isClosed = ({ state: stands, published }: Question): boolean => stands === "concluded" || published;
const isAside = ({ state: stands }: Question): boolean => stands === "deferred" || stands === "dismissed";

// ---- returning it to work ----

/** Reopening it for the team, under a notice of what a court can reach that whoever draws it gives: what was concluded outside any project, what the team set aside, or a published finding.
 *  One nobody had asked is asked by whoever reopens it, who is warned of whom it names. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export function reopening(view: QuestionView, question: Question): View | null {
  if (!isClosed(question) && !isAside(question)) return null;
  if (!mayDo(view, OPS.reopenQuestion)) return null;
  const persons = naming(view, "reopen");
  return layout(
    "stack",
    persons.box,
    layout(
      "acts",
      act(OPS.reopenQuestion, {
        args: (given) => ({
          question: question.question,
          seen: question.seen,
          reason: given.reason,
          acknowledged: persons.meant(given),
        }),
        ...told(view, OPS.reopenQuestion),
        refused: persons.refused,
      }),
    ),
  );
}

/** Taking up a question that a machine raised, as it stands or in the member's own words. One that only a hidden project
 *  sees is opened to the whole team by it, which is asked for once that is so. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
function takingUp(view: QuestionView, question: Question): View | null {
  if (question.askedBy !== null || !["surfaced", "deferred"].includes(question.state)) return null;
  if (!mayDo(view, OPS.takeUpQuestion)) return null;
  const { memory, remember } = view;
  const opens = memory.toOpen.includes(THIS);
  const words = `take-up-${memory.done}`;
  const persons = naming(view, words);
  const taken = (given: Given) => ({
    question: question.question,
    words: isPublished(question) ? null : typedIn(given, words),
    acknowledged: persons.meant(given),
  });
  const then = () =>
    remember({ done: memory.done + 1, persons: null, toOpen: memory.toOpen.filter((one) => one !== THIS) });
  return form(
    courtOver(view, OPS.takeUpQuestion),
    isPublished(question)
      ? null
      : field({
          name: words,
          label: "screen.question.take-up-words",
          help: "screen.question.take-up-words-help",
          takes: "lines",
          ownWords: true,
          paused: persons.paused,
        }),
    persons.box,
    opens ? note("screen.question.take-up-opens") : null,
    layout(
      "acts",
      opens
        ? act(OPS.takeUpForTeam, {
            args: (given) => ({ ...taken(given), seen: question.seen, reason: given.reason }),
            refused: persons.refused,
            then,
          })
        : act(OPS.takeUpQuestion, {
            args: taken,
            ...told(view, OPS.takeUpQuestion),
            refused: (refusal) => {
              persons.refused(refusal);
              if (refusal.code === "opens_to_team" && !opens) remember({ toOpen: [...memory.toOpen, THIS] });
            },
            then,
          }),
    ),
  );
}

/** What returns a question to work that isn't being worked on, where its page begins: taken up, reopened for the team, or
 *  taken up again by the project that set it aside. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export function returning(view: QuestionView, question: Question): View | null {
  const project = view.address.within;
  const stance = stanceIn(view)?.stance ?? null;
  if (!isWorked(question)) return null;
  const again =
    project !== null &&
    stance !== null &&
    (stance.state === "deferred" || stance.state === "dismissed") &&
    mayDo(view, OPS.setStance)
      ? layout(
          "acts",
          act(OPS.setStance, {
            key: "again",
            label: "screen.question.take-up-again",
            args: ({ reason }) => ({
              project,
              question: question.question,
              to: "open" as const,
              reason,
              was: stance.act,
            }),
            ...told(view, OPS.setStance),
          }),
        )
      : null;
  const raised = takingUp(view, question);
  const reopened = raised === null && isAside(question) ? reopening(view, question) : null;
  return raised === null && reopened === null && again === null
    ? null
    : together(
        courtOver(view, ...(reopened === null ? [] : [OPS.reopenQuestion]), ...(again === null ? [] : [OPS.setStance])),
        raised,
        reopened,
        again,
      );
}

// ---- its words ----

/** Narrowing the question, or putting it in better words. Nothing that stands on it moves with them. */
// canon:nfz835 — One proposition has one falsifier
function rewording(view: QuestionView, question: Question): View | null {
  if (!mayDo(view, OPS.rewordQuestion)) return null;
  const { memory, remember } = view;
  const words = `reword-${memory.done}`;
  const persons = naming(view, words);
  return fold(
    "reword",
    "screen.question.narrow-question",
    isClosed(question)
      ? note("screen.question.reopen-first")
      : form(
          field({
            name: words,
            label: "screen.question.new-words",
            help: "screen.question.new-words-help",
            takes: "lines",
            starts: question.words,
            ownWords: true,
            paused: persons.paused,
          }),
          persons.box,
          layout(
            "acts",
            act(OPS.rewordQuestion, {
              args: (given) => {
                const typed = typedIn(given, words);
                return typed === null || typed === question.words
                  ? missing("screen.question.new-words-needed")
                  : {
                      question: question.question,
                      seen: question.seen,
                      words: typed,
                      reason: given.reason,
                      acknowledged: persons.meant(given),
                      drafted: null,
                    };
              },
              ...told(view, OPS.rewordQuestion),
              refused: persons.refused,
              then: () => remember({ done: memory.done + 1, persons: null }),
            }),
          ),
        ),
  );
}

// ---- dividing it ----

/** The most questions that one is divided into (`PartsMiscounted` of `slice/citing`). */
const PARTS = 20;

/** Why the question can't be divided as it stands, `null` where nothing seen stands in the way. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
function divideStops(view: QuestionView, question: Question): View | null {
  const { basis } = question;
  const resting = valueIn(view.readings.resting);
  const live = resting === null ? [] : [...restingHere(resting.given)].filter(([, stands]) => stands);
  if (isAside(question) || question.published) return note("screen.question.reopen-first");
  if (live.length > 0 && resting !== null)
    return layout(
      "note",
      said("screen.question.divide-rested-on"),
      ...live.map(([id]) => together(called(" "), questionAt(id, knownIn("resting", resting)))),
    );
  if (basis.withheld) return layout("note", said("screen.question.divide-withheld"));
  if (basis.legs.length === 0) return note("screen.question.divide-nothing");
  return null;
}

/** Dividing it into the questions it really was: their words, whom each is about, and where each thing cited goes. */
// canon:nk4zry — An inquiry can be divided into two or more
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
function dividing(view: QuestionView, { given: question, each }: Naming<Question>): View | null {
  if (!mayDo(view, OPS.divideQuestion)) return null;
  const { memory, remember } = view;
  const { basis, about } = question;
  const known = headKnown(view, { given: question, each });
  const stops = divideStops(view, question);
  const body = (): View => {
    if (stops !== null) return stops;
    if (basis.legs.length > shownOf(basis.legs, memory.every).length)
      return layout(
        "acts",
        press({
          key: "divide-all",
          label: "screen.question.write-read-all",
          means: "screen.question.show-rest-means",
          does: () => remember({ every: true }),
        }),
      );
    const of = (part: string): string => `divide-${part}-${memory.done}`;
    const limited = knowingly(view, "divide");
    const persons = naming(view, "divide");
    const labels = toldOf(known, labelsAsk(entitiesOf(question)).key, "labels")?.labels ?? [];
    const alike = alikeAmong({ of: "labels", labels });
    const { aboutApart } = view.readings;
    const among = aboutApart?.is === "read" ? aboutApart.value?.each[0] : aboutApart;
    const apart = (id: string): Reading<Chosen> | undefined => {
      const nth = alike.indexOf(id);
      if (nth < 0) return undefined;
      return among?.is === "read" ? among.value.each[nth] : (among ?? { is: "waiting" });
    };
    const subjects = about.map(
      (one): { readonly choice: Choice; readonly subject: { entity: string } | { document: string } } => {
        if ("entity" in one) {
          const label = labels.find(({ id }) => id === one.entity)?.label ?? null;
          // canon:b2hfhj — There is one entity per person across every role and every source
          const told = personsToTick({
            given: { persons: [{ person: one.entity, label }] },
            each: [apart(one.entity)],
          });
          const [choice = { value: one.entity, words: plainName(null) }] = label === null ? [] : told.choices;
          return { choice, subject: { entity: one.entity } };
        }
        const held = toldOf(known, one.document, "document")?.held;
        return {
          choice: {
            value: one.document,
            words: held === undefined ? said("screen.document.a-document") : documentName(held),
          },
          subject: { document: one.document },
        };
      },
    );
    const parts = Array.from({ length: memory.parts }, (_one, at) => at);
    const partName = (at: number): Phrase => ({ key: "screen.question.part-n", values: { number: at + 1 } });
    const turn = (label: Phrase, means: Phrase, to: number): View =>
      press({ key: "parts", label, means, tone: "quiet", does: () => remember({ parts: to }) });
    return form(
      note("screen.question.divide-says"),
      ...parts.map((at) =>
        layout(
          "stack",
          field({
            name: of(`words-${at}`),
            label: partName(at),
            takes: "lines",
            ownWords: true,
            paused: persons.paused,
          }),
          subjects.length === 0
            ? null
            : field({
                name: of(`about-${at}`),
                label: "screen.question.about",
                help: "screen.question.divide-about-help",
                takes: { any: subjects.map(({ choice }) => choice) },
                choices: "plain",
              }),
        ),
      ),
      layout(
        "acts",
        memory.parts < PARTS
          ? turn("screen.question.part-more", "screen.question.part-more-means", memory.parts + 1)
          : null,
        memory.parts > 2
          ? turn("screen.question.part-fewer", "screen.question.part-fewer-means", memory.parts - 1)
          : null,
      ),
      strong(said("screen.question.divide-where")),
      ...basis.legs.map(({ leg }) =>
        layout(
          "box",
          strong(legNamed({ basis, known }, leg, question.question)),
          field({
            name: of(`leg-${leg}`),
            label: "screen.question.divide-goes",
            takes: { any: parts.map((at) => ({ value: String(at), words: said(partName(at)) })) },
            choices: "plain",
          }),
        ),
      ),
      persons.box,
      limited.box,
      layout(
        "acts",
        act(OPS.divideQuestion, {
          reason: "asked",
          args: (given) => {
            const goes = basis.legs.map(({ leg }) => ({ leg: String(leg), to: given.ticked(of(`leg-${leg}`)) }));
            const made = parts.map((at) => ({
              question: typedIn(given, of(`words-${at}`)),
              drafted: null,
              about: subjects.flatMap(({ choice, subject }) =>
                given.ticked(of(`about-${at}`)).includes(choice.value) ? [subject] : [],
              ),
              legs: goes.flatMap(({ leg, to }) => (to.includes(String(at)) ? [leg] : [])),
            }));
            const worded = made.flatMap(({ question: words, ...rest }) =>
              words === null ? [] : [{ question: words, ...rest }],
            );
            if (worded.length < made.length) return missing("screen.question.divide-words-needed");
            // Where a thing goes is the member's to say, one that cuts against among them, and no question goes without one.
            if (goes.some(({ to }) => !to.some((at) => Number(at) < parts.length)))
              return missing("screen.question.divide-leg-needed");
            if (made.some(({ legs }) => legs.length === 0)) return missing("screen.question.divide-part-needed");
            return {
              question: question.question,
              seen: question.seen,
              reason: given.reason,
              parts: worded,
              acknowledged: persons.meant(given),
              limited: limited.said(given),
            };
          },
          ...told(view, OPS.divideQuestion),
          refused: (refusal) => {
            persons.refused(refusal);
            limited.refused(refusal);
          },
          then: () => remember({ done: memory.done + 1, parts: 2, persons: null }),
        }),
      ),
    );
  };
  return fold("divide", "screen.question.divide", body());
}

// ---- who sees it ----

/** Opening a question that only some projects see to the whole team, for its asker, or an owner of the project. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
function opening(view: QuestionView, question: Question): View | null {
  const { limited, askedBy } = question;
  const isTheirs = askedBy === view.me?.member || valueIn(view.readings.project)?.position === "owner";
  if (!limited || askedBy === null || !isTheirs || !mayDo(view, OPS.makeTeamQuestion)) return null;
  return fold(
    "open-to-team",
    "screen.question.open-to-team",
    layout(
      "acts",
      act(OPS.makeTeamQuestion, {
        args: ({ reason }) => ({ question: question.question, seen: question.seen, reason }),
      }),
    ),
  );
}

// ---- setting it aside ----

/** What rests on the question, of what the member sees, and that none of it is changed by setting it aside. A count or a
 *  list that was cut says so. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:vcecev — Question
function touches(view: QuestionView, { given: question }: Naming<Question>): View {
  const { readings, address } = view;
  const { within } = address;
  const stands = stanceIn(view)?.stance.stands ?? null;
  const steps = (valueIn(readings.steps)?.given.items ?? []).filter(
    ({ state: at }) => at === "planned" || at === "under_way",
  );
  const resting = valueIn(readings.resting);
  const live = resting === null ? [] : [...restingHere(resting.given)].filter(([, cites]) => cites);
  const isUnread = [readings.steps, readings.resting].find(({ is }) => is !== "read");
  const moreSteps = valueIn(readings.steps)?.given.next != null;
  const isCut = moreSteps || resting?.given.next != null;
  const touched = (key: string, icon: "project" | "todo" | "question" | "case", words: View, says: Phrase): View =>
    row({ key: `touches-${key}`, mark: withIcon(icon, called("")), words, says: layout("small", said(says)) });
  const rows = [
    ...(within === null || stands === null
      ? []
      : [
          touched(
            "stands",
            "project",
            together(
              projectNamed(within, projectName(view)),
              called(" "),
              said("screen.question.stands-on"),
              called(` “${stands.version}”`),
            ),
            "screen.question.touches-stands",
          ),
        ]),
    ...(steps.length === 0
      ? []
      : [
          touched(
            "steps",
            "todo",
            said({
              key: moreSteps ? "screen.question.touches-steps-more" : "screen.question.touches-steps",
              values: { count: steps.length },
            }),
            "screen.question.touches-steps-says",
          ),
        ]),
    ...(resting === null
      ? []
      : live.map(([id]) =>
          touched(
            `cites-${id}`,
            "question",
            questionAt(id, knownIn("resting", resting)),
            within === null ? "screen.question.touches-cites-team" : "screen.question.touches-cites",
          ),
        )),
    ...(question.publishedIn.length === 0
      ? []
      : [
          touched(
            "cases",
            "case",
            said({ key: "screen.question.touches-cases", values: { count: question.publishedIn.length } }),
            "screen.question.touches-cases-says",
          ),
        ]),
  ];
  return subsection(
    "screen.question.touches",
    layout("small", said("screen.question.touches-means")),
    rows.length > 0
      ? layout("sheet", ...rows)
      : isUnread === undefined && !isCut
        ? layout("small", said("screen.question.touches-nothing"))
        : null,
    isCut ? layout("small", said("screen.question.more-than-shown")) : null,
    isUnread === undefined ? null : layout("small", untold(isUnread)),
  );
}

type To = "deferred" | "dismissed";
const asideField = (name: string, offered: readonly To[]): View =>
  field({
    name,
    label: "screen.question.aside-what",
    takes: {
      one: offered.map((to) => ({
        value: to,
        words: said(to === "deferred" ? "screen.question.aside-defer" : "screen.question.aside-dismiss"),
      })),
    },
    choices: "plain",
  });
const asideIn = (given: Given, name: string): To | null => {
  const to = given.chosen(name);
  return to === "deferred" || to === "dismissed" ? to : null;
};

/** Setting it aside for the project alone, once the member has seen what it touches. */
// canon:9ms31w — Set a question aside (defer or dismiss) with a reason
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
function asideHere(view: QuestionView, naming: Naming<Question>, project: string): View | null {
  const stance = stanceIn(view)?.stance ?? null;
  if (stance === null || stance.state === "left" || !mayDo(view, OPS.setStance)) return null;
  const { memory, remember } = view;
  const to = `aside-here-${memory.done}`;
  const name = projectName(view);
  return fold(
    "aside-here",
    name === null ? "screen.question.aside-here" : { key: "screen.question.aside-here-for", values: { project: name } },
    stance.state === "concluded"
      ? note("screen.question.withdraw-first")
      : form(
          note("screen.question.aside-here-says"),
          touches(view, naming),
          asideField(
            to,
            (["deferred", "dismissed"] as const).filter((one) => one !== stance.state),
          ),
          layout(
            "acts",
            act(OPS.setStance, {
              key: "aside",
              label: "screen.question.aside-here",
              args: (given) => {
                const chosen = asideIn(given, to);
                return chosen === null
                  ? missing("screen.question.aside-what-needed")
                  : { project, question: naming.given.question, to: chosen, reason: given.reason, was: stance.act };
              },
              ...told(view, OPS.setStance),
              then: () => remember({ done: memory.done + 1 }),
            }),
          ),
        ),
  );
}

/** Setting it aside for the whole team, which no project's drawing on it leaves room for. A published finding never is. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:z7fmf4 — A published finding cannot be set down
function asideForTeam(view: QuestionView, naming: Naming<Question>): View | null {
  const { given: question } = naming;
  const { memory, readings, remember } = view;
  const drawings = valueIn(readings.drawings);
  const resting = valueIn(readings.resting);
  if (isPublished(question) || !mayDo(view, OPS.setQuestionAside)) return null;
  // Whether it may be set aside hangs on what relies on it, so where that can't be read it is said, and no act stands.
  if (drawings === null || resting === null) {
    const unread = [readings.drawings, readings.resting].find(({ is }) => is === "refused" || is === "unreached");
    return unread === undefined
      ? null
      : fold(
          "aside-team",
          "screen.question.aside-team",
          layout("small", said("screen.question.relies-unread"), space, untold(unread)),
        );
  }
  const isRestedOn = [...restingHere(resting.given).values()].includes(true);
  const offered = (["deferred", "dismissed"] as const).filter(
    (one) => one !== question.state && !(one === "dismissed" && isRestedOn),
  );
  const to = `aside-team-${memory.done}`;
  return fold(
    "aside-team",
    "screen.question.aside-team",
    question.state === "concluded"
      ? note("screen.question.reopen-first")
      : drawings.given.items.length > 0
        ? note("screen.question.aside-drawn-on")
        : offered.length === 0
          ? note("screen.question.aside-rested-on")
          : form(
              note("screen.question.aside-team-says"),
              touches(view, naming),
              isRestedOn ? note("screen.question.aside-rested-on") : null,
              asideField(to, offered),
              layout(
                "acts",
                act(OPS.setQuestionAside, {
                  label: "screen.question.aside-team",
                  args: (given) => {
                    const chosen = asideIn(given, to);
                    return chosen === null
                      ? missing("screen.question.aside-what-needed")
                      : { question: question.question, seen: question.seen, to: chosen, reason: given.reason };
                  },
                  ...told(view, OPS.setQuestionAside),
                  then: () => remember({ done: memory.done + 1 }),
                }),
              ),
            ),
  );
}

// ---- removing words of it for good ----

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
/** The ground on which it is removed for good, or what is missing. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundIn(given: Given, of: (part: string) => string): Missing | Ground {
  const [order, demandKind, demand] = [of("order"), of("kind"), of("demand")].map((name) => typedIn(given, name));
  switch (given.chosen(of("ground"))) {
    case "unlawful_to_hold":
      return { ground: "unlawful_to_hold" };
    case "confidential":
      return { ground: "confidential" };
    case "court_order":
      return order == null ? missing("screen.intake.ground-more") : { ground: "court_order", order };
    case "lawful_demand":
      return demandKind == null || demand == null
        ? missing("screen.intake.ground-more")
        : { ground: "lawful_demand", demandKind, demand };
    default:
      return missing("screen.intake.ground-needed");
  }
}

type Removable = { readonly place: Place; readonly words: View };
/** What the question shows that no other act takes away, each with what it is. What still can be changed is changed first. */
function removable(view: QuestionView, { given: question, each }: Naming<Question>): readonly Removable[] {
  const { basis, waits, conclusion, origin: from } = question;
  const known = headKnown(view, { given: question, each });
  const versions = valueIn(view.readings.versions)?.given.items ?? [];
  const raised = from.from === "machine" ? from : from.from === "package" ? from.raised : null;
  const what = (word: Phrase, words: View): View => together(said(word), called(" "), words);
  return [
    // Its own conclusion stands on that version until it is reopened.
    ...versions
      .filter(({ name }) => name !== conclusion?.version)
      .map(({ name, suggested }) => ({
        place: {
          at: "version" as const,
          version: suggested !== null && suggested.uptake === null ? String(suggested.proposal) : name,
        },
        words: what("screen.question.remove-reading", called(`“${name}”`)),
      })),
    ...waits.map(({ wait, what: waited }) => ({
      place: { at: "wait" as const, wait: String(wait) },
      words: what("screen.question.remove-wait", written(`“${waited}”`)),
    })),
    ...(raised === null || raised.why === null || raised.why === ""
      ? []
      : [{ place: { at: "surfaced_why" as const }, words: said("screen.question.remove-raised-why") }]),
    ...(question.state !== "divided"
      ? []
      : [
          ...basis.legs.flatMap(({ leg, note: noted }) =>
            noted === null || noted === ""
              ? []
              : [
                  {
                    place: { at: "note" as const, leg: String(leg) },
                    words: what("screen.question.remove-note", legNamed({ basis, known }, leg, question.question)),
                  },
                ],
          ),
          ...basis.grounds.flatMap(({ label, statement }) =>
            statement === null
              ? []
              : [
                  {
                    place: { at: "ground" as const, label },
                    words: what("screen.question.remove-ground", called(`“${label}”`)),
                  },
                ],
          ),
        ]),
  ];
}

/** Removing from the question, for good, what the team must not hold: what is ticked, and with it every earlier state of
 *  its words, notes and reasons. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function removing(view: QuestionView, naming: Naming<Question>): View | null {
  const { given: question } = naming;
  if (!mayDo(view, OPS.expungeFromQuestion)) return null;
  const { memory, remember } = view;
  const of = (part: string): string => `expunge-${part}-${memory.done}`;
  const all = removable(view, naming);
  const isDivided = question.state === "divided";
  return fold(
    "expunge",
    "screen.question.remove-words",
    form(
      note("screen.question.remove-words-says"),
      isDivided ? null : layout("small", said("screen.question.remove-words-first")),
      question.conclusion === null ? null : layout("small", said("screen.question.remove-concluded")),
      all.length === 0
        ? null
        : field({
            name: of("places"),
            label: "screen.question.remove-which",
            help: "screen.question.remove-which-help",
            takes: { any: all.map(({ place, words }) => ({ value: valueOf(place), words })) },
            choices: "plain",
          }),
      isDivided
        ? field({
            name: of("instead"),
            label: "screen.question.remove-instead",
            help: "screen.question.remove-instead-help",
            takes: "lines",
            ownWords: true,
          })
        : null,
      field({
        name: of("ground"),
        label: "screen.intake.ground",
        help: "screen.intake.ground-help",
        takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
        choices: "plain",
      }),
      field({ name: of("order"), label: "screen.intake.which-order", takes: "line" }),
      field({ name: of("kind"), label: "screen.intake.which-kind", takes: "line" }),
      field({ name: of("demand"), label: "screen.intake.which-demand", takes: "line" }),
      layout("small", strong(said("screen.intake.reason-stays"))),
      layout(
        "acts",
        act(OPS.expungeFromQuestion, {
          reason: "asked",
          args: (given) => {
            const ground = groundIn(given, of);
            if ("missing" in ground) return ground;
            const ticked = given.ticked(of("places"));
            const instead = isDivided ? typedIn(given, of("instead")) : null;
            return {
              question: question.question,
              seen: question.seen,
              places: [
                ...all.flatMap(({ place }) => (ticked.includes(valueOf(place)) ? [place] : [])),
                ...(instead === null ? [] : [{ at: "words" as const, instead }]),
              ],
              ground,
              reason: given.reason,
            };
          },
          then: () => remember({ done: memory.done + 1, reading: null }),
        }),
      ),
    ),
  );
}

/** What else a member can do with the question, folded together as it is done seldom. */
export function more(view: QuestionView, naming: Naming<Question>): View | null {
  const { given: question } = naming;
  const project = view.address.within;
  const shown = [
    ...(isWorked(question)
      ? [
          // Where its own answer is shown, it is reopened there.
          isClosed(question) && !(project === null && question.conclusion !== null) ? reopening(view, question) : null,
          rewording(view, question),
          dividing(view, naming),
          opening(view, question),
          project === null ? null : asideHere(view, naming, project),
          project === null ? asideForTeam(view, naming) : null,
        ]
      : []),
    removing(view, naming),
  ].filter((one) => one !== null);
  return shown.length === 0
    ? null
    : fold(
        "more",
        "screen.question.more",
        layout(
          "stack",
          isWorked(question)
            ? courtOver(
                view,
                OPS.rewordQuestion,
                OPS.divideQuestion,
                ...(project === null ? [OPS.setQuestionAside] : [OPS.setStance]),
                ...(isClosed(question) ? [OPS.reopenQuestion] : []),
              )
            : null,
          ...shown,
        ),
      );
}

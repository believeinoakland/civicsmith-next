// The work toward an answer: each step taken for the question, with what it did for it; planning one, once what is done
// already was looked for; and a check asked of whoever knows such things.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  day,
  empty,
  explained,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  type Missing,
  moment,
  origin,
  type Phrase,
  row,
  said,
  screenAddress,
  section,
  setAside,
  state,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  asideRest,
  changedAs,
  courtOver,
  isWorked,
  keptAside,
  mayDo,
  nextOf,
  ownWordsField,
  suggestionsUntold,
  told,
  typedIn,
  whyField,
} from "./acting.ts";
import { type Answer, OPS, type Takes } from "./ops.ts";
import { AT, asked, byWhom, line, member, projectNamed, space, valueIn, valueOf } from "./parts.ts";
import { knownIn, projectName, type Question, type QuestionView, stepsNamedIn } from "./seen.ts";
import { type Known, toldOf } from "./targets.ts";

type Step = Answer<"steps">["items"][number];
type Proposed = Answer<"openStepProposals">[number];
type Outcome = NonNullable<Step["outcomes"][number]["outcome"]>;
const OUTCOMES: readonly Outcome[] = ["helped", "dead_end"];

const workOf = ({ work }: Pick<Step, "work">): View =>
  work.words === null ? said("screen.question.words-removed") : written(work.words);
const doneBy = ({ doer, state: stands }: Pick<Step, "doer" | "state">): View | null =>
  doer === null
    ? null
    : doer.by === "member"
      ? together(
          said(stands === "under_way" ? "screen.question.step-doing-by" : "screen.question.step-done-by"),
          space,
          member(doer.member),
        )
      : origin({ by: "machine", facts: together(said("screen.question.step-run-by"), space, member(doer.startedBy)) });

/** What a member says a step did for this question: that it helped, that it was a dead end, or nothing yet. */
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
function judging(view: QuestionView, question: string, step: Step): View | null {
  const { memory, remember } = view;
  if (step.state === "planned" || !mayDo(view, OPS.judgeOutcome)) return null;
  const here = step.outcomes.find((one) => one.question === question) ?? null;
  const of = (part: string): string => `outcome-${part}-${step.step}-${memory.done}`;
  const given = { step: step.step, question, was: here?.judged?.at ?? null };
  const then = () => remember({ done: memory.done + 1 });
  return fold(
    `outcome-${step.step}`,
    "screen.question.step-judge",
    form(
      field({
        name: of("what"),
        label: "screen.question.step-did",
        takes: { one: OUTCOMES.map((one) => ({ value: one, words: said(codeWord("steps", one)) })) },
        choices: "plain",
      }),
      whyField(of("note")),
      layout(
        "acts",
        act(OPS.judgeOutcome, {
          key: step.step,
          args: (from) => {
            const outcome = OUTCOMES.find((one) => one === from.chosen(of("what")));
            return outcome === undefined
              ? { missing: "screen.question.step-did-needed" }
              : { ...given, outcome, note: typedIn(from, of("note")) };
          },
          ...told(view, OPS.judgeOutcome),
          then,
        }),
        here?.outcome == null
          ? null
          : act(OPS.judgeOutcome, {
              key: `${step.step}-back`,
              label: "screen.question.step-unjudge",
              tone: "quiet",
              args: () => ({ ...given, outcome: null, note: null }),
              then,
            }),
      ),
    ),
  );
}

/** What a member does with a step: starts it or takes it over, ends it, or sets it aside. Only one that ended is done. */
function moving(view: QuestionView, question: string, one: Step): View {
  const { step, state: stands, doer, place } = one;
  const { memory, remember } = view;
  const isMine = doer?.by === "member" && doer.member === view.me?.member;
  const isOpen = stands === "planned" || stands === "under_way";
  const why = `step-why-${step}-${memory.done}`;
  const then = () => remember({ done: memory.done + 1 });
  const start =
    stands === "under_way" && isMine
      ? null
      : act(OPS.startStep, {
          key: step,
          ...(stands === "under_way"
            ? { label: "screen.question.step-take-over" as const }
            : !isOpen && { label: "screen.question.step-again" as const }),
          args: () => ({ step, takeOver: stands === "under_way" }),
          ...told(view, OPS.startStep),
        });
  return layout(
    "stack",
    start === null ? null : layout("acts", start),
    !isOpen || !mayDo(view, OPS.setStepAside)
      ? null
      : fold(
          `close-${step}`,
          stands === "under_way" ? "screen.question.step-close" : "screen.question.step-leave",
          form(
            field({ name: why, label: "screen.question.step-note", takes: "lines", ownWords: true }),
            layout(
              "acts",
              stands === "under_way"
                ? act(OPS.endStep, {
                    key: step,
                    args: (given) => ({ step, note: typedIn(given, why) }),
                    ...told(view, OPS.endStep),
                    then,
                  })
                : null,
              act(OPS.setStepAside, {
                key: step,
                args: (given) => ({ step, reason: typedIn(given, why) }),
                ...told(view, OPS.setStepAside),
                then,
              }),
            ),
          ),
        ),
    judging(view, question, one),
    place.on !== "project" &&
      place.questions.length > 1 &&
      one.outcomes.every((at) => at.question !== question || at.outcome === null)
      ? layout("acts", act(OPS.unreferStep, { key: step, tone: "quiet", args: () => ({ step, question }) }))
      : null,
  );
}

/** One step: its work, where it stands, who does it, by when, and what it did for this question. */
// canon:ytmrem — Step
function stepRow(view: QuestionView, question: Question, known: Known, one: Step): View {
  const { step, state: stands, waiting, takenIn, plannedBy, proposed, at, ended, outcomes, foundLater } = one;
  const here = outcomes.find((outcome) => outcome.question === question.question) ?? null;
  const { within } = view.address;
  return row({
    key: `step-${step}`,
    mark: withIcon(stands === "ended" ? "accepted" : stands === "set_aside" ? "sever" : "todo", called("")),
    words: workOf(one),
    beneath: line(
      tag(codeWord("steps", stands), { as: stands === "ended" ? "good" : "plain" }),
      doneBy(one),
      together(said("screen.question.step-planned-by"), space, byWhom(plannedBy, at)),
      takenIn === null
        ? null
        : projectNamed(
            takenIn,
            takenIn === within ? projectName(view) : (toldOf(known, takenIn, "project")?.project.name ?? null),
          ),
      one.day === null
        ? null
        : together(
            said("screen.question.step-by-day"),
            space,
            day(one.day.day),
            one.day.stands === "near" || one.day.stands === "past"
              ? together(space, tag(codeWord("steps", one.day.stands), { as: "attention" }))
              : null,
          ),
      waiting ? said(codeWord("steps", "waiting")) : null,
      ended === null ? null : moment(ended),
      proposed?.machine === true ? said("screen.question.step-from-machine") : null,
    ),
    says: layout(
      "stack",
      here === null || stands === "planned"
        ? null
        : layout(
            "small",
            here.outcome === null
              ? said("screen.question.step-not-judged")
              : together(
                  said(codeWord("steps", here.outcome)),
                  here.judged === null ? null : together(called(" · "), byWhom(here.judged.by, here.judged.at)),
                  here.judged?.note == null
                    ? null
                    : together(
                        called(": "),
                        here.judged.note.words === null
                          ? said("screen.question.words-removed")
                          : written(`“${here.judged.note.words}”`),
                      ),
                ),
          ),
      foundLater === null ? null : layout("small", said("screen.question.step-found-later"), space, moment(foundLater)),
      isWorked(question) ? moving(view, question.question, one) : null,
    ),
  });
}

/** Steps that do the work already or work like it, for the member to use one of them, or to say that theirs is another. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
function likeIt(view: QuestionView, question: string, key: string, apart: string): View | null {
  const { memory, readings, remember } = view;
  if (memory.alike?.key !== key) return null;
  return layout(
    "box",
    layout("small", said("screen.question.steps-alike")),
    courtOver(view, OPS.referStep),
    state(asked(readings.alike), ({ steps, more }) => [
      layout(
        "sheet",
        ...steps.map(({ step }) =>
          row({
            key: `alike-${step.step}`,
            words: workOf(step),
            beneath: line(said(codeWord("steps", step.state)), doneBy(step)),
            end:
              step.place.on === "project"
                ? null
                : act(OPS.referStep, {
                    key: `${key}-${step.step}`,
                    label: "screen.question.step-use",
                    args: () => ({ step: step.step, question }),
                    ...told(view, OPS.referStep),
                    then: () => remember({ alike: null, done: memory.done + 1 }),
                  }),
          }),
        ),
      ),
      more ? layout("small", said("screen.question.steps-alike-more")) : null,
      field({
        name: apart,
        label: "screen.question.steps-apart",
        takes: { any: [{ value: "yes", words: said("screen.question.steps-apart-yes") }] },
      }),
    ]),
  );
}
/** The field by which a member says so: of the very words it is shown for, since other words may be like other steps. */
const apartField = ({ memory }: QuestionView, key: string): string =>
  valueOf("apart", key, memory.alike?.work ?? null, memory.done);
/** The steps like it that a member said are other work. */
const apartIn = (
  { memory, readings }: QuestionView,
  key: string,
  apart: string,
  { ticked }: Given,
): readonly string[] =>
  memory.alike?.key === key && ticked(apart).length > 0
    ? (valueIn(readings.alike)?.steps ?? []).map(({ step }) => step.step)
    : [];

const PLAN = "plan";
function planning(view: QuestionView, question: string): View | null {
  const { memory, remember, address } = view;
  if (!mayDo(view, OPS.planStep)) return null;
  const of = (part: string): string => `step-${part}-${memory.done}`;
  const apart = apartField(view, PLAN);
  let work: string | null = null;
  return fold(
    "plan-step",
    "screen.question.step-plan",
    form(
      courtOver(view, OPS.planStep),
      field({
        name: of("work"),
        label: "screen.question.step-work",
        help: "screen.question.step-work-help",
        takes: "line",
        most: 500,
        ownWords: true,
      }),
      field({ name: of("day"), label: "screen.question.step-day", help: "screen.document.optional", takes: "day" }),
      field({
        name: of("start"),
        label: "screen.question.step-start",
        takes: { any: [{ value: "yes", words: said("screen.question.step-start-yes") }] },
      }),
      likeIt(view, question, PLAN, apart),
      layout(
        "acts",
        act(OPS.planStep, {
          args: (given) => {
            work = typedIn(given, of("work"));
            if (work === null) return { missing: "screen.question.step-work-needed" };
            return {
              work,
              place: { on: "questions" as const, questions: [question] },
              project: address.within,
              day: typedIn(given, of("day")),
              // Another wording may be like other steps, which the member hasn't looked at.
              apart: memory.alike?.work === work ? apartIn(view, PLAN, apart, given) : [],
              start: given.ticked(of("start")).length > 0,
            };
          },
          ...told(view, OPS.planStep),
          refused: ({ code }) => {
            if (code === "alike_unweighed" && work !== null) remember({ alike: { key: PLAN, work } });
          },
          then: () => remember({ alike: null, done: memory.done + 1 }),
        }),
      ),
    ),
  );
}

/** The step that is there already and that the question is suggested to refer to: its work, where it stands and who does
 *  it; or why it can't be told. */
function existing(
  view: QuestionView,
  step: string,
  of: "stepsProposed" | "stepsAside",
): { readonly shown: View; readonly isTold: boolean } {
  const all = valueIn(view.readings[of]);
  const read = asked(all?.each[stepsNamedIn(all.given).indexOf(step)]);
  return {
    isTold: read.is === "read",
    shown: state(read, (one) =>
      layout("small", together(workOf(one), called(" · "), line(said(codeWord("steps", one.state)), doneBy(one)))),
    ),
  };
}

const stepNamed = (proposal: Proposed["proposal"]): View =>
  proposal.propose === "step" ? written(proposal.work) : said(codeWord("steps.step-proposal.propose", "refer"));

/** A step that was suggested, which nobody does until a member takes it up: as it is, or with its work in other words;
 *  or that the question refer to one that is there already, which is shown before that is taken up. */
// canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takingUp(view: QuestionView, question: string, { id, proposal, aside }: Proposed): View | null {
  if (!mayDo(view, OPS.acceptStep)) return null;
  const { memory, remember, address } = view;
  const of = (part: string): string => `proposed-${part}-${id}-${memory.done}`;
  const then = () => remember({ alike: null, done: memory.done + 1 });
  const apart = apartField(view, id);
  const named =
    proposal.propose === "refer"
      ? existing(view, proposal.step, aside === undefined ? "stepsProposed" : "stepsAside")
      : null;
  let work = proposal.propose === "step" ? proposal.work : "";
  const taking = (key: string, taken: (given: Given) => Takes<"acceptStep">["taken"] | Missing, label?: Phrase): View =>
    act(OPS.acceptStep, {
      key,
      ...(label !== undefined && { label }),
      args: (given) => {
        const how = taken(given);
        return "missing" in how
          ? how
          : {
              proposal: id,
              taken: how,
              // Another wording may be like other steps, which the member hasn't looked at.
              apart: memory.alike?.work === work ? apartIn(view, id, apart, given) : [],
              project: address.within,
            };
      },
      ...told(view, OPS.acceptStep),
      refused: ({ code }) => {
        if (code === "alike_unweighed" && proposal.propose === "step") remember({ alike: { key: id, work } });
      },
      then,
    });
  return layout(
    "stack",
    named?.shown ?? null,
    likeIt(view, question, id, apart),
    named?.isTold === false
      ? null
      : layout(
          "acts",
          taking(id, () => {
            if (proposal.propose === "step") work = proposal.work;
            return { uptake: "as_proposed" };
          }),
        ),
    proposal.propose !== "step"
      ? null
      : fold(
          `own-${id}`,
          "screen.question.accept-in-own-words",
          form(
            field({
              name: of("work"),
              label: "screen.question.step-work",
              help: "screen.question.step-work-help",
              takes: "line",
              most: 500,
              ownWords: true,
              starts: proposal.work,
            }),
            ownWordsField(of("own")),
            layout(
              "acts",
              taking(
                `${id}-own`,
                (given) => {
                  const typed = typedIn(given, of("work"));
                  if (typed === null) return { missing: "screen.question.step-work-needed" };
                  work = typed;
                  return typed === proposal.work
                    ? { uptake: "as_proposed" }
                    : { uptake: changedAs(given, of("own")), content: { ...proposal, work: typed } };
                },
                "screen.question.accept-changed",
              ),
            ),
          ),
        ),
    aside !== undefined
      ? null
      : fold(
          `decline-${id}`,
          "screen.question.step-decline",
          form(
            whyField(of("why")),
            layout(
              "acts",
              act(OPS.declineStep, {
                key: id,
                args: (given) => ({ proposal: id, reason: typedIn(given, of("why")) }),
                then,
              }),
            ),
          ),
        ),
  );
}
/** One that was suggested and that nobody has decided on. */
function proposedRow(view: QuestionView, question: string, one: Proposed): View {
  const { id, proposal, machine, by, at } = one;
  return row({
    key: `proposed-${id}`,
    mark: machine ? origin({ by: "machine", facts: said("screen.question.step-by-machine") }) : null,
    words: stepNamed(proposal),
    beneath: line(
      machine ? null : together(said("screen.question.suggested-by"), space, member(by)),
      moment(at),
      explained(proposal.why),
    ),
    says: takingUp(view, question, one),
  });
}
/** Those that were suggested and declined, apart, each to be taken up as an open one is. */
function asideSteps(view: QuestionView, question: Question): View | null {
  const read = view.readings.stepsAside;
  const all = valueIn(read)?.given ?? [];
  return setAside(
    "steps",
    all.map((one) => {
      const { proposal } = one;
      const { suggestedBy, ...kept } = keptAside(one, "screen.question.step-by-machine");
      return {
        ...kept,
        words: stepNamed(proposal),
        says: [suggestedBy, layout("small", explained(proposal.why))].flatMap((part) => part ?? []),
        ...(isWorked(question) && { act: takingUp(view, question.question, one) }),
      };
    }),
    { rest: asideRest(view, read, "stepsAside", nextOf(all)) },
  );
}
/** Where the page is opened from no project: that an owner asks for a check from their project, with the way to each that
 *  the member owns and that draws on the question; `null` where they are known to own none. */
// canon:4yschd — The project owner asks for a check from someone with that expertise; it reaches them as a to-do
function checkFrom({ readings: { drawings } }: QuestionView, question: string): View | null {
  const read = valueIn(drawings);
  if (asked(drawings).is === "waiting" || read?.each.some(({ is }) => is === "waiting")) return null;
  const projects = (read?.each ?? []).map((one) => {
    const told = valueIn(one);
    return told?.of === "project" ? told.project : null;
  });
  const own = projects.flatMap((one) => (one?.position === "owner" ? [one] : []));
  const isWhole = read !== null && read.given.next === null && !projects.includes(null);
  if (own.length === 0 && isWhole) return null;
  return layout(
    "stack",
    layout("small", said("screen.question.check-from-project")),
    own.length === 0
      ? null
      : layout(
          "links",
          ...own.map(({ project, name }) =>
            link(screenAddress(AT.question, { subject: question, within: project }), withIcon("project", called(name))),
          ),
        ),
  );
}
/** The checks that owners of projects asked for, what was found, and asking for one. It gates nothing. */
// canon:v1cqjq — A project owner may ask for a check by naming an expertise
function checking(view: QuestionView, question: string): View {
  const { memory, readings, remember, address } = view;
  const project = address.within;
  const isOwner = valueIn(readings.project)?.position === "owner";
  const of = (part: string): string => `check-${part}-${memory.done}`;
  const missing: Missing = { missing: "screen.question.check-field-needed" };
  return subsection(
    "screen.question.checks",
    state(readings.checks, ({ checks }) =>
      checks.length === 0
        ? empty("screen.question.checks-none")
        : layout(
            "sheet",
            ...checks.map(({ task, by, at, expertise, note, takenBy, said: found }) =>
              row({
                key: `check-${task}`,
                mark: withIcon(found === null ? "clock" : found.says === "holds" ? "accepted" : "flagged", called("")),
                words: together(said("screen.question.check-of"), space, called(expertise)),
                beneath: line(
                  together(said("screen.question.check-asked-by"), space, byWhom(by, at)),
                  note === null ? null : written(`“${note}”`),
                  takenBy === null
                    ? said("screen.question.check-untaken")
                    : together(said("screen.question.check-taken-by"), space, member(takenBy)),
                ),
                says:
                  found === null
                    ? null
                    : layout(
                        "stack",
                        layout(
                          "small",
                          said(codeWord("feed", found.says)),
                          called(" · "),
                          moment(found.at),
                          called(": "),
                          written(`“${found.words}”`),
                        ),
                        layout(
                          "small",
                          said(
                            found.expertise === null
                              ? "screen.question.check-not-declared"
                              : found.confirmed
                                ? "screen.question.check-confirmed"
                                : "screen.question.check-declared",
                          ),
                        ),
                      ),
              }),
            ),
          ),
    ),
    project === null && mayDo(view, OPS.askForCheck) ? checkFrom(view, question) : null,
    project === null || !isOwner || !mayDo(view, OPS.askForCheck)
      ? null
      : fold(
          "ask-check",
          "screen.question.check-ask",
          form(
            courtOver(view, OPS.askForCheck),
            field({
              name: of("field"),
              label: "screen.question.check-field",
              help: "screen.question.check-field-help",
              takes: "line",
            }),
            field({
              name: of("note"),
              label: "screen.question.check-what",
              help: "screen.document.optional",
              takes: "lines",
              ownWords: true,
            }),
            layout(
              "acts",
              act(OPS.askForCheck, {
                args: (given) => {
                  const expertise = typedIn(given, of("field"));
                  return expertise === null
                    ? missing
                    : { project, of: { kind: "question", id: question }, expertise, note: typedIn(given, of("note")) };
                },
                ...told(view, OPS.askForCheck),
                then: () => remember({ done: memory.done + 1 }),
              }),
            ),
          ),
        ),
  );
}

/** What is being done toward an answer. */
export function doing(view: QuestionView, question: Question): View {
  const id = question.question;
  const proposed = valueIn(view.readings.stepsProposed)?.given;
  const offered = proposed ?? [];
  const isAside = (valueIn(view.readings.stepsAside)?.given ?? []).some(({ taken }) => taken === undefined);
  return section(
    "screen.question.steps",
    together(
      state(view.readings.steps, (read) => {
        const known = knownIn("steps", read);
        const { items, next } = read.given;
        return [
          items.length === 0
            ? empty("screen.question.steps-none")
            : together(
                isWorked(question)
                  ? courtOver(view, OPS.startStep, OPS.endStep, OPS.setStepAside, OPS.judgeOutcome)
                  : null,
                layout("sheet", ...items.map((one) => stepRow(view, question, known, one))),
              ),
          next === null ? null : layout("small", said("screen.question.steps-more")),
        ];
      }),
      isWorked(question) ? planning(view, id) : null,
      isWorked(question)
        ? layout("acts", act(OPS.askForSteps, { tone: "quiet", args: () => ({ over: "question" as const, id }) }))
        : null,
      askedHere(view, ["next_step"]),
      isWorked(question) && (isAside || offered.length > 0) ? courtOver(view, OPS.acceptStep) : null,
      !isWorked(question) || offered.length === 0
        ? null
        : subsection(
            "screen.question.steps-offered",
            layout("small", said("screen.question.steps-offered-says")),
            layout("sheet", ...offered.map((one) => proposedRow(view, id, one))),
          ),
      isWorked(question)
        ? suggestionsUntold(view.readings.stepsProposed, proposed, { view, list: "stepsProposed", key: "steps-pages" })
        : null,
      asideSteps(view, question),
      checking(view, id),
    ),
    { means: "screen.question.steps-means" },
  );
}

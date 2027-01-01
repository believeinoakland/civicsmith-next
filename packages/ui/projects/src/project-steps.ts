// Project: the steps suggested for it that nobody has decided on, each with its words, who or what suggested it and why,
// and both acts: taking it up, as it is or in other words, and declining it. Those on a question alone are decided on
// that question's page, where what is done for it already stands beside them.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  explained,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  moment,
  origin,
  type Phrase,
  row,
  said,
  section,
  state,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, courtBefore, line, orNull, space, turning } from "./parts.ts";
import { from, isIn, openIt, PAGE, type ProjectView, projectOf } from "./project-seen.ts";

type Proposed = Answer<"openStepProposals">[number];
type Step = Extract<Proposed["proposal"], { readonly propose: "step" }>;
type Uptake = Taken<"acceptStep">["taken"];

/** The question on whose page one is decided; `null` for one of the project's own or of the whole team. */
function questionOf({ proposal }: Proposed): string | null {
  if (proposal.propose === "refer") return proposal.question;
  return proposal.place.on === "questions" ? (proposal.place.questions[0] ?? null) : null;
}

/** The steps of the team that are like it, for the member to look at before they say that this is other work. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
function likeIt(view: ProjectView, id: string, apart: string): View | null {
  if (view.memory.alike?.key !== id) return null;
  return layout(
    "box",
    layout("small", said("screen.project.steps-alike")),
    state(asked(view.readings.stepsAlike), ({ steps, more }) => [
      layout(
        "sheet",
        ...steps.map(({ step }) =>
          row({
            key: `alike-${step.step}`,
            words: step.work.words === null ? said("screen.question.words-removed") : written(step.work.words),
            beneath: said(codeWord("steps", step.state)),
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

/** Taking one up, as it is or with its work in other words, and declining it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:w4erjg — The member accepts or rejects each suggestion
function deciding(view: ProjectView, id: string, proposal: Step): View {
  const { memory, readings, remember } = view;
  const of = (part: string): string => `step-${part}-${id}`;
  // What a member says of some words is said of those alone: others may be like other steps.
  const apart = `${of("apart")}-${memory.alike?.work ?? ""}`;
  const before = courtBefore(readings.court, OPS.acceptStep.name);
  let { work } = proposal;
  const isApart = ({ ticked }: Given): boolean =>
    memory.alike?.key === id && memory.alike.work === work && ticked(apart).length > 0;
  const taking = (key: string, take: (given: Given) => Uptake | Missing, label?: Phrase): View =>
    act(OPS.acceptStep, {
      key,
      ...(label !== undefined && { label }),
      args: (given) => {
        const taken = take(given);
        if ("missing" in taken) return taken;
        const like = asked(readings.stepsAlike);
        const seen = isApart(given) && like.is === "read" ? like.value.steps.map(({ step }) => String(step.step)) : [];
        return { proposal: id, taken, apart: seen, project: projectOf(view.address) };
      },
      ...before.after,
      refused: ({ code }) => {
        if (code === "alike_unweighed") remember({ alike: { key: id, work } });
      },
      then: () => remember({ alike: null }),
    });
  return layout(
    "stack",
    before.note,
    likeIt(view, id, apart),
    layout(
      "acts",
      taking(id, () => {
        work = proposal.work;
        return { uptake: "as_proposed" };
      }),
    ),
    fold(
      of("own"),
      "screen.question.accept-in-own-words",
      form(
        field({
          name: of("work"),
          label: "screen.question.step-work",
          takes: "line",
          most: 500,
          ownWords: true,
          starts: proposal.work,
        }),
        field({
          name: of("whose"),
          label: "screen.question.own-words",
          takes: { any: [{ value: "own", words: said("screen.question.own-words-yes") }] },
        }),
        layout(
          "acts",
          taking(
            `${id}-own`,
            ({ typed, ticked }) => {
              const own = orNull(typed(of("work")));
              if (own === null) return { missing: "screen.question.step-work-needed" };
              work = own;
              return own === proposal.work
                ? { uptake: "as_proposed" }
                : {
                    uptake: ticked(of("whose")).length > 0 ? "own_words" : "edited",
                    content: { ...proposal, work: own },
                  };
            },
            "screen.question.accept-changed",
          ),
        ),
      ),
    ),
    fold(
      of("decline"),
      "screen.question.step-decline",
      form(
        field({ name: of("why"), label: "screen.question.why-optional", takes: "lines", ownWords: true }),
        layout(
          "acts",
          act(OPS.declineStep, {
            key: id,
            args: ({ typed }) => ({ proposal: id, reason: orNull(typed(of("why"))) }),
          }),
        ),
      ),
    ),
  );
}

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposedRow(view: ProjectView, one: Proposed): View {
  const { id, proposal, machine, by, at } = one;
  const question = questionOf(one);
  return row({
    key: `step-proposed-${id}`,
    mark: machine ? origin({ by: "machine", facts: said("screen.question.step-by-machine") }) : null,
    words:
      proposal.propose === "step" ? written(proposal.work) : said(codeWord("steps.step-proposal.propose", "refer")),
    beneath: line(
      together(said(machine ? "screen.project.step-asked-by" : "screen.question.suggested-by"), space, called(by)),
      moment(at),
      explained(proposal.why),
    ),
    end: question === null ? null : openIt(from("question", projectOf(view.address), question)),
    says:
      question !== null
        ? layout("small", said("screen.project.step-on-question"))
        : proposal.propose === "step" && isIn(view)
          ? deciding(view, String(id), proposal)
          : null,
  });
}

/** What was suggested, apart from the project's own steps, and nothing while there is none. */
// canon:3c03sk — Proposal
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function stepsSuggested(view: ProjectView): View | null {
  const { memory, readings, remember } = view;
  const { stepsProposed: read } = readings;
  const isUnread = read.is === "refused" || read.is === "unreached";
  const all = read.is === "read" ? read.value : [];
  if (!isUnread && all.length === 0 && memory.stepsOn.length === 0) return null;
  const next = all.length < PAGE ? null : (all.at(-1)?.id ?? null);
  return section(
    "screen.project.steps-suggested",
    together(
      isUnread ? layout("small", said("screen.project.steps-suggested-unread")) : null,
      all.length === 0 ? null : layout("sheet", ...all.map((one) => proposedRow(view, one))),
      turning("steps", memory.stepsOn, next === null ? null : String(next), (stepsOn) => remember({ stepsOn })),
    ),
    { means: "screen.project.steps-suggested-means" },
  );
}

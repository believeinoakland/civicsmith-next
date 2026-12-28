// A flow of steps the team declares for one kind of happening: its steps with what each comes after, how soon, whether
// it is required and how much it holds; its basis; and declaring one, or its next version.

import { codeWord } from "@civicsmith/edge-words";
import type { Definition, DefinitionRead, Stage, StageHolds, StageRequired } from "@civicsmith/substrate-calendar";
import type { EntityKind } from "@civicsmith/substrate-entities";
import {
  act,
  type Choice,
  called,
  field,
  figure,
  form,
  layout,
  link,
  moment,
  press,
  row,
  said,
  section,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { gapless, inLine, kindWord, removedSaid, screenOfDocument, timelineOf } from "./parts.ts";
import { opens, sourceOn } from "./timeline-forms.ts";
import { recorded, type StepDraft, type TimelineView } from "./timeline-page.ts";

const REQUIRED = {
  always: true,
  usually: true,
  sometimes: true,
  never: true,
  unless_exception: true,
} as const satisfies Readonly<Record<StageRequired, true>>;
const HOLDS = { one: true, at_most_one: true, any: true } as const satisfies Readonly<Record<StageHolds, true>>;
const UNITS = ["days", "business_days", "months"] as const;
/** Whether a step's choice of how soon it is expected names a time, which is counted from the step it comes after. */
const isTimed = (due: string): boolean => due === "before" || UNITS.some((unit) => unit === due);

const nameOf = (stages: readonly Stage[], key: string): View => {
  const at = stages.findIndex((one) => one.key === key);
  const stage = stages[at];
  return stage === undefined ? said("screen.subject.no-name") : called(`${at + 1} · ${stage.name}`);
};
/** What a step comes after, and how soon. */
export const comesAfter = (stages: readonly Stage[], { after, timing }: Stage): ViewPart =>
  after.length === 0
    ? null
    : together(
        timing === null
          ? said("screen.timeline.after")
          : timing.due === "before"
            ? said("screen.timeline.by-day-of")
            : together(
                said("screen.timeline.within"),
                gapless,
                figure(timing.amount),
                gapless,
                said(codeWord("calendar", timing.unit)),
                gapless,
                said("screen.timeline.of"),
              ),
        ...after.flatMap((key, nth) => [nth === 0 ? gapless : called(", "), nameOf(stages, key)]),
      );

/** The steps of a flow, its basis, and revising it. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
// canon:hbf6m5 — A progression definition is the team's authored claim of the declared flow; its instances are the observed flow
export function flowShown(view: TimelineView, flow: DefinitionRead): View {
  const { stages, basis } = flow;
  return together(
    layout(
      "note",
      said({ key: "screen.timeline.version-by", values: { version: String(flow.version), member: flow.by } }),
      gapless,
      moment(flow.at),
    ),
    section(
      "screen.timeline.steps",
      layout(
        "sheet",
        ...stages.map((stage, nth) =>
          row({
            key: stage.key,
            mark: withIcon("timeline"),
            words: inLine(strong(called(`${nth + 1} · ${stage.name}`)), comesAfter(stages, stage)),
            beneath: [
              together(said("screen.timeline.required"), called(": "), said(codeWord("calendar", stage.required))),
              together(said("screen.timeline.holds"), called(": "), said(codeWord("calendar", stage.holds))),
              stage.relation === null ? null : called(stage.relation),
            ],
          }),
        ),
      ),
      { means: "screen.timeline.steps-means" },
    ),
    section(
      "screen.timeline.basis",
      together(
        removedSaid(flow.removed, view.liking.language),
        "statement" in basis
          ? together(
              written(basis.statement),
              "document" in basis.cites
                ? layout(
                    "links",
                    link(
                      screenOfDocument(basis.cites.document),
                      withIcon("document", said("screen.timeline.basis-source")),
                    ),
                  )
                : null,
            )
          : undetermined(
              said(
                "withheld" in basis
                  ? "screen.timeline.basis-withheld"
                  : "notStated" in basis
                    ? "screen.timeline.basis-not-stated"
                    : "screen.timeline.basis-not-recorded",
              ),
            ),
      ),
    ),
    layout("acts", opensFlow(view, flow)),
    view.memory.form === "flow" ? section("screen.timeline.revise", writing(view, flow)) : null,
  );
}

const draftOf = ({ key, name, after, timing, required, holds }: Stage): StepDraft => ({
  key,
  name,
  after,
  amount: timing?.due === "after" ? timing.amount : null,
  due: timing === null ? "none" : timing.due === "before" ? "before" : timing.unit,
  required,
  holds,
});
/** A key that no step of the flow has or had, in this version or an earlier one: what was placed in a step stands in it by
 *  its key, so a new step must never take that of another. It says in which version the step came, and which it was. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
const freshKey = (flow: Definition | null, begun: number): string =>
  flow === null ? `step-${begun + 1}` : `step-${flow.version + 1}-${begun + 1}`;
const blank = (flow: Definition | null, begun: number): StepDraft => ({
  key: freshKey(flow, begun),
  name: "",
  after: [],
  amount: null,
  due: "",
  required: "",
  holds: "",
});
/** The steps a step may be said to come after: those before it, and any it was declared to come after already. */
const beforeIt = (steps: readonly StepDraft[], at: number): readonly { readonly key: string; readonly nth: number }[] =>
  steps.flatMap(({ key }, nth) => (nth < at || steps[at]?.after.includes(key) ? [{ key, nth }] : []));

/** Opens the writing of a flow, with the steps it has now where one is revised. */
export const opensFlow = (view: TimelineView, flow: Definition | null): View => {
  const { memory, remember } = view;
  if (memory.form === "flow") return opens(view, "flow", "screen.timeline.define");
  return press({
    key: "open-flow",
    label: flow === null ? "screen.timeline.define" : "screen.timeline.revise",
    means: "screen.timeline.opens-form",
    does: () =>
      remember({
        ...recorded(memory),
        form: "flow",
        steps: flow === null ? [blank(null, 0)] : flow.stages.map(draftOf),
        begun: flow === null ? 1 : 0,
      }),
  });
};

/** A flow's key, made of its name: lower-case words joined by hyphens. */
export const keyFor = (name: string): string =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-+|-+$/g, "");

const KINDS: readonly EntityKind[] = [
  "contract",
  "proceeding",
  "fund",
  "parcel",
  "ordinance",
  "body",
  "institution",
  "office",
  "person",
];

/** Writing a flow, or its next version. */
export function writing(view: TimelineView, flow: Definition | null): View {
  const { memory, remember, go } = view;
  const { made, steps, begun } = memory;
  const change = (at: number, some: Partial<StepDraft>): void =>
    remember({ steps: steps.map((one, nth) => (nth === at ? { ...one, ...some } : one)) });
  const chosen = (
    at: number,
    part: "due" | "required" | "holds",
    label: Parameters<typeof said>[0],
    one: readonly Choice[],
  ): View =>
    field({
      name: `${part}-${steps[at]?.key}-${made}`,
      label,
      takes: { one },
      choices: "menu",
      atOnce: { stands: steps[at]?.[part] ?? "", choose: (value) => change(at, { [part]: value }) },
    });
  const stepFields = (step: StepDraft, at: number): View =>
    subsection(
      { key: "screen.timeline.step-number", values: { number: String(at + 1) } },
      together(
        field({
          name: `name-${step.key}-${made}`,
          label: "screen.timeline.step-name",
          takes: "line",
          starts: step.name,
        }),
        beforeIt(steps, at).length === 0
          ? null
          : field({
              name: `after-${step.key}-${made}`,
              label: "screen.timeline.step-after",
              takes: {
                any: beforeIt(steps, at).map(({ key, nth }) => ({
                  value: key,
                  words: said({ key: "screen.timeline.step-number", values: { number: String(nth + 1) } }),
                })),
              },
              held: step.after,
            }),
        beforeIt(steps, at).length === 0 && !isTimed(step.due)
          ? null
          : chosen(at, "due", "screen.timeline.step-due", [
              { value: "none", words: said("screen.timeline.due-none") },
              { value: "before", words: said("screen.timeline.due-before") },
              ...UNITS.map((unit) => ({
                value: unit,
                words: together(said("screen.timeline.due-within"), gapless, said(codeWord("calendar", unit))),
              })),
            ]),
        UNITS.some((unit) => unit === step.due)
          ? field({
              name: `amount-${step.key}-${made}`,
              label: "screen.timeline.step-amount",
              takes: "number",
              ...(step.amount !== null && { starts: String(step.amount) }),
            })
          : null,
        chosen(
          at,
          "required",
          "screen.timeline.required",
          Object.keys(REQUIRED).map((value) => ({ value, words: said(codeWord("calendar", value as StageRequired)) })),
        ),
        chosen(
          at,
          "holds",
          "screen.timeline.holds",
          Object.keys(HOLDS).map((value) => ({ value, words: said(codeWord("calendar", value as StageHolds)) })),
        ),
      ),
    );
  return form(
    flow === null
      ? field({
          name: `flow-${made}`,
          label: "screen.timeline.flow-name",
          help: "screen.timeline.flow-name-help",
          takes: "line",
        })
      : null,
    field({
      name: `follows-${made}`,
      label: "screen.timeline.follows-kinds",
      help: "screen.timeline.follows-kinds-help",
      takes: { any: KINDS.map((kind) => ({ value: kind, words: kindWord(kind) })) },
      ...(flow !== null && { held: flow.follows }),
    }),
    ...steps.map(stepFields),
    layout(
      "acts",
      press({
        key: "step-more",
        label: "screen.timeline.step-add",
        means: "screen.timeline.step-add-means",
        does: () => remember({ steps: [...steps, blank(flow, begun)], begun: begun + 1 }),
      }),
      steps.length < 2
        ? null
        : press({
            key: "step-less",
            label: "screen.timeline.step-drop",
            means: "screen.timeline.step-drop-means",
            tone: "quiet",
            does: () => remember({ steps: steps.slice(0, -1) }),
          }),
    ),
    field({
      name: `statement-${made}`,
      label: "screen.timeline.basis",
      help: flow === null ? "screen.timeline.basis-first" : "screen.timeline.basis-help",
      takes: "lines",
      ownWords: true,
    }),
    sourceOn(view, "screen.subject.source"),
    layout(
      "acts",
      act(OPS.declareProgression, {
        key: "flow",
        label: flow === null ? "screen.timeline.declare" : "screen.timeline.declare-next",
        tone: "primary",
        // The basis's statement is the reason.
        reason: "own",
        args: ({ typed, ticked }) => {
          const name = flow === null ? typed(`flow-${made}`).trim() : flow.name;
          const key = flow === null ? keyFor(name) : flow.key;
          if (key === "") return { missing: "screen.timeline.flow-name-needed" };
          const follows = ticked(`follows-${made}`);
          if (follows.length === 0) return { missing: "screen.timeline.follows-needed" };
          const written = steps.map((step, at) => {
            const offered = beforeIt(steps, at).map((one) => one.key);
            return {
              step,
              name: typed(`name-${step.key}-${made}`).trim(),
              amount: Number(typed(`amount-${step.key}-${made}`)),
              isFirst: offered.length === 0 && !isTimed(step.due),
              after:
                offered.length === 0 ? [] : ticked(`after-${step.key}-${made}`).filter((one) => offered.includes(one)),
            };
          });
          const complete = written.every(
            ({ step, name: words, amount, isFirst }) =>
              words !== "" &&
              step.required !== "" &&
              step.holds !== "" &&
              (isFirst || step.due !== "") &&
              (!UNITS.some((unit) => unit === step.due) || (Number.isInteger(amount) && amount > 0)),
          );
          if (!complete) return { missing: "screen.timeline.steps-needed" };
          // A time is counted from the step before: without one it would be dropped, and the member never told.
          if (written.some(({ step, after }) => isTimed(step.due) && after.length === 0))
            return { missing: "screen.timeline.step-after-needed" };
          const statement = typed(`statement-${made}`).trim();
          const source = memory.source.chosen;
          if (flow !== null && statement === "") return { missing: "screen.timeline.basis-needed" };
          if ((statement !== "") !== (source !== null)) return { missing: "screen.timeline.basis-both" };
          return {
            key,
            name,
            follows,
            stages: written.map(({ step, name: words, amount, after }) => {
              const before = flow?.stages.find((one) => one.key === step.key);
              return {
                key: step.key,
                name: words,
                after,
                holds: step.holds,
                timing:
                  step.due === "none" || step.due === ""
                    ? null
                    : step.due === "before"
                      ? { due: "before" }
                      : { due: "after", amount, unit: step.due },
                required: step.required,
                obligation: before?.obligation ?? null,
                relation: before?.relation ?? null,
                nature: before?.nature ?? "referential",
              };
            }),
            basis: source === null ? null : { statement, cites: source.passage },
            revises: flow?.version ?? null,
          };
        },
        then: ({ written: { definition } }) => {
          remember({ ...recorded(memory), form: "" });
          if (flow === null) go(timelineOf([definition.key]));
        },
      }),
    ),
  );
}

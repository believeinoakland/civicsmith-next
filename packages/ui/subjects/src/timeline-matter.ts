// One thing followed through a flow of steps: each step with what stands in it, how sure the whole chain is, what it
// finds, and what the team decided of that; with placing a document in a step, recording a lawful skip, and setting a
// finding aside. And the list of the flows that the things on a timeline are followed through.

import { codeWord } from "@civicsmith/edge-words";
import type { Definition, Instance, Stage, StageReading } from "@civicsmith/substrate-calendar";
import type { EntityKind, Page } from "@civicsmith/substrate-entities";
import {
  act,
  type Choice,
  called,
  field,
  form,
  layout,
  link,
  moment,
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  tabs,
  tag,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { chooseWhom } from "./choosing.ts";
import { dayTold } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  documentNamed,
  gapless,
  gradeOf,
  type IconName,
  inLine,
  type Named,
  type Names,
  note,
  noticed,
  pager,
  removedSaid,
  standsBy,
  timelineOf,
} from "./parts.ts";
import { opens, sourceOn } from "./timeline-forms.ts";
import { eventSaid, isEvent, knownIn, recorded, type TimelineView } from "./timeline-page.ts";
import { comesAfter, flowShown } from "./timeline-steps.ts";

/** What stands in a step, by its name. */
const placedIn = (names: Names, id: string): View => {
  if (!isEvent(id)) return documentNamed(names, id);
  const event = names.event(id);
  // Its page says more of one that was withdrawn, and of any other that the member can't see no more than this.
  if (event === "unseen") return link(timelineOf([id]), said("screen.explore.an-event"));
  return typeof event === "string" ? said("screen.timeline.event-untold") : eventSaid({ event, names });
};

const ICONS: Readonly<Record<StageReading["state"], IconName>> = {
  present: "accepted",
  not_yet_due: "timeline",
  overdue: "undetermined",
  missing: "undetermined",
  skipped_with_exception: "accepted",
  skipped_without_exception: "undetermined",
  owes_nothing: "timeline",
  undetermined: "undetermined",
};
/** Whether a step's state raises a question. */
// canon:xfekpe — A later stage present and an earlier one absent is a finding
// canon:7t12ha — A skipped stage is a finding only without an exception document
const finds = ({ state: at }: StageReading): boolean =>
  at === "missing" || at === "overdue" || at === "skipped_without_exception";

/** The steps of which it can't be told whether they are missing or late: counted apart, and never as having no finding. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const unsureOf = (stages: readonly StageReading[]): ViewPart => {
  const count = stages.filter(({ state: at }) => at === "undetermined").length;
  return count === 0
    ? null
    : undetermined(said({ key: "screen.timeline.findings-unsure", values: { count: String(count) } }));
};

const stageOf = ({ stages }: Definition, key: string): Stage | undefined => stages.find((one) => one.key === key);
const titleOf = (flow: Definition, key: string): View => {
  const at = flow.stages.findIndex((one) => one.key === key);
  return at < 0 ? said("screen.subject.no-name") : called(`${at + 1} · ${flow.stages[at]?.name ?? ""}`);
};

function stepRow(flow: Definition, names: Names, reading: StageReading, language: string): View {
  const stage = stageOf(flow, reading.stage);
  return row({
    key: reading.stage,
    mark: withIcon(ICONS[reading.state]),
    words: inLine(
      strong(titleOf(flow, reading.stage)),
      stage === undefined
        ? null
        : together(said("screen.timeline.required"), called(": "), said(codeWord("calendar", stage.required))),
      stage === undefined ? null : comesAfter(flow.stages, stage),
    ),
    end: tag(codeWord("calendar.stage-reading.state", reading.state), {
      as: finds(reading) ? "attention" : reading.state === "present" ? "good" : "plain",
    }),
    beneath: [
      ...reading.placed.map((id) => placedIn(names, id)),
      reading.placed.length === 0 ? said("screen.timeline.none-in-step") : null,
      reading.due === null ? null : together(said("screen.timeline.expected-by"), gapless, dayTold(reading.due)),
      reading.why === null ? null : undetermined(said(codeWord("calendar", reading.why))),
      reading.state === "overdue" ? noticed() : null,
      reading.over ? said("screen.timeline.step-over") : null,
      reading.unchecked === undefined ? null : undetermined(said("screen.subject.unchecked")),
      removedSaid(reading.removed, language),
    ],
  });
}

const chooseStep = (flow: Definition, name: string): View =>
  field({
    name,
    label: "screen.timeline.which-step",
    takes: { one: flow.stages.map(({ key }): Choice => ({ value: key, words: titleOf(flow, key) })) },
    choices: "menu",
  });

// canon:52k8h8 — Instance
function placing(view: TimelineView, flow: Definition, entity: string): View {
  const { memory, remember } = view;
  const { made, says } = memory;
  const { all, notes } = knownIn(view);
  const events = [...all.values()];
  return form(
    chooseStep(flow, `step-${made}`),
    field({
      name: `what-${made}`,
      label: "screen.timeline.place-what",
      takes: {
        one: [
          { value: "document", words: said("screen.timeline.place-document") },
          { value: "event", words: said("screen.timeline.place-event") },
        ],
      },
      choices: "plain",
      atOnce: { stands: says, choose: (value) => remember({ says: value }) },
    }),
    says === "document" ? sourceOn(view, "screen.timeline.place-document") : null,
    says === "event"
      ? together(
          field({
            name: `item-${made}`,
            label: "screen.timeline.which-event",
            takes: { one: events.map((known) => ({ value: known.event.id, words: eventSaid(known) })) },
            choices: "menu",
          }),
          ...notes,
        )
      : null,
    layout(
      "acts",
      act(OPS.placeInStage, {
        key: "thread",
        label: "screen.timeline.thread",
        tone: "primary",
        args: ({ chosen, reason }) => {
          const stage = chosen(`step-${made}`);
          if (stage === null || stage === "") return { missing: "screen.timeline.step-needed" };
          const item = says === "event" ? chosen(`item-${made}`) : (memory.source.chosen?.passage.document ?? null);
          if (item === null || item === "") return { missing: "screen.timeline.place-needed" };
          return { progression: flow.key, entity, stage, item, reason };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

// canon:6t0d38 — Exception document
function skipping(view: TimelineView, flow: Definition, entity: string): View {
  const { memory, remember } = view;
  return form(
    chooseStep(flow, `step-${memory.made}`),
    sourceOn(view, "screen.timeline.skip-source"),
    layout(
      "acts",
      act(OPS.dischargeStage, {
        key: "skip",
        label: "screen.timeline.skip",
        tone: "primary",
        args: ({ chosen, reason }) => {
          const stage = chosen(`step-${memory.made}`);
          if (stage === null || stage === "") return { missing: "screen.timeline.step-needed" };
          const source = memory.source.chosen;
          return source === null
            ? { missing: "screen.subject.source-needed" }
            : { progression: flow.key, entity, stage, document: source.passage, reason };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

/** What a step's absence or lateness raises, with the team's decision on it, and deciding. */
// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
// canon:p7atyb — A decision records the definition's version the member saw, and is refused if that version is not current
// canon:drcy2j — Derived questions are gathered one per progression and stage
function finding(flow: Definition, { version, decisions }: Instance, reading: StageReading, language: string): View {
  return row({
    key: `finding ${reading.stage}`,
    mark: withIcon("undetermined"),
    words: together(
      titleOf(flow, reading.stage),
      called(": "),
      said(codeWord("calendar.stage-reading.state", reading.state)),
    ),
    beneath: [
      reading.due === null ? null : together(said("screen.timeline.expected-by"), gapless, dayTold(reading.due)),
      reading.level === null ? null : said("screen.timeline.finding-level"),
      removedSaid(reading.removed, language),
      ...decisions
        .filter(({ stage }) => stage === reading.stage)
        .map(({ decision, by, at, reason, current }) =>
          together(
            said(codeWord("calendar", decision)),
            called(` · ${by} · `),
            moment(at),
            called(": "),
            written(reason),
            current ? null : together(gapless, said("screen.timeline.decision-old")),
          ),
        ),
    ],
    says: layout(
      "acts",
      ...(["dismissed", "kept"] as const).map((decision) =>
        act(OPS.decideQuestion, {
          key: decision,
          label: decision === "dismissed" ? "screen.timeline.set-aside" : "screen.timeline.keep-open",
          tone: "quiet",
          args: ({ reason }) => ({ progression: flow.key, stage: reading.stage, version, decision, reason }),
        }),
      ),
    ),
  });
}

function theMatter(view: TimelineView, flow: Definition, { given: instance, names }: Named<Instance>): View {
  const { memory } = view;
  const filled = instance.stages.filter(({ placed }) => placed.length > 0).length;
  const found = instance.stages.filter(finds);
  return together(
    note("screen.timeline.findings-say"),
    section(
      "screen.timeline.steps",
      together(
        standsBy(),
        layout("sheet", ...instance.stages.map((reading) => stepRow(flow, names, reading, view.liking.language))),
        layout(
          "acts",
          opens(view, "thread", "screen.timeline.thread", true),
          opens(view, "skip", "screen.timeline.skip"),
        ),
        memory.form === "thread" ? section("screen.timeline.thread", placing(view, flow, instance.entity)) : null,
        memory.form === "skip" ? section("screen.timeline.skip", skipping(view, flow, instance.entity)) : null,
      ),
      { means: "screen.timeline.steps-means" },
    ),
    // canon:ywy608 — An instance inherits the weakest connection grade along its chain
    section(
      "screen.timeline.chain",
      filled < 2 || instance.grade === null
        ? undetermined(said(filled < 2 ? "screen.timeline.chain-short" : "screen.subject.grade-untold"))
        : paragraph(together(gradeOf(instance.grade), gapless, said("screen.timeline.chain-weakest"))),
    ),
    section(
      "screen.timeline.findings",
      together(
        unsureOf(instance.stages),
        found.length > 0
          ? together(
              note("screen.timeline.decision-holds"),
              layout("sheet", ...found.map((reading) => finding(flow, instance, reading, view.liking.language))),
            )
          : unsureOf(instance.stages) === null
            ? note("screen.timeline.findings-none")
            : null,
      ),
      { means: "screen.timeline.findings-means" },
    ),
  );
}

/** One thing followed through a flow, or the flow's own steps. */
export function matterOn(view: TimelineView): View {
  const { memory, remember, readings } = view;
  const matter = atTimes(readings.matter);
  return state(atTimes(readings.flow) ?? { is: "waiting" }, (flow) =>
    matter === undefined
      ? together(flowShown(view, flow), followingThrough(view, flow))
      : tabs({
          name: "matter",
          label: "screen.timeline.views",
          tabs: [
            { value: "matter", words: "screen.timeline.view-matter" },
            { value: "flow", words: "screen.timeline.view-flow" },
          ],
          stands: memory.tab,
          choose: (tab) => remember({ tab, form: "" }),
          body:
            memory.tab === "flow"
              ? flowShown(view, flow)
              : state(matter, (instance) => theMatter(view, flow, instance)),
        }),
  );
}

/** Choosing something to be followed through this flow, among the kinds it follows: it is shown in its steps at once, and
 *  nothing is recorded by that. */
// canon:1t7tht — An instance is assembled by following one entity
function followingThrough({ memory, remember, readings, go }: TimelineView, { key, follows }: Definition): View {
  const kinds = follows.length === 0 ? null : (follows as readonly EntityKind[]);
  return section(
    "screen.timeline.follow-something",
    chooseWhom({
      key: "whom",
      label: "screen.timeline.follow-what",
      help: "screen.timeline.whose-help",
      stands: memory.whom,
      change: (whom) => (whom.chosen === null ? remember({ whom, kinds }) : go(timelineOf([whom.chosen.id], key))),
      found: atTimes(readings.whom),
      kinds,
      but: null,
    }),
  );
}

/** For each thing on the timeline, the progressions declared that follow its kind and that it isn't shown to be followed
 *  through: a link each to its steps. Nothing where none is declared for any of them. */
function toFollow({ memory, readings }: TimelineView, instances: Page<Instance>): ViewPart {
  const [declared, subjects] = [atTimes(readings.progressions), atTimes(readings.subjects)];
  if (declared === undefined || declared.is === "waiting" || subjects?.is !== "read") return null;
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if (declared.is !== "read") return note("screen.timeline.progressions-unread");
  const { items, next } = declared.value;
  const isFollowed = (entity: string, key: string): boolean =>
    instances.items.some((one) => one.entity === entity && one.progression === key);
  const offered = subjects.value.flatMap(({ id, label, kind }) => {
    if (kind === null) return [];
    const open = items.filter(
      ({ key, follows }) => (follows.length === 0 || follows.includes(kind)) && !isFollowed(id, key),
    );
    return open.length === 0 ? [] : [{ id, label, open }];
  });
  if (offered.length === 0) return next === null ? null : note("screen.timeline.progressions-cut");
  return layout(
    "stack",
    ...offered.flatMap(({ id, label, open }) => [
      subjects.value.length === 1
        ? note("screen.timeline.follow-through")
        : layout(
            "note",
            label === null ? said("screen.subject.no-name") : called(label),
            called(": "),
            said("screen.timeline.follow-through"),
          ),
      layout("links", ...open.map(({ key, name }) => link(timelineOf([id], key), withIcon("timeline", called(name))))),
    ]),
    // Of the things followed already only one page was read, so one may be offered that stands on another.
    instances.next === null && memory.turnedFlows.length === 0 ? null : note("screen.timeline.follow-some"),
    next === null ? null : note("screen.timeline.progressions-cut"),
  );
}

export const flowKey = (key: string): string => `flow ${key}`;
/** The flows that the things on the timeline are followed through, each leading to its steps. */
// canon:1t7tht — An instance is assembled by following one entity
export function flowsOn(view: TimelineView): ViewPart {
  const { readings, memory, remember } = view;
  const flows = atTimes(readings.flows);
  if (flows === undefined) return null;
  const subjects = atTimes(readings.subjects);
  const labelled = (id: string): View => {
    const label = subjects?.is === "read" ? subjects.value.find((one) => one.id === id)?.label : null;
    return label === null || label === undefined ? said("screen.subject.no-name") : called(label);
  };
  return section(
    "screen.timeline.flows",
    state(flows, ({ given, given: { items, next }, more }) =>
      together(
        items.length === 0 && memory.turnedFlows.length === 0
          ? note("screen.timeline.flows-none")
          : layout(
              "sheet",
              ...items.map(({ progression, entity, stages }) => {
                const read = more[flowKey(progression)];
                const filled = stages.filter(({ placed }) => placed.length > 0).length;
                const found = stages.filter(finds).length;
                return row({
                  key: `${progression} ${entity}`,
                  mark: withIcon("timeline"),
                  words: link(timelineOf([entity], progression), labelled(entity)),
                  beneath: [
                    read?.is === "read" ? called(read.value.flow.name) : called(progression),
                    said({
                      key: "screen.timeline.steps-filled",
                      values: { count: String(filled), of: String(stages.length) },
                    }),
                    found > 0
                      ? said({ key: "screen.timeline.findings-count", values: { count: String(found) } })
                      : unsureOf(stages) === null
                        ? said("screen.timeline.findings-none")
                        : null,
                    unsureOf(stages),
                    removedSaid(
                      stages.flatMap(({ removed }) => removed),
                      view.liking.language,
                    ),
                  ],
                });
              }),
            ),
        pager("flows", memory.turnedFlows, next, (turnedFlows) => remember({ turnedFlows })),
        toFollow(view, given),
      ),
    ),
    { means: "screen.timeline.flows-means" },
  );
}

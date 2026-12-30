// The scenarios of a plan: what the team chose, laid out in phases, each with what it waits for and its checkpoint, whose
// condition is words and which a member alone judges; those set aside, kept whole.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  day,
  field,
  fold,
  form,
  gap,
  layout,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  tabs,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { lastDayOf } from "./clocks.ts";
import { OPS } from "./ops.ts";
import { byWhom, courtBefore, joined, line, lineApart, small, space, wordsOf } from "./parts.ts";
import { optionNamed, phaseOf } from "./plan-going.ts";
import { beginLaying, layingForm } from "./plan-laying.ts";
import { matterById } from "./plan-matters.ts";
import { isMe, missing, reasonOf, someWithheld, todayAt, withWhom } from "./plan-parts.ts";
import type { Known, Phase, PlanView, Scenario } from "./plan-seen.ts";
import { dutyNamed } from "./things.ts";

type Checkpoint = NonNullable<Phase["checkpoint"]>;

/** What a phase's start hangs on, in words. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
function startsSaid(view: PlanView, known: Known, { phases }: Scenario, { starts }: Phase): View {
  if (starts === null) return together(said("screen.plan.starts-on"), space, gap("withheld"));
  const other = (words: Phrase, key: unknown): View => together(said(words), space, phaseOf(phases, String(key)));
  switch (starts.on) {
    case "start":
      return said("screen.plan.starts-with");
    case "after":
      return other("screen.plan.starts-after", starts.phase);
    case "judged":
      return other(starts.met ? "screen.plan.starts-met" : "screen.plan.starts-not-met", starts.phase);
    case "matter": {
      const { matter, reaches } = starts;
      const isPlain = reaches === "acting" || reaches === "stopped" || reaches === "fixed" || reaches === "ended";
      return joined(
        [
          said("screen.plan.starts-matter"),
          matterById(view, known, String(matter)),
          said(isPlain ? codeWord("plans", reaches) : codeWord("escalation", reaches)),
        ],
        " · ",
      );
    }
    case "occurrence":
      return joined(
        [
          said(starts.occurrence === null ? "screen.plan.starts-duty" : "screen.plan.starts-duty-once"),
          dutyNamed(known.things, String(starts.obligation)),
          said(codeWord("obligations", starts.state)),
        ],
        " · ",
      );
  }
}
/** Whether it started, and on which day; that it can't be told; or that what it waits for is owed no more. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
const startedSaid = ({ started, on, sourceEnded }: Phase): View =>
  sourceEnded !== null
    ? together(
        said("screen.plan.phase-never"),
        space,
        lastDayOf({ exact: sourceEnded.exact }),
        space,
        day(sourceEnded.lastDay),
      )
    : started === "undetermined"
      ? undetermined(said("screen.plan.phase-untold"))
      : started
        ? together(said("screen.plan.phase-started"), ...(on === null ? [] : [space, day(on)]))
        : said("screen.plan.phase-not-started");

// ---- a checkpoint ----

/** Judging a checkpoint, once its day has come: whether its condition is met, which nothing chooses beforehand, and a note,
 *  which judging it again needs. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function judging(view: PlanView, { plan }: Known, { scenario }: Scenario, { key }: Phase, isAgain: boolean): View {
  const of = `${scenario}-${key}`;
  const before = courtBefore(view.readings.court, OPS.judgeCheckpoint.name);
  return fold(
    `judge-${of}`,
    isAgain ? "screen.plan.judge-again" : "screen.plan.judge",
    form(
      small(said("screen.plan.judge-says")),
      field({
        ...{ name: `met-${of}`, label: "screen.plan.judge-which", choices: "plain" },
        takes: {
          one: [
            { value: "yes", words: said("screen.plan.judged-met") },
            { value: "no", words: said("screen.plan.judged-not") },
          ],
        },
      }),
      field({
        ...{ name: `note-${of}`, takes: "lines", most: 2_000, ownWords: true },
        label: isAgain ? "screen.plan.judge-why" : "screen.question.why-optional",
      }),
      before.note,
      act(OPS.judgeCheckpoint, {
        key: of,
        args: ({ chosen, typed }) => {
          const says = chosen(`met-${of}`);
          if (says === null) return missing("screen.plan.judge-needed");
          const note = reasonOf(typed(`note-${of}`));
          if (isAgain && note === null) return missing("screen.plan.judge-why-needed");
          return {
            ...{ plan: String(plan.plan), seen: String(plan.seen), scenario: String(scenario), phase: String(key) },
            ...{ met: says === "yes", note },
          };
        },
        ...before.after,
      }),
    ),
  );
}

// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
function checkpointShown(
  view: PlanView,
  known: Known,
  of: Scenario,
  phase: Phase,
  { afterDays, condition, day: on, with: whose, judged }: Checkpoint,
  mayAct: boolean,
): View {
  const { plan } = known;
  const hasCome = on !== null && on <= todayAt(view);
  const mayTake = mayAct && judged === null && !isMe(view.me, whose);
  return layout(
    "box",
    lineApart(strong(said({ key: "screen.plan.checkpoint-after", values: { count: afterDays } })), wordsOf(condition)),
    small(
      line(
        on !== null
          ? together(said("screen.plan.checkpoint-day"), space, day(on))
          : phase.started === false
            ? said("screen.plan.checkpoint-later")
            : undetermined(said("screen.plan.day-untold")),
        judged !== null
          ? null
          : whose === null
            ? said("screen.plan.nobody-took")
            : withWhom("screen.plan.goes-to-whom", whose),
      ),
    ),
    judged === null
      ? null
      : small(
          strong(said(judged.met ? "screen.plan.judged-met" : "screen.plan.judged-not")),
          byWhom(String(judged.by), judged.at),
          judged.note === null ? null : wordsOf(judged.note),
        ),
    !mayAct || of.aside !== null
      ? null
      : hasCome
        ? judging(view, known, of, phase, judged !== null)
        : on === null
          ? null
          : small(said("screen.plan.judge-from"), day(on)),
    !mayTake || of.aside !== null
      ? null
      : act(OPS.takeUpItem, {
          ...{ key: `take-${of.scenario}-${phase.key}`, label: "screen.plan.take-up", tone: "quiet" },
          args: () => ({
            plan: String(plan.plan),
            item: { scenario: String(of.scenario), phase: String(phase.key) },
            by: null,
          }),
          ...courtBefore(view.readings.court, OPS.takeUpItem.name).after,
        }),
  );
}

// ---- one scenario ----

function phaseRow(view: PlanView, known: Known, of: Scenario, phase: Phase, nth: number, mayAct: boolean): View {
  const { key, name, options, checkpoint, answersHostile } = phase;
  const { plan } = known;
  const opened = plan.marks.filter(
    (one) => one.marks === "phase_opened" && one.scenario === of.scenario && one.phase === key,
  );
  return row({
    key: String(key),
    mark: strong(said({ key: "screen.plan.phase-nth", values: { nth: nth + 1 } })),
    words: strong(wordsOf(name)),
    end: answersHostile ? tag("screen.plan.answers-hostile", { as: "plain" }) : null,
    beneath: line(startsSaid(view, known, of, phase), startedSaid(phase)),
    says: layout(
      "stack",
      options.length === 0
        ? of.withheld
          ? null
          : small(said("screen.plan.phase-no-options"))
        : layout(
            "stack",
            ...options.map((id) => {
              const one = plan.options.find(({ option }) => option === id);
              return lineApart(
                optionNamed(known, String(id)),
                one === undefined ? null : said(codeWord("plans.disposition", one.disposition)),
              );
            }),
          ),
      ...opened.map(({ at }) =>
        small(said(codeWord("plans", "phase_opened")), byWhom(null, at), said("screen.plan.opened-until")),
      ),
      checkpoint === null ? null : checkpointShown(view, known, of, phase, checkpoint, mayAct),
    ),
  });
}

/** Setting a scenario aside, or taking it up again: it is kept whole either way. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
const asideAct = (view: PlanView, { plan }: Known, { scenario, aside }: Scenario): View =>
  act(OPS.setScenarioAside, {
    ...{ key: String(scenario), tone: "quiet", reason: "asked" },
    label: aside === null ? "screen.plan.scenario-aside" : "screen.plan.scenario-restore",
    args: ({ reason }) => {
      const why = reasonOf(reason);
      return why === null
        ? missing("screen.plan.again-why-needed")
        : { plan: String(plan.plan), scenario: String(scenario), aside: aside === null, reason: why };
    },
    ...courtBefore(view.readings.court, OPS.setScenarioAside.name).after,
  });

function scenarioShown(view: PlanView, known: Known, one: Scenario, mayAct: boolean): View {
  const { phases, by, at, withheld, name } = one;
  return layout(
    "stack",
    strong(wordsOf(name)),
    layout("sheet", ...phases.map((phase, nth) => phaseRow(view, known, one, phase, nth, mayAct))),
    small(said("screen.plan.laid-out-by"), byWhom(String(by), at)),
    someWithheld(withheld),
    !mayAct
      ? null
      : layout(
          "acts",
          press({
            ...{ key: `lay-${one.scenario}`, label: "screen.plan.scenario-again", tone: "quiet" },
            means: "screen.plan.scenario-again-means",
            does: () => beginLaying(view, one),
          }),
          asideAct(view, known, one),
        ),
  );
}

/** What a scenario is called on its tab: by its name, or by its place where that is gone. */
const tabOf = ({ name }: Scenario, nth: number): Phrase =>
  name.words === null
    ? { key: "screen.plan.scenario-nth", values: { nth: nth + 1 } }
    : { key: "screen.plan.scenario-tab", values: { nth: nth + 1, name: name.words } };

// canon:mfsxfm — Action plan
// canon:ztvdcy — Scenario
export function scenariosShown(view: PlanView, known: Known, mayAct: boolean): View {
  const { memory, remember } = view;
  const { scenarios, withheld } = known.plan;
  const [inUse, aside] = [scenarios.filter((one) => one.aside === null), scenarios.filter((one) => one.aside !== null)];
  const shown = inUse.find(({ scenario }) => String(scenario) === memory.scenario) ?? inUse[0];
  return section(
    "screen.plan.scenarios",
    layout(
      "stack",
      shown === undefined
        ? withheld
          ? someWithheld(true)
          : small(said(aside.length === 0 ? "screen.plan.scenarios-none" : "screen.plan.scenarios-none-used"))
        : inUse.length === 1
          ? scenarioShown(view, known, shown, mayAct)
          : tabs({
              ...{ name: "scenarios", label: "screen.plan.scenarios", stands: String(shown.scenario) },
              tabs: inUse.map((one, nth) => ({ value: String(one.scenario), words: tabOf(one, nth) })),
              choose: (scenario) => remember({ scenario }),
              body: scenarioShown(view, known, shown, mayAct),
            }),
      aside.length === 0
        ? null
        : fold(
            "scenarios-aside",
            "screen.plan.set-aside",
            layout(
              "stack",
              ...aside.map((one) =>
                layout(
                  "box",
                  one.aside === null ? null : small(byWhom(String(one.aside.by), one.aside.at), wordsOf(one.aside.why)),
                  scenarioShown(view, known, one, mayAct),
                ),
              ),
            ),
          ),
      !mayAct
        ? null
        : memory.laying === null
          ? layout(
              "acts",
              press({
                ...{ key: "new-scenario", label: "screen.plan.scenario-add", icon: "add" },
                means: "screen.plan.scenario-add-means",
                does: () => beginLaying(view, null),
              }),
            )
          : layingForm(view, known),
    ),
    { means: "screen.plan.scenarios-means" },
  );
}

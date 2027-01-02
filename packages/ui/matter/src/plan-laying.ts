// Laying a scenario out, new or again: its name and its phases, each with the chosen options in it, what it waits for, and a
// checkpoint with its condition in words. What of a scenario is withheld from the reader stays as it was.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  said,
  section,
  state,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { chosenRow, offeredRows } from "./choosing.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, choosingAtOnce, courtBefore, line, small, space, valueIn, whenOf, wordsOf } from "./parts.ts";
import { lookedFor } from "./plan-looking.ts";
import { matterPlain } from "./plan-matters.ts";
import { missing, someWithheld, staleSaid, worded } from "./plan-parts.ts";
import {
  actIn,
  determinationsIn,
  type Hangs,
  type Known,
  type Laying,
  type Phase,
  type PhaseMade,
  type PlanView,
  type Scenario,
  type Starts,
  scenarioStated,
} from "./plan-seen.ts";
import { whyUntold } from "./rule.ts";
import { besideChosen, besideFound, besideOffered } from "./told-apart.ts";

type PhaseAsked = Taken<"layOutScenario">["phases"][number];
const MOST = 50;
/** The most days from a phase's start to its checkpoint. */
const MOST_DAYS = 3_650;
const STARTS = [
  ["start", "screen.plan.starts-start"],
  ["after", "screen.plan.starts-after-other"],
  ["judged", "screen.plan.starts-judged"],
  ["matter", "screen.plan.starts-when-matter"],
  ["occurrence", "screen.plan.starts-when-duty"],
] as const satisfies readonly (readonly [Starts["on"], Phrase])[];
const REACHES = [
  "documentation",
  "notification",
  "clock",
  "response_evaluation",
  "legal_tools",
  "sustained_attention",
  "political_accountability",
  "acting",
  "stopped",
  "fixed",
  "ended",
] as const satisfies readonly Extract<Starts, { readonly on: "matter" }>["reaches"][];
const STATES = ["met", "met_late", "overdue", "undetermined"] as const satisfies readonly Extract<
  Starts,
  { readonly on: "occurrence" }
>["state"][];
const FIRST = "first";

/** A phase's key, by its number and when it was begun, so that none stands for one that was taken off before. */
const newPhase = (nth: number, now: number): PhaseMade => ({
  ...{ key: `${nth + 1}-${now.toString(36)}`, nth, on: "", hangs: {}, duty: null },
});
/** What was chosen of a start that stands. */
const hangsOf = (starts: Phase["starts"]): PhaseMade["hangs"] => {
  switch (starts?.on) {
    case "after":
      return { other: String(starts.phase) };
    case "judged":
      return { other: String(starts.phase), met: starts.met ? "yes" : "no" };
    case "matter":
      return { matter: String(starts.matter), reaches: starts.reaches };
    case "occurrence":
      return { time: starts.occurrence === null ? FIRST : String(starts.occurrence), state: starts.state };
    default:
      return {};
  }
};
/** Opens the form, with what stands where a scenario is laid out again. */
export function beginLaying({ memory, remember, now }: PlanView, was: Scenario | null): void {
  const phases =
    was === null
      ? [newPhase(0, now())]
      : was.phases.map(({ key, starts }, nth) => ({
          ...{ key: String(key), nth, on: starts === null ? ("kept" as const) : starts.on },
          hangs: hangsOf(starts),
          duty: starts?.on === "occurrence" ? { id: String(starts.obligation), name: "" } : null,
        }));
  remember({
    count: memory.count + 1,
    laying: {
      ...{ scenario: was === null ? null : String(was.scenario), nth: memory.count, phases },
      began: scenarioStated(was ?? undefined),
      since: new Date(Math.floor(now() / 60_000) * 60_000).toISOString().replace(".000Z", "Z"),
      ...{ choosing: null, owes: null, sought: null },
    },
  });
}

/** What is asked for, by the form's own number and the phase's. */
const nameOf = ({ nth }: Laying, phase: PhaseMade, of: string): string => `${of}-${nth}-${phase.nth}`;
type Remake = (change: Partial<Laying>) => void;
/** Changes one phase of the form. */
const rephrase = ({ phases }: Laying, { nth }: PhaseMade, change: Partial<PhaseMade>): readonly PhaseMade[] =>
  phases.map((one) => (one.nth === nth ? { ...one, ...change } : one));
/** One choice of what a phase's start hangs on, kept as it is made, so that what stood is seen when it is laid out again. */
const hanging = (
  laying: Laying,
  phase: PhaseMade,
  remake: Remake,
  given: {
    readonly of: Hangs;
    readonly label: Phrase;
    readonly all: readonly { readonly value: string; readonly words: View }[];
    readonly menu?: true;
  },
): View => {
  const { of, label, all, menu } = given;
  return choosingAtOnce({
    ...{ name: nameOf(laying, phase, of), label, all, stands: phase.hangs[of] ?? null },
    ...(menu === true && { menu }),
    choose: (value) => remake({ phases: rephrase(laying, phase, { hangs: { ...phase.hangs, [of]: value } }) }),
  });
};

// ---- a duty that a phase waits for ----

type Time = Answer<"occurrencesOf">["occurrences"][number];
/** One time that a duty falls due, in a list to choose from: the day, what it is counted from, and how it stands, with why
 *  where that can't be told; that a day it goes by isn't in the words cited for it, where the reason doesn't say so; and
 *  beside one that is late, that it isn't known whether what the duty rests on was in force on the day that counts. */
// canon:8ghvb1 — Undetermined is a first-class answer
function timeSaid({ state: stands, reason, isDueUnfound, trigger: { when }, derivation }: Time): View {
  const { dueDate, sourceInForce } = derivation;
  const state = said(codeWord("obligations", stands));
  const isLate = stands === "overdue" || stands === "met_late";
  return line(
    // Two may fall due on one day, and one begun already may be over.
    dueDate === null ? said("screen.plan.duty-time-undated") : day(dueDate.value.slice(0, 10)),
    when === null ? null : together(said("screen.action.counted-from"), space, whenOf(when)),
    reason === null ? state : together(state, called(", "), said(codeWord("obligations", reason))),
    isDueUnfound === true && reason !== "due_day_not_found" ? said("screen.due-date.day-not-found") : null,
    isLate && "answer" in sourceInForce && sourceInForce.answer.answer === "undetermined"
      ? together(said("screen.due-date.force-beside"), space, said(whyUntold(sourceInForce.answer.reason)))
      : null,
  );
}

/** The offices whose duties are likely meant: those the options address, and those whose acts the plan is about. */
function officesNear(
  view: PlanView,
  { plan, things }: Known,
): readonly { readonly id: string; readonly name: string }[] {
  const ids = [
    ...plan.options.flatMap(({ to }) => (to?.is === "office" ? [String(to.office)] : [])),
    ...determinationsIn(plan).flatMap((id) => {
      const read = actIn(view, id);
      return read === null ? [] : [String(read.judged.act.office)];
    }),
  ];
  const labels = [
    ...(valueIn(things.read("labels")) ?? []),
    ...determinationsIn(plan).flatMap((id) => valueIn(actIn(view, id)?.things.read("labels")) ?? []),
  ];
  return [...new Set(ids)].flatMap((id) => {
    const label = labels.find((one) => String(one.id) === id)?.label ?? null;
    return label === null ? [] : [{ id, name: label }];
  });
}
/** Choosing the duty, by whose it is, and which time it falls due. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
function dutyChosen(
  view: PlanView,
  known: Known,
  laying: Laying,
  phase: PhaseMade,
  was: Phase | undefined,
  remake: Remake,
) {
  const { readings } = view;
  const { choosing, owes } = laying;
  const held = was?.starts?.on === "occurrence" ? was.starts : null;
  if (phase.duty !== null) {
    const { duty } = phase;
    const isHeld = String(held?.obligation) === duty.id;
    const read = isHeld ? valueIn(known.things.read("duty", duty.id)) : null;
    const name = duty.name || read?.given[0]?.name?.act || "";
    // What an office may not do is never told as met or as overdue, so neither is offered of it; one that the phase was made
    // to wait for before stays as it stands, until it is chosen anew.
    const isForbidden = read?.given[0]?.name?.modality === "prohibition";
    const time = isHeld ? (held?.occurrence ?? null) : null;
    const kept = time === null ? [] : [{ value: String(time), words: said("screen.plan.duty-time-kept") }];
    const chose = phase.hangs.time ?? FIRST;
    const which = (more: readonly { readonly value: string; readonly words: View }[]): View =>
      hanging(laying, phase, remake, {
        ...{ of: "time", label: "screen.plan.duty-time", menu: true },
        all: [
          { value: FIRST, words: said("screen.plan.duty-first") },
          ...kept,
          ...more,
          // Its day isn't told while the times of another phase's duty are read.
          ...([FIRST, String(time), ...more.map(({ value }) => value)].includes(chose)
            ? []
            : [{ value: chose, words: said("screen.plan.duty-time-chosen") }]),
        ],
      });
    return together(
      chosenRow(`duty-${phase.nth}`, name === "" ? said("screen.explore.a-duty") : called(name), () =>
        remake({
          ...{ phases: rephrase(laying, phase, { duty: null, hangs: {} }), choosing: phase.nth },
          near: officesNear(view, known),
        }),
      ),
      choosing !== phase.nth
        ? together(
            which([]),
            press({
              ...{ key: `times-${phase.nth}`, label: "screen.plan.duty-times", tone: "quiet" },
              means: "screen.plan.duty-times-means",
              does: () => remake({ choosing: phase.nth }),
            }),
          )
        : state(asked(readings.times), ({ occurrences, undated, unread }) =>
            together(
              which(
                [...occurrences, ...undated]
                  // A phase that waited for one that is owed no more would never start.
                  .filter(({ key, state: stands }) => String(key) !== String(time) && stands !== "discharged")
                  .map((time) => ({ value: String(time.key), words: timeSaid(time) })),
              ),
              // Always, and in the same words: said only where something is hidden, it would tell that something is.
              small(said("screen.subject.stands-by")),
              unread.length === 0 ? null : small(said("screen.plan.duty-times-unread")),
            ),
          ),
      hanging(laying, phase, remake, {
        ...{ of: "state", label: "screen.plan.duty-state" },
        all: STATES.filter((value) => !isForbidden || value === "undetermined" || value === phase.hangs.state).map(
          (value) => ({ value, words: said(codeWord("obligations", value)) }),
        ),
      }),
    );
  }
  if (choosing !== phase.nth)
    return press({
      ...{ key: `duty-${phase.nth}`, label: "screen.plan.duty-choose", means: "screen.plan.duty-choose-means" },
      does: () => remake({ choosing: phase.nth, owes: null, near: officesNear(view, known), sought: null }),
    });
  if (owes === null)
    return lookedFor(laying, remake, {
      ...{ slot: "owes", label: "screen.plan.duty-whose", found: asked(readings.offices) },
      near: (laying.near ?? []).map((one) => ({
        ...{ key: one.id, shown: called(one.name), says: besideOffered(readings[`near:${one.id}`]) },
        take: () => remake({ owes: one, sought: null }),
      })),
      all: (found) => {
        const beside = besideFound(found);
        return {
          isWhole: found.next === null,
          offered: found.items.map((one) => ({
            ...{ key: String(one.id), shown: called(one.label), says: beside(one) },
            take: () => remake({ owes: { id: String(one.id), name: one.label }, sought: null }),
          })),
        };
      },
    });
  return together(
    chosenRow("owes", called(owes.name), () => remake({ owes: null }), besideChosen(readings.owesApart)),
    state(asked(readings.duties), ({ items, next }) =>
      together(
        items.length === 0
          ? small(said("screen.plan.duties-none"))
          : offeredRows(
              "duties",
              items.map(({ id, fields: { performance } }) => ({
                ...{ key: String(id), shown: called(performance.act) },
                take: () =>
                  remake({
                    phases: rephrase(laying, phase, { duty: { id: String(id), name: performance.act }, hangs: {} }),
                  }),
              })),
            ),
        next === null ? null : small(said("screen.project.choices-part")),
      ),
    ),
  );
}

// ---- one phase ----

const phaseNth = (nth: number): View => said({ key: "screen.plan.phase-nth", values: { nth: nth + 1 } });

/** What a phase's start hangs on, by what was chosen. */
function startFields(
  view: PlanView,
  known: Known,
  laying: Laying,
  phase: PhaseMade,
  was: Phase | undefined,
  remake: Remake,
): View | null {
  const { on } = phase;
  const choice = (of: Hangs, label: Phrase, all: readonly { readonly value: string; readonly words: View }[]): View =>
    hanging(laying, phase, remake, { of, label, all, ...(of === "reaches" && { menu: true as const }) });
  if (on === "after" || on === "judged") {
    const others = laying.phases.flatMap((one, nth) =>
      one.nth === phase.nth ? [] : [{ value: one.key, words: phaseNth(nth) }],
    );
    return others.length === 0
      ? small(said("screen.plan.starts-no-other"))
      : together(
          choice("other", "screen.plan.starts-which", others),
          on === "after"
            ? null
            : choice("met", "screen.plan.starts-answer", [
                { value: "yes", words: said("screen.plan.judged-met") },
                { value: "no", words: said("screen.plan.judged-not") },
              ]),
        );
  }
  if (on === "matter")
    return together(
      choice(
        "matter",
        "screen.plan.starts-which-matter",
        known.plan.about.map((one) => ({ value: String(one.matter), words: matterPlain(view, known, one) })),
      ),
      choice(
        "reaches",
        "screen.plan.starts-reaches",
        REACHES.map((value) => ({
          value,
          words: said(
            value === "acting" || value === "stopped" || value === "fixed" || value === "ended"
              ? codeWord("plans", value)
              : codeWord("escalation", value),
          ),
        })),
      ),
    );
  return on === "occurrence" ? dutyChosen(view, known, laying, phase, was, remake) : null;
}

function phaseFields(
  view: PlanView,
  known: Known,
  laying: Laying,
  phase: PhaseMade,
  nth: number,
  was: Phase | undefined,
  remake: Remake,
): View {
  const { plan } = known;
  const { phases } = laying;
  const name = (of: string): string => nameOf(laying, phase, of);
  const held = was?.options.map(String) ?? [];
  // One that stands there may stay whatever became of it; no other is offered unless it is chosen.
  const may = plan.options.filter(
    ({ option, disposition }) => disposition === "chosen" || held.includes(String(option)),
  );
  const on = (value: string): PhaseMade["on"] =>
    value === "kept" ? value : (STARTS.find(([one]) => one === value)?.[0] ?? "");
  return section(
    { key: "screen.plan.phase-nth", values: { nth: nth + 1 } },
    layout(
      "box",
      field({
        ...{ name: name("phase"), label: "screen.plan.phase-name", takes: "line", most: 200, ownWords: true },
        ...(was?.name.words != null && { starts: was.name.words }),
      }),
      may.length === 0
        ? small(said("screen.plan.phase-choose-first"))
        : field({
            ...{ name: name("options"), label: "screen.plan.phase-options", choices: "plain", held },
            takes: { any: may.map(({ option, summary }) => ({ value: String(option), words: wordsOf(summary) })) },
          }),
      choosingAtOnce({
        ...{ name: name("starts"), label: "screen.plan.starts-when", stands: phase.on },
        all: [
          ...(was !== undefined && was.starts === null
            ? [{ value: "kept", words: said("screen.plan.starts-kept") }]
            : []),
          ...STARTS.map(([value, words]) => ({ value, words: said(words) })),
        ],
        choose: (value) =>
          remake({
            phases: rephrase(laying, phase, { on: on(value), duty: null, hangs: {} }),
            ...{ choosing: null, owes: null, sought: null },
          }),
      }),
      startFields(view, known, laying, phase, was, remake),
      field({
        ...{ name: name("days"), label: "screen.plan.checkpoint-days", help: "screen.plan.checkpoint-days-help" },
        takes: "number",
        ...(was?.checkpoint != null && { starts: String(was.checkpoint.afterDays) }),
      }),
      field({
        ...{ name: name("condition"), label: "screen.plan.checkpoint-condition", takes: "lines", most: 2_000 },
        ...{ help: "screen.plan.checkpoint-condition-help", ownWords: true },
        ...(was?.checkpoint?.condition.words != null && { starts: was.checkpoint.condition.words }),
      }),
      field({
        ...{ name: name("hostile"), label: "screen.plan.hostile", choices: "plain" },
        takes: { any: [{ value: "yes", words: said("screen.plan.hostile-yes") }] },
        held: was?.answersHostile === true ? ["yes"] : [],
      }),
      phases.length < 2
        ? null
        : press({
            ...{ key: `phase-off-${phase.nth}`, label: "screen.plan.phase-off", tone: "quiet" },
            means: "screen.plan.phase-off-means",
            does: () => remake({ phases: phases.filter((one) => one.nth !== phase.nth) }),
          }),
    ),
  );
}

// ---- what the form comes to ----

function startGiven(laying: Laying, phase: PhaseMade): { readonly starts: PhaseAsked["starts"] } | Missing {
  const given = (of: Hangs): string | null => phase.hangs[of] ?? null;
  switch (phase.on) {
    case "":
      return missing("screen.plan.starts-needed");
    case "kept":
      return { starts: null };
    case "start":
      return { starts: { on: "start" } };
    case "after":
    case "judged": {
      const other = laying.phases.find(({ key, nth }) => key === given("other") && nth !== phase.nth);
      if (other === undefined) return missing("screen.plan.starts-which-needed");
      if (phase.on === "after") return { starts: { on: "after", phase: other.key } };
      const met = given("met");
      return met === null
        ? missing("screen.plan.starts-answer-needed")
        : { starts: { on: "judged", phase: other.key, met: met === "yes" } };
    }
    case "matter": {
      const [matter, reaches] = [given("matter"), REACHES.find((one) => one === given("reaches"))];
      return matter === null || reaches === undefined
        ? missing("screen.plan.starts-matter-needed")
        : { starts: { on: "matter", matter, reaches } };
    }
    case "occurrence": {
      const [time, stands] = [given("time"), STATES.find((one) => one === given("state"))];
      return phase.duty === null || time === null || stands === undefined
        ? missing("screen.plan.starts-duty-needed")
        : {
            starts: {
              ...{ on: "occurrence", obligation: phase.duty.id, state: stands },
              occurrence: time === FIRST ? null : time,
            },
          };
    }
  }
}
function phaseGiven(given: Given, laying: Laying, phase: PhaseMade, was: Phase | undefined): PhaseAsked | Missing {
  const { typed, ticked } = given;
  const name = (of: string): string => nameOf(laying, phase, of);
  const words = worded(typed(name("phase")), was?.name ?? null);
  if (words.words === "") return missing("screen.plan.phase-name-needed");
  const start = startGiven(laying, phase);
  if ("missing" in start) return start;
  const days = typed(name("days")).trim();
  const condition = worded(typed(name("condition")), was?.checkpoint?.condition ?? null);
  if ((days === "") !== (condition.words === "")) return missing("screen.plan.checkpoint-both");
  if (days !== "" && !(/^\d{1,4}$/.test(days) && Number(days) <= MOST_DAYS))
    return missing("screen.plan.checkpoint-days-needed");
  return {
    ...{ key: phase.key, name: words, options: ticked(name("options")), starts: start.starts },
    checkpoint: days === "" ? null : { afterDays: Number(days), condition },
    answersHostile: ticked(name("hostile")).length > 0,
  };
}

/** The form. Nothing in it is chosen beforehand; laid out again, it begins with what stands. */
// canon:ztvdcy — Scenario
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function layingForm(view: PlanView, known: Known): View | null {
  const { memory, readings, remember, now } = view;
  const { laying } = memory;
  if (laying === null) return null;
  const { plan } = known;
  const { scenario, nth, phases } = laying;
  const was = plan.scenarios.find((one) => String(one.scenario) === scenario);
  const wasPhase = ({ key }: PhaseMade): Phase | undefined => was?.phases.find((one) => String(one.key) === key);
  const remake: Remake = (change) => remember({ laying: { ...laying, ...change } });
  const isStale = scenarioStated(was) !== laying.began;
  const before = courtBefore(readings.court, OPS.layOutScenario.name);
  const name = `scenario-${nth}`;
  const last = Math.max(-1, ...phases.map((one) => one.nth));
  return layout(
    "box",
    form(
      strong(said(scenario === null ? "screen.plan.scenario-add" : "screen.plan.scenario-again")),
      small(said(scenario === null ? "screen.plan.scenario-says" : "screen.plan.scenario-again-says")),
      staleSaid(isStale),
      field({
        ...{ name, label: "screen.plan.scenario-name", takes: "line", most: 200, ownWords: true },
        ...(was?.name.words != null && { starts: was.name.words }),
      }),
      ...phases.map((phase, at) => phaseFields(view, known, laying, phase, at, wasPhase(phase), remake)),
      phases.length >= MOST
        ? null
        : layout(
            "acts",
            press({
              ...{ key: "phase-more", label: "screen.plan.phase-add", means: "screen.plan.phase-add-means" },
              icon: "add",
              does: () => remake({ phases: [...phases, newPhase(last + 1, now())] }),
            }),
          ),
      someWithheld(was?.withheld === true),
      before.note,
      act(OPS.layOutScenario, {
        ...{ key: "lay", tone: "primary" },
        args: (given) => {
          if (isStale) return missing("screen.plan.form-stale");
          const words = worded(given.typed(name), was?.name ?? null);
          if (words.words === "") return missing("screen.plan.scenario-name-needed");
          const all: PhaseAsked[] = [];
          for (const phase of phases) {
            const one = phaseGiven(given, laying, phase, wasPhase(phase));
            if ("missing" in one) return one;
            all.push(one);
          }
          return { plan: String(plan.plan), seen: String(plan.seen), scenario, name: words, phases: all };
        },
        ...before.after,
        then: ({ written: { scenario: laid } }) => remember({ laying: null, scenario: String(laid.scenario) }),
      }),
      press({
        ...{ key: "lay-none", label: "screen.plan.form-close", means: "screen.plan.form-close-means", tone: "quiet" },
        does: () => remember({ laying: null }),
      }),
    ),
  );
}

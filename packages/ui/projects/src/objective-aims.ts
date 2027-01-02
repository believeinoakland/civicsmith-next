// Objective: the aspirations of the team, the project and the reader, with departures and dead ends; and the goals the
// objective serves, with the others it may be said to serve.

import { codeWord } from "@civicsmith/edge-words";
import type { Aspiration, Contact, Goal, PursuitEntry } from "@civicsmith/slice-aspirations";
import { type Chosen, personsToTick } from "@civicsmith/ui-apart";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  layout,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { nowNaming, whomIn } from "./naming.ts";
import { removingText } from "./objective-removing.ts";
import { labelsIn, type ObjectiveView } from "./objective-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  joined,
  line,
  orNull,
  space,
  subjectAmong,
  turning,
  worded,
} from "./parts.ts";
import { departing, kept, WHOSE } from "./project-ground.ts";
import { type Beside, isIn, projectOf } from "./project-seen.ts";

// ---- what the two share ----

type OpRefOf = (typeof OPS)[keyof typeof OPS];
const before = (view: ObjectiveView, op: OpRefOf) => courtBefore(view.readings.court, op.name);

/** Words being written, looked through for persons in no public role. */
const writing = (
  view: ObjectiveView,
  of: string,
  name: string,
  given: { readonly label: Phrase; readonly help?: Phrase; readonly starts?: string | null },
): View =>
  field({
    name: `${of}-${name}`,
    label: given.label,
    ...(given.help !== undefined && { help: given.help }),
    takes: "lines",
    ownWords: true,
    ...(given.starts != null && { starts: given.starts }),
    paused: (words) => view.remember({ naming: nowNaming(view.memory.naming, of, name, words) }),
  });
const written = ({ remember }: ObjectiveView) => ({ then: (): void => remember({ naming: null }) });

const opening = (view: ObjectiveView, id: string): View => {
  const isOpen = view.memory.open === id;
  return press({
    key: `open-${id}`,
    label: isOpen ? "screen.objective.close-it" : "screen.objective.open-it",
    means: isOpen ? "screen.objective.close-it-means" : "screen.objective.open-it-means",
    tone: "quiet",
    does: () => view.remember({ open: isOpen ? null : id, pursuitOn: [], wordsOn: null, removing: null, ground: null }),
  });
};

/** Every text members wrote on what is opened, the earlier ones among them, with removing one for good. Whoever takes no
 *  part in the project is offered that only for what is no project's: the words of the team's own, not of a departure, a
 *  dead end, a judgment or a link, each of which a project's member may have written for it. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function everyText(view: ObjectiveView, isProjects: boolean): View {
  const { memory, readings, remember } = view;
  return memory.wordsOn === null
    ? layout(
        "acts",
        press({
          label: "screen.objective.texts-show",
          means: "screen.objective.texts-means",
          tone: "quiet",
          does: () => remember({ wordsOn: [] }),
        }),
      )
    : state(asked(readings.words), ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map((one, at) =>
              row({
                key: `text-${one.written.act}-${at}`,
                words: kept(one.written),
                beneath: line(
                  said(codeWord("aspirations", one.on)),
                  said(codeWord("aspirations", one.text)),
                  byAndWhen(one),
                  one.stands ? null : said("screen.project.stands-no-longer"),
                ),
                // One act may have written several texts, which go together: the act stands with the first.
                says:
                  items.findIndex(({ written: { act: by } }) => by === one.written.act) === at &&
                  (isIn(view) || (!isProjects && (one.on === "aspiration" || one.on === "goal")))
                    ? removingText(view, one.written, "aspirations")
                    : null,
              }),
            ),
          ),
          turning("words", memory.wordsOn ?? [], next, (wordsOn) => remember({ wordsOn })),
        ),
      );
}

// ---- an aspiration ----

/** Whether the reader takes part in the project whose an aspiration is; one of nobody's project is everybody's here. */
// canon:e7r034 — Project
function takesPart(view: ObjectiveView, { scope }: Aspiration): boolean {
  if (scope.of !== "project") return true;
  if (String(scope.project) === projectOf(view.address)) return isIn(view);
  const own = asked(view.readings.own);
  return (
    own.is === "read" &&
    own.value.some(({ project, position }) => project === scope.project && ["joined", "owner"].includes(position))
  );
}

/** Whether the reader may change one: the team's is an administrator's, a project's is its members', and their own is
 *  theirs, the only member's that is shown here. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
const isTheirs = (view: ObjectiveView, { of }: Aspiration["scope"]): boolean =>
  of === "team" ? view.me?.administrator === true : of === "member" || isIn(view);

/** What tells one of those asked for apart from another of the name, by whose it is where that was read, and by its place
 *  where it wasn't; `undefined` where it wasn't asked. */
function apartAt(
  read: Reading<Beside<unknown, Chosen> | undefined> | undefined,
  ids: readonly string[],
  id: string,
): Reading<Chosen> | undefined {
  if (read?.is !== "read") return ids.includes(id) ? read : undefined;
  const each = read.value?.each ?? [];
  return each.find((one) => one.is === "read" && one.value.entity.id === id) ?? each[ids.indexOf(id)];
}

/** Whom it directs work at, among those the objective is about and those it names already. */
// canon:b2hfhj — There is one entity per person across every role and every source
const directed = (view: ObjectiveView, name: string, held: readonly string[]): View | null => {
  const { work, named, aspirations, apart, aimed } = view.readings;
  const about = work.is === "read" ? (work.value.objective?.scope.about ?? []) : [];
  const all = [...new Set([...held, ...about].map(String))];
  const names = [...labelsIn(named), ...labelsIn(aspirations)];
  const choices = all.map((id): Choice => {
    const label = names.find((one) => one.id === id)?.label ?? null;
    if (label === null) return { value: id, words: said("screen.project.somebody") };
    const each = [apartAt(aimed, held, id) ?? apartAt(apart, view.memory.about ?? about.map(String), id)];
    const [choice] = personsToTick({ given: { persons: [{ person: id, label }] }, each }).choices;
    return choice ?? { value: id, words: called(label) };
  });
  return choices.length === 0
    ? null
    : field({
        name,
        label: "screen.objective.aims",
        help: "screen.objective.aims-help",
        takes: { any: choices },
        choices: "plain",
        held,
      });
};

function revising(view: ObjectiveView, one: Aspiration): View {
  const of = `revise-${one.aspiration}`;
  const [court, whom] = [before(view, OPS.reviseAspiration), whomIn(view, of)];
  return fold(
    of,
    "screen.objective.aspiration-revise",
    form(
      writing(view, of, "statement", { label: "screen.objective.aspiration", starts: one.statement.words }),
      directed(view, `${of}-aims`, one.entities.map(String)),
      whom.shown,
      court.note,
      layout(
        "acts",
        act(OPS.reviseAspiration, {
          key: one.aspiration,
          reason: "asked",
          args: (given) => {
            const words = orNull(given.typed(`${of}-statement`));
            return words === null
              ? { missing: "screen.objective.aspiration-needed" }
              : {
                  aspiration: one.aspiration,
                  statement: worded(words),
                  entities: given.ticked(`${of}-aims`),
                  progressions: one.progressions,
                  reason: worded(given.reason),
                  acknowledged: whom.meant(given),
                  was: one.statement.words === null ? null : one.statement.act,
                };
          },
          ...court.after,
          ...whom.onRefused,
          ...written(view),
        }),
      ),
    ),
  );
}

/** What was tried and why it went nowhere, kept for whoever comes next. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
function deadEnd(view: ObjectiveView, { aspiration, scope }: Aspiration): View {
  const name = `dead-${aspiration}`;
  const court = before(view, OPS.recordDeadEnd);
  return fold(
    name,
    "screen.objective.dead-end",
    form(
      field({
        name,
        label: "screen.objective.dead-end-note",
        help: scope.of === "member" ? "screen.objective.dead-end-own" : "screen.objective.dead-end-help",
        takes: "lines",
        ownWords: true,
      }),
      court.note,
      layout(
        "acts",
        act(OPS.recordDeadEnd, {
          key: aspiration,
          reason: "none",
          args: ({ typed }) => {
            const note = orNull(typed(name));
            return note === null
              ? { missing: "screen.objective.dead-end-needed" }
              : {
                  aspiration,
                  project: isIn(view) && scope.of !== "member" ? projectOf(view.address) : null,
                  note: worded(note),
                };
          },
          ...court.after,
        }),
      ),
    ),
  );
}

// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
const retiring = (view: ObjectiveView, { aspiration }: Aspiration): View => {
  const name = `retire-${aspiration}`;
  const court = before(view, OPS.retireAspiration);
  return fold(
    name,
    "screen.objective.retire",
    form(
      field({
        name,
        label: "screen.objective.taught",
        help: "screen.objective.taught-help",
        takes: "lines",
        ownWords: true,
      }),
      court.note,
      layout(
        "acts",
        act(OPS.retireAspiration, {
          key: aspiration,
          reason: "none",
          args: ({ typed }) => {
            const taught = orNull(typed(name));
            return taught === null
              ? { missing: "screen.objective.taught-needed" }
              : { aspiration, taught: worded(taught) };
          },
          ...court.after,
        }),
      ),
    ),
  );
};

const saidIn = (view: ObjectiveView, entry: PursuitEntry): View | null => {
  switch (entry.what) {
    case "declared":
    case "revised":
    case "retired":
      return together(kept(entry.said), entry.why === null ? null : [space, kept(entry.why)]);
    case "dead_end":
      return kept(entry.note);
    case "goal_opened":
    case "goal_closed":
    case "objective_linked":
    case "objective_unlinked": {
      const { goals } = view.readings;
      const goal = goals.is === "read" ? goals.value.items.find((one) => one.goal === entry.goal) : undefined;
      return goal === undefined ? null : kept(goal.statement);
    }
    default:
      return null;
  }
};

/** What pursuing it left, dead ends included. It is no measure of how far anything has come. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
const left = (view: ObjectiveView): View =>
  state(asked(view.readings.pursuit), ({ items, next, unread }) =>
    together(
      strong(said("screen.objective.left")),
      layout(
        "sheet",
        ...items.map((entry, at) =>
          row({
            key: `${entry.what}-${entry.at}-${at}`,
            mark: withIcon(entry.what === "dead_end" ? "refused" : "clock"),
            words: said(codeWord("aspirations", entry.what)),
            beneath: byAndWhen(entry),
            says: saidIn(view, entry),
          }),
        ),
      ),
      unread.length === 0 ? null : layout("small", said("screen.objective.left-unread")),
      turning("pursuit", view.memory.pursuitOn, next, (pursuitOn) => view.remember({ pursuitOn })),
    ),
  );

/** The others it meets, with what each member said of whether they contradict each other. That they meet is all the
 *  system says. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
function meets(view: ObjectiveView, aspiration: string): View | null {
  const { contacts, aspirations } = view.readings;
  const names = labelsIn(aspirations);
  return state(contacts, ({ items }) => {
    const all = items.filter(({ a, b }) => a.aspiration === aspiration || b.aspiration === aspiration);
    const mayJudge = ({ a, b }: Contact): boolean => takesPart(view, a) && takesPart(view, b);
    const judging = ({ a, b }: Contact, contradict: boolean | null, label: Phrase): View =>
      act(OPS.judgeContact, {
        key: `${a.aspiration}-${b.aspiration}-${contradict}`,
        label,
        tone: "quiet",
        reason: "none",
        args: ({ typed }) => {
          const why = contradict === null ? null : orNull(typed(`contact-${a.aspiration}-${b.aspiration}`));
          return {
            a: a.aspiration,
            b: b.aspiration,
            contradict,
            why: why === null ? null : worded(why),
          };
        },
        ...before(view, OPS.judgeContact).after,
      });
    return all.length === 0
      ? null
      : together(
          strong(said("screen.objective.meets")),
          all.some(mayJudge) ? courtBeforeAny(view.readings.court, OPS.judgeContact.name) : null,
          layout(
            "sheet",
            ...all.map((one) => {
              const other = one.a.aspiration === aspiration ? one.b : one.a;
              const mine = one.judged.find(({ by }) => by === view.me?.member);
              return row({
                key: `meets-${other.aspiration}`,
                words: kept(other.statement),
                beneath: line(
                  said(
                    other.scope.of === "member" && other.by !== view.me?.member
                      ? "screen.objective.another-members"
                      : WHOSE[other.scope.of],
                  ),
                  other.scope.of === "member" ? byAndWhen(other) : null,
                  one.entities.length === 0 ? null : joined(one.entities.map((id) => subjectAmong(names, id))),
                  one.orderedDifferently.length === 0 ? null : said("screen.objective.ordered-differently"),
                ),
                says: together(
                  ...one.judged.map((each) =>
                    layout(
                      "small",
                      line(
                        said(each.contradict ? "screen.objective.contradict" : "screen.objective.contradict-not"),
                        byAndWhen(each),
                      ),
                      each.why === null ? null : [space, kept(each.why)],
                    ),
                  ),
                  mayJudge(one)
                    ? together(
                        field({
                          name: `contact-${one.a.aspiration}-${one.b.aspiration}`,
                          label: "screen.project.why-optional",
                          takes: "line",
                          ownWords: true,
                        }),
                        layout(
                          "acts",
                          judging(one, true, "screen.objective.say-contradict"),
                          judging(one, false, "screen.objective.say-contradict-not"),
                          mine === undefined ? null : judging(one, null, "screen.objective.say-nothing"),
                        ),
                      )
                    : null,
                ),
              });
            }),
          ),
        );
  });
}

function aspirationRow(view: ObjectiveView, one: Aspiration, departed: boolean): View {
  const { aspiration, scope, statement, entities, retired } = one;
  const project = projectOf(view.address);
  const isHeld = retired === null;
  const icon = scope.of === "member" ? "subject" : scope.of === "team" ? "group" : "document";
  const names = labelsIn(view.readings.aspirations);
  return row({
    key: aspiration,
    mark: withIcon(icon),
    words: kept(statement),
    beneath: line(
      said(WHOSE[scope.of]),
      byAndWhen(one),
      entities.length === 0 ? null : joined(entities.map((id) => subjectAmong(names, id))),
      isHeld ? null : tag(codeWord("aspirations", "retired")),
    ),
    says: together(
      retired === null ? null : layout("small", line(byAndWhen(retired)), space, kept(retired.taught)),
      view.memory.open !== aspiration
        ? null
        : layout(
            "box",
            left(view),
            isHeld ? meets(view, aspiration) : null,
            isHeld && isTheirs(view, scope) ? revising(view, one) : null,
            takesPart(view, one) ? deadEnd(view, one) : null,
            isHeld && isTheirs(view, scope) ? retiring(view, one) : null,
            everyText(view, scope.of === "project"),
          ),
    ),
    end: layout(
      "acts",
      scope.of === "team" && isHeld && isIn(view)
        ? departing(project, aspiration, !departed, view.readings.court)
        : null,
      opening(view, aspiration),
    ),
  });
}

/** Declaring one, for the reader's own, for the project, or for the team by an administrator. */
function declaring(view: ObjectiveView): View {
  const [court, whom] = [before(view, OPS.declareAspiration), whomIn(view, "aspire")];
  const whose = [
    { value: "me", words: said("screen.project.aspiration-yours"), means: "screen.objective.whose-me" as const },
    ...(isIn(view)
      ? [
          {
            value: "project",
            words: said("screen.project.aspiration-own"),
            means: "screen.objective.whose-project" as const,
          },
        ]
      : []),
    ...(view.me?.administrator === true
      ? [
          {
            value: "team",
            words: said("screen.project.aspiration-teams"),
            means: "screen.objective.whose-team" as const,
          },
        ]
      : []),
  ];
  return fold(
    "aspire",
    "screen.objective.aspiration-declare",
    form(
      writing(view, "aspire", "statement", {
        label: "screen.objective.aspiration",
        help: "screen.objective.aspiration-help",
      }),
      field({
        name: "aspire-whose",
        label: "screen.objective.aspiration-whose",
        takes: { one: whose },
        choices: "cards",
      }),
      directed(view, "aspire-aims", []),
      whom.shown,
      court.note,
      layout(
        "acts",
        act(OPS.declareAspiration, {
          reason: "none",
          args: (given) => {
            const [words, of] = [orNull(given.typed("aspire-statement")), given.chosen("aspire-whose")];
            if (words === null) return { missing: "screen.objective.aspiration-needed" };
            if (of === null) return { missing: "screen.objective.aspiration-whose-needed" };
            return {
              scope:
                of === "project"
                  ? { of: "project" as const, project: projectOf(view.address) }
                  : { of: of === "team" ? ("team" as const) : ("me" as const) },
              statement: worded(words),
              entities: given.ticked("aspire-aims"),
              progressions: [],
              acknowledged: whom.meant(given),
            };
          },
          ...court.after,
          ...whom.onRefused,
          ...written(view),
        }),
      ),
    ),
  );
}

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:vzyb13 — Aspirations set priority and never filter evidence
export const aspirations = (view: ObjectiveView): View =>
  section(
    "screen.objective.aspirations",
    together(
      state(view.readings.aspirations, ({ given: { items, departures, next } }) => {
        const [held, retired] = [
          items.filter((one) => one.retired === null),
          items.filter((one) => one.retired !== null),
        ];
        return together(
          isIn(view) && (departures.length > 0 || held.some(({ scope }) => scope.of === "team"))
            ? courtBeforeAny(view.readings.court, OPS.departFromAspiration.name)
            : null,
          held.length === 0 && departures.length === 0
            ? layout("note", said("screen.project.aspirations-none"))
            : layout(
                "sheet",
                ...held.map((one) => aspirationRow(view, one, false)),
                ...departures.map(({ aspiration }) => aspirationRow(view, aspiration, true)),
              ),
          ...departures.map((one) =>
            layout(
              "small",
              line(said("screen.project.departed"), kept(one.aspiration.statement), byAndWhen(one)),
              space,
              kept(one.why),
            ),
          ),
          retired.length === 0
            ? null
            : fold(
                "retired",
                { key: "screen.objective.retired", values: { count: retired.length } },
                layout("sheet", ...retired.map((one) => aspirationRow(view, one, false))),
              ),
          next === null ? null : layout("small", said("screen.objective.more-than-shown")),
        );
      }),
      layout("small", said("screen.project.aspirations-never")),
      declaring(view),
    ),
    { means: "screen.objective.aspirations-means" },
  );

// ---- goals ----

function goalOpened(view: ObjectiveView, one: Goal): View {
  const of = `goal-${one.goal}`;
  const [revised, closing, whom] = [before(view, OPS.reviseGoal), before(view, OPS.closeGoal), whomIn(view, of)];
  return layout(
    "box",
    one.state === "closed"
      ? null
      : fold(
          of,
          "screen.objective.goal-revise",
          form(
            writing(view, of, "statement", { label: "screen.objective.goal", starts: one.statement.words }),
            writing(view, of, "bounds", {
              label: "screen.objective.bounds",
              help: "screen.objective.bounds-help",
              starts: one.bounds.words,
            }),
            whom.shown,
            revised.note,
            layout(
              "acts",
              act(OPS.reviseGoal, {
                key: one.goal,
                reason: "asked",
                args: (given) => {
                  const [statement, bounds] = [
                    orNull(given.typed(`${of}-statement`)),
                    orNull(given.typed(`${of}-bounds`)),
                  ];
                  if (statement === null) return { missing: "screen.objective.goal-needed" };
                  if (bounds === null) return { missing: "screen.objective.bounds-needed" };
                  return {
                    goal: one.goal,
                    statement: worded(statement),
                    bounds: worded(bounds),
                    reason: worded(given.reason),
                    acknowledged: whom.meant(given),
                    was: one.statement.words === null ? null : one.statement.act,
                  };
                },
                ...revised.after,
                ...whom.onRefused,
                ...written(view),
              }),
            ),
          ),
        ),
    one.state === "closed"
      ? null
      : together(
          closing.note,
          layout(
            "acts",
            act(OPS.closeGoal, {
              key: one.goal,
              reason: "asked",
              tone: "quiet",
              args: ({ reason }) => ({ goal: one.goal, reason: worded(reason) }),
              ...closing.after,
            }),
          ),
        ),
    everyText(view, false),
  );
}

/** One goal: whether this objective serves it, by whose word, and how many others do. */
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
function goalRow(view: ObjectiveView, one: Goal): View {
  const project = projectOf(view.address);
  const { goal, statement, bounds, state: stands, closed, objectives } = one;
  const ours = objectives.find((each) => each.project === project);
  const others = objectives.length - (ours === undefined ? 0 : 1);
  const why = `goal-why-${goal}`;
  const court = before(view, OPS.linkObjective);
  return row({
    key: goal,
    mark: withIcon("status"),
    words: kept(statement),
    beneath: line(
      together(said("screen.objective.limit"), space, kept(bounds)),
      said(codeWord("aspirations", stands)),
      byAndWhen(one),
      others === 0 ? null : said({ key: "screen.objective.served-by", values: { count: others } }),
    ),
    says: together(
      ours === undefined
        ? null
        : layout(
            "small",
            tag("screen.objective.served", { as: "good" }),
            space,
            byAndWhen(ours),
            ours.why === null ? null : [space, kept(ours.why)],
          ),
      closed === null
        ? null
        : layout("small", said(codeWord("aspirations", "closed")), space, byAndWhen(closed), space, kept(closed.why)),
      stands === "closed" || !isIn(view)
        ? null
        : fold(
            why,
            ours === undefined ? "screen.objective.serve" : "screen.objective.serve-not",
            form(
              field({ name: why, label: "screen.project.why-optional", takes: "line", ownWords: true }),
              court.note,
              layout(
                "acts",
                act(OPS.linkObjective, {
                  key: goal,
                  label: ours === undefined ? "screen.objective.serve" : "screen.objective.serve-not",
                  reason: "none",
                  args: ({ typed }) => {
                    const words = orNull(typed(why));
                    return {
                      goal,
                      project,
                      serves: ours === undefined,
                      why: words === null ? null : worded(words),
                    };
                  },
                  ...court.after,
                }),
              ),
            ),
          ),
      view.memory.open === goal ? goalOpened(view, one) : null,
    ),
    end: opening(view, goal),
  });
}

function goalOpening(view: ObjectiveView): View {
  const { aspirations: read } = view.readings;
  const held = read.is === "read" ? read.value.given.items.filter(({ retired }) => retired === null) : [];
  const [court, whom] = [before(view, OPS.declareGoal), whomIn(view, "goal")];
  return fold(
    "goal",
    "screen.objective.goal-open",
    form(
      writing(view, "goal", "statement", { label: "screen.objective.goal", help: "screen.objective.goal-help" }),
      writing(view, "goal", "bounds", { label: "screen.objective.bounds", help: "screen.objective.bounds-help" }),
      whom.shown,
      held.length === 0
        ? null
        : field({
            name: "goal-under",
            label: "screen.objective.under",
            takes: {
              one: [
                { value: "none", words: said("screen.objective.under-none") },
                ...held.map(({ aspiration, statement }) => ({ value: String(aspiration), words: kept(statement) })),
              ],
            },
            choices: "menu",
          }),
      layout("small", said("screen.objective.goal-seen")),
      court.note,
      layout(
        "acts",
        act(OPS.declareGoal, {
          reason: "none",
          args: (given) => {
            const [statement, bounds] = [orNull(given.typed("goal-statement")), orNull(given.typed("goal-bounds"))];
            const under = given.chosen("goal-under");
            if (statement === null) return { missing: "screen.objective.goal-needed" };
            if (bounds === null) return { missing: "screen.objective.bounds-needed" };
            return {
              statement: worded(statement),
              bounds: worded(bounds),
              under: under === "none" ? null : under,
              acknowledged: whom.meant(given),
            };
          },
          ...court.after,
          ...whom.onRefused,
          ...written(view),
        }),
      ),
    ),
  );
}

/** The goals this objective serves; and folded, as what may still be said, the team's others: those that are open first. */
// canon:8kxkt0 — Objective
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export const goals = (view: ObjectiveView): View =>
  section(
    "screen.objective.goals",
    together(
      state(view.readings.goals, ({ items, next }) => {
        const project = projectOf(view.address);
        const isServed = ({ objectives }: Goal): boolean => objectives.some((each) => each.project === project);
        const [served, others] = [items.filter(isServed), items.filter((one) => !isServed(one))];
        const [open, closed] = [
          others.filter((one) => one.state === "open"),
          others.filter((one) => one.state === "closed"),
        ];
        const isWhole = next === null && view.memory.goalsOn.length === 0;
        return together(
          served.length > 0
            ? layout("sheet", ...served.map((one) => goalRow(view, one)))
            : !isWhole
              ? layout("note", said("screen.objective.goals-none-so-far"))
              : layout(
                  "note",
                  said(items.length === 0 ? "screen.objective.goals-none" : "screen.objective.goals-unsaid"),
                ),
          others.length === 0
            ? null
            : fold(
                "goals-others",
                isIn(view) && open.length > 0 ? "screen.objective.goals-say" : "screen.objective.goals-others",
                layout("sheet", ...[...open, ...closed].map((one) => goalRow(view, one))),
              ),
          turning("goals", view.memory.goalsOn, next, (goalsOn) => view.remember({ goalsOn })),
        );
      }),
      goalOpening(view),
    ),
    { means: "screen.objective.goals-means" },
  );

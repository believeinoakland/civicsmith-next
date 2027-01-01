// Objective: what the project is to establish, the measure of success and how it is set, how it is going, and what is
// still short.

import { codeWord } from "@civicsmith/edge-words";
import type { Need, NeedProgress, Objective } from "@civicsmith/slice-projects";
import { chosenApart, labelSaid } from "@civicsmith/ui-apart";
import {
  act,
  called,
  day,
  field,
  fold,
  form,
  type Given,
  gap,
  layout,
  link,
  list,
  type Missing,
  moment,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosing } from "./looking.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { removingText } from "./objective-removing.ts";
import { needStands, progressSaid } from "./objective-said.ts";
import { flowNamed, foundIn, labelsIn, type ObjectiveView, someWithheld } from "./objective-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtBefore,
  joined,
  line,
  orNull,
  sentences,
  space,
  subjectAmong,
  turning,
  untoldIn,
  wentFrom,
  worded,
  wordsOf,
} from "./parts.ts";
import { isIn, projectOf, questionKnown } from "./project-seen.ts";
import { gapRows } from "./project-work.ts";

type Work = Answer<"readProject">;
type Asked = NonNullable<Work["condition"]>["needs"][number];

// ---- what it is to establish ----

/** What an objective is about, and the days it covers. */
function scopeSaid(view: ObjectiveView, { scope: { about, from, to } }: Objective): View | null {
  const names = labelsIn(view.readings.named);
  const days =
    from === null && to === null
      ? null
      : joined(
          [
            from === null ? said("screen.objective.from-start") : day(from),
            to === null ? said("screen.objective.to-now") : day(to),
          ],
          " – ",
        );
  return about.length === 0 && days === null
    ? null
    : line(about.length === 0 ? null : joined(about.map((id) => subjectAmong(names, id))), days);
}

/** The form in which the objective is written, among those that may name somebody. */
const OBJECTIVE = "objective";

/** Whom and what it is about, as the member changes that: each to be taken off, and others to be looked for. */
function aboutWhom(view: ObjectiveView, held: readonly string[], statement: string): View {
  const { memory, readings, remember } = view;
  const now = memory.about ?? held;
  const names = labelsIn(readings.named);
  // What is read is known by whose it is, since the list may have changed since; what isn't, by its place alone.
  const chosen = readings.apart?.is === "read" ? (readings.apart.value?.each ?? []) : [];
  const apart = (id: string, nth: number): View | null => {
    const unread = chosen[nth]?.is === "read" ? undefined : chosen[nth];
    return chosenApart(chosen.find((one) => one.is === "read" && one.value.entity.id === id) ?? unread, labelSaid);
  };
  const typed = memory.naming?.of === OBJECTIVE ? memory.naming.each.statement : undefined;
  const change = (about: readonly string[]): void =>
    remember({ about, naming: { of: OBJECTIVE, each: { statement: typed ?? statement }, about } });
  return layout(
    "stack",
    strong(said("screen.projects.name")),
    now.length === 0
      ? layout("small", said("screen.objective.about-none"))
      : layout(
          "sheet",
          ...now.map((id, nth) =>
            row({
              key: `about-${id}`,
              words: subjectAmong(names, id),
              beneath: apart(id, nth),
              end: press({
                key: id,
                label: "screen.objective.about-off",
                means: "screen.objective.about-off-means",
                tone: "quiet",
                does: () => change(now.filter((one) => one !== id)),
              }),
            }),
          ),
        ),
    choosing({
      of: "about",
      label: "screen.objective.about-look",
      looking: memory.looking,
      found: foundIn(view),
      already: now,
      look: (looking) => remember({ looking }),
      take: (id) =>
        press({
          key: `about-${id}`,
          label: "screen.objective.about-on",
          means: "screen.objective.about-on-means",
          does: () => change([...now, id]),
        }),
    }),
  );
}

/** Saying what the project is to establish, or saying it anew with a reason. */
// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
function stating(view: ObjectiveView, { objective, last }: Work): View {
  const { memory, readings, remember } = view;
  const [before, whom] = [courtBefore(readings.court, OPS.stateObjective.name), whomIn(view, OBJECTIVE)];
  const statement = objective?.statement.words ?? "";
  const held = objective?.scope.about ?? [];
  const days = (name: "from" | "to", label: Phrase): View => {
    const starts = objective?.scope[name] ?? null;
    return field({ name: `objective-${name}`, label, takes: "day", ...(starts !== null && { starts }) });
  };
  return fold(
    "state",
    objective === null ? "screen.objective.state" : "screen.objective.revise",
    form(
      field({
        name: "objective",
        label: "screen.objective.statement",
        help: "screen.objective.statement-help",
        takes: "lines",
        ownWords: true,
        ...(statement !== "" && { starts: statement }),
        paused: (words) =>
          remember({ naming: nowNaming(memory.naming, OBJECTIVE, "statement", words, memory.about ?? held) }),
      }),
      whom.shown,
      aboutWhom(view, held, statement),
      days("from", "screen.objective.from"),
      days("to", "screen.objective.to"),
      layout("small", said("screen.objective.days-help")),
      before.note,
      layout(
        "acts",
        act(OPS.stateObjective, {
          label: objective === null ? "screen.objective.state" : "screen.objective.revise",
          tone: "primary",
          reason: objective === null ? "none" : "asked",
          args: (given) => {
            const words = given.typed("objective").trim();
            return words === ""
              ? { missing: "screen.objective.statement-needed" }
              : {
                  project: projectOf(view.address),
                  statement: worded(words),
                  scope: {
                    about: memory.about ?? held,
                    from: orNull(given.typed("objective-from")),
                    to: orNull(given.typed("objective-to")),
                  },
                  reason: objective === null ? null : given.reason,
                  acknowledged: whom.meant(given),
                  was: last.objective,
                };
          },
          ...before.after,
          ...whom.onRefused,
          then: () => remember({ naming: null, about: null, looking: null }),
        }),
      ),
    ),
  );
}

/** Every objective and condition before, with removing for good whatever words of them may not be held. */
function earlier(view: ObjectiveView): View {
  const { memory, readings, remember } = view;
  return memory.historyOn === null
    ? layout(
        "acts",
        press({
          label: "screen.objective.history-show",
          means: "screen.objective.history-means",
          tone: "quiet",
          does: () => remember({ historyOn: [] }),
        }),
      )
    : state(asked(readings.history), ({ items, next, withheld, sourceWithheld }) =>
        together(
          items.length === 0
            ? withheld || sourceWithheld
              ? null
              : layout("small", said("screen.objective.history-none"))
            : layout(
                "sheet",
                ...items.map((one) => {
                  const { by, at, why } =
                    one.was === "objective" ? one.objective : one.was === "condition" ? one.condition : one;
                  const written = one.was === "objective" ? one.objective.statement : why;
                  return row({
                    key: `${one.was}-${at}`,
                    words:
                      one.was === "objective"
                        ? wordsOf(one.objective.statement)
                        : one.was === "no_condition"
                          ? said("screen.objective.measure-taken-away")
                          : list(one.condition.needs.map((need) => needSaid(view, need))),
                    beneath: line(
                      said(one.was === "objective" ? "screen.objective.title" : MEASURE),
                      byAndWhen({ by, at }),
                    ),
                    says: together(
                      why === null ? null : layout("small", wordsOf(why)),
                      // What it says and why were written by one act, and go together.
                      written === null || !isIn(view) ? null : removingText(view, written, "project"),
                    ),
                  });
                }),
              ),
          someWithheld(withheld || sourceWithheld),
          turning("history", memory.historyOn ?? [], next, (historyOn) => remember({ historyOn })),
        ),
      );
}

export const established = (view: ObjectiveView): View =>
  section(
    "screen.objective.establishes",
    together(
      state(view.readings.work, (work) =>
        together(
          work.objective === null
            ? layout("note", said("screen.project.no-objective"))
            : layout(
                "sheet",
                row({
                  key: "objective",
                  mark: withIcon("status"),
                  words: wordsOf(work.objective.statement),
                  beneath: line(
                    scopeSaid(view, work.objective) ?? said("screen.objective.about-none"),
                    byAndWhen(work.objective),
                  ),
                  says: work.objective.why === null ? null : wordsOf(work.objective.why),
                }),
              ),
          isIn(view) ? stating(view, work) : null,
        ),
      ),
      earlier(view),
    ),
    { means: "screen.project.objective-means" },
  );

// ---- what success means ----

const MEASURE = "screen.objective.measure";
const LETTERS = ["A", "B", "C"] as const;
const CONNECTIONS = [...LETTERS, "D"] as const;
const THROUGH = ["member_of", "proxy_for", "overlaps"] as const;

const letterOr = (letter: string | null): View =>
  letter === null ? said("screen.objective.any-letter") : strong(called(letter));

/** What one need asks of the record, whole. */
// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
export function needSaid(view: ObjectiveView, need: Need): View {
  if (need.needs === "evidence")
    return together(
      questionKnown(view, need.question),
      layout(
        "small",
        line(
          together(said(codeWord("basis", "capture")), space, letterOr(need.capture)),
          together(said(codeWord("basis", "connection")), space, letterOr(need.connection)),
        ),
      ),
    );
  const flow = flowNamed(view, need.progression);
  const stage = (key: string): View => called(flow?.stages.find((one) => one.key === key)?.name ?? key);
  const { amount } = need;
  return together(
    sentences(
      said({ key: "screen.objective.share-of", values: { share: need.share } }),
      strong(called(flow?.name ?? need.progression)),
    ),
    layout(
      "small",
      line(
        together(
          said(need.through === null ? "screen.objective.of-itself" : codeWord("entities", need.through)),
          space,
          subjectAmong(labelsIn(view.readings.named), need.of),
        ),
        need.ofKind === null ? null : said(codeWord("entities", need.ofKind as Parameters<typeof codeWord>[1])),
        together(said("screen.objective.holds"), space, joined(need.stages.map(stage))),
        together(said(codeWord("basis", "connection")), space, letterOr(need.letter)),
        amount === null
          ? null
          : together(
              said("screen.objective.amount"),
              space,
              called(`${amount.min ?? "…"} – ${amount.max ?? "…"} ${amount.currency}`),
              amount.from === null && amount.to === null
                ? null
                : [space, called(`(${amount.from ?? "…"} – ${amount.to ?? "…"})`)],
            ),
      ),
    ),
  );
}

type NeedGiven = Taken<"setCondition">["needs"][number];
const bare = ({ key: _key, ...need }: Asked): NeedGiven => need as NeedGiven;

/** The acts on the measure of success, among the forms that may name somebody: every need is judged anew by each. */
const SUCCESS = "success";

/** Writing the condition anew: every need it is to have, each as the record holds it but for the one added or taken out. */
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
function writing(
  view: ObjectiveView,
  work: Work,
  given: {
    readonly key: string;
    readonly label: Phrase;
    readonly quiet?: true;
    readonly needs: (given: Given) => readonly NeedGiven[] | Missing;
  },
): View {
  const [before, whom] = [courtBefore(view.readings.court, OPS.setCondition.name), whomIn(view, SUCCESS)];
  return act(OPS.setCondition, {
    key: given.key,
    label: given.label,
    tone: given.quiet === true ? "quiet" : "primary",
    args: (typed) => {
      const needs = given.needs(typed);
      return "missing" in needs
        ? needs
        : {
            project: projectOf(view.address),
            needs,
            reason: typed.reason,
            acknowledged: whom.meant(typed),
            was: work.last.condition,
          };
    },
    ...before.after,
    ...whom.onRefused,
    then: () => view.remember({ flow: null, looking: null, naming: null }),
  });
}

const menu = (
  name: string,
  label: Phrase,
  all: readonly { readonly value: string; readonly words: View }[],
  help?: Phrase,
) => field({ name, label, takes: { one: all }, choices: "menu", ...(help !== undefined && { help }) });
const NONE = "none";
const letterMenu = (name: string, label: Phrase, all: readonly string[]): View =>
  menu(name, label, [
    ...all.map((letter) => ({ value: letter, words: called(letter) })),
    { value: NONE, words: said("screen.objective.any-letter") },
  ]);

/** That the evidence on a question is as strong as is said. */
function askingEvidence(view: ObjectiveView, work: Work, held: readonly NeedGiven[]): View {
  const { drawn } = view.readings;
  return state(drawn, ({ items, next }) => {
    const all = items.filter(({ state: how, questionState }) => how !== "left" && questionState !== "dismissed");
    return all.length === 0
      ? layout("note", said(next === null ? "screen.objective.needs-question" : "screen.project.choices-part"))
      : form(
          menu(
            "need-question",
            "screen.objective.which-question",
            all.map(({ question }) => ({ value: String(question), words: questionKnown(view, question) })),
          ),
          next === null ? null : layout("small", said("screen.project.choices-part")),
          letterMenu("need-capture", "screen.objective.capture-letter", LETTERS),
          letterMenu("need-connection", "screen.objective.connection-letter", CONNECTIONS),
          layout("small", said("screen.objective.letters-say")),
          layout(
            "acts",
            writing(view, work, {
              key: "evidence",
              label: "screen.objective.need-add",
              needs: ({ chosen }) => {
                const question = all.find((one) => one.question === chosen("need-question"))?.question ?? null;
                const capture = LETTERS.find((one) => one === chosen("need-capture")) ?? null;
                const connection = CONNECTIONS.find((one) => one === chosen("need-connection")) ?? null;
                if (question === null) return { missing: "screen.objective.question-needed" };
                return capture === null && connection === null
                  ? { missing: "screen.objective.letter-needed" }
                  : [...held, { needs: "evidence" as const, question, capture, connection }];
              },
            }),
          ),
        );
  });
}

/** What of a flow has to be held, of whom, for how many: the fields, once a flow is chosen. */
function flowFields(
  view: ObjectiveView,
  work: Work,
  held: readonly NeedGiven[],
  about: Objective["scope"]["about"],
): View {
  const names = labelsIn(view.readings.named);
  return state(asked(view.readings.flow), ({ key, name, stages, follows }) =>
    form(
      layout("small", strong(called(name))),
      menu(
        "need-of",
        "screen.objective.whose",
        about.map((id) => ({ value: id, words: subjectAmong(names, id) })),
        "screen.objective.whose-help",
      ),
      menu("need-through", "screen.objective.through", [
        { value: NONE, words: said("screen.objective.through-itself") },
        ...THROUGH.map((kind) => ({ value: kind, words: said(codeWord("entities", kind)) })),
      ]),
      follows.length < 2
        ? null
        : menu("need-kind", "screen.objective.kind", [
            { value: NONE, words: said("screen.objective.any-kind") },
            ...follows.map((kind) => ({
              value: kind,
              words: said(codeWord("entities", kind as Parameters<typeof codeWord>[1])),
            })),
          ]),
      field({
        name: "need-stages",
        label: "screen.objective.stages",
        help: "screen.objective.stages-help",
        takes: { any: stages.map((stage) => ({ value: stage.key, words: called(stage.name) })) },
        choices: "plain",
      }),
      letterMenu("need-letter", "screen.objective.connection-letter", CONNECTIONS),
      field({
        name: "need-share",
        label: "screen.objective.share",
        help: "screen.objective.share-help",
        takes: "number",
      }),
      fold(
        "amount",
        "screen.objective.amount-only",
        together(
          field({ name: "need-min", label: "screen.objective.amount-min", takes: "line" }),
          field({ name: "need-max", label: "screen.objective.amount-max", takes: "line" }),
          field({ name: "need-currency", label: "screen.objective.currency", takes: "line", most: 3 }),
          field({ name: "need-from", label: "screen.objective.from", takes: "day" }),
          field({ name: "need-to", label: "screen.objective.to", takes: "day" }),
        ),
      ),
      layout(
        "acts",
        writing(view, work, {
          key: "flow",
          label: "screen.objective.need-add",
          needs: ({ chosen, ticked, typed }) => {
            const [of, share] = [about.find((id) => id === chosen("need-of")) ?? null, Number(typed("need-share"))];
            const wanted = stages.map((one) => one.key).filter((one) => ticked("need-stages").includes(one));
            const [min, max] = [orNull(typed("need-min")), orNull(typed("need-max"))];
            const currency = typed("need-currency").trim().toUpperCase();
            if (of === null) return { missing: "screen.objective.whose-needed" };
            if (wanted.length === 0) return { missing: "screen.objective.stages-needed" };
            if (!Number.isInteger(share) || share < 1 || share > 100)
              return { missing: "screen.objective.share-needed" };
            if ((min !== null || max !== null) && currency === "")
              return { missing: "screen.objective.currency-needed" };
            const [through, ofKind] = [chosen("need-through"), chosen("need-kind")];
            return [
              ...held,
              {
                needs: "flow" as const,
                progression: key,
                of,
                through: THROUGH.find((one) => one === through) ?? null,
                ofKind: ofKind === null || ofKind === NONE ? null : ofKind,
                amount:
                  min === null && max === null
                    ? null
                    : {
                        ...{ min, max, currency, kind: null, phase: null },
                        from: orNull(typed("need-from")),
                        to: orNull(typed("need-to")),
                      },
                stages: wanted,
                letter: CONNECTIONS.find((one) => one === chosen("need-letter")) ?? null,
                share,
              },
            ];
          },
        }),
      ),
    ),
  );
}

/** That what follows a flow of steps is held whole, for as many as is said. */
function askingFlow(view: ObjectiveView, work: Work, held: readonly NeedGiven[]): View {
  const { memory, remember } = view;
  const about = work.objective?.scope.about ?? [];
  return about.length === 0
    ? layout("note", said("screen.objective.flow-needs-about"))
    : layout(
        "stack",
        layout("small", said("screen.objective.flow-says")),
        choosing({
          of: "flow",
          label: "screen.objective.flow-look",
          looking: memory.looking,
          found: foundIn(view),
          already: [],
          look: (looking) => remember({ looking }),
          take: (flow) =>
            press({
              key: `flow-${flow}`,
              label: "screen.objective.flow-take",
              means: "screen.objective.flow-take-means",
              on: memory.flow === flow,
              does: () => remember({ flow }),
            }),
        }),
        memory.flow === null ? null : flowFields(view, work, held, about),
      );
}

const measuring = (view: ObjectiveView, work: Work, held: readonly NeedGiven[]): View =>
  fold(
    "measure",
    "screen.objective.set-measure",
    together(
      subsection("screen.objective.need-evidence", askingEvidence(view, work, held)),
      subsection("screen.objective.need-flow", askingFlow(view, work, held)),
    ),
  );

// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
export const success = (view: ObjectiveView): View | null =>
  state(view.readings.work, (work) => {
    const { objective, condition } = work;
    if (objective === null) return layout("stack");
    const needs = condition?.needs ?? [];
    return section(
      "screen.objective.success",
      together(
        needs.length === 0
          ? layout(
              "note",
              said(
                condition?.withheld === true ? "screen.objective.measure-withheld" : "screen.objective.measure-none",
              ),
            )
          : layout(
              "sheet",
              ...needs.map((need) =>
                row({
                  key: `need-${need.key}`,
                  mark: withIcon("accepted"),
                  words: needSaid(view, need),
                  // Beneath the need, since what the act asks and why it was refused take the width.
                  says: isIn(view)
                    ? writing(view, work, {
                        key: `out-${need.key}`,
                        label: "screen.themes.take-out",
                        quiet: true,
                        needs: () => needs.filter(({ key }) => key !== need.key).map(bare),
                      })
                    : null,
                }),
              ),
            ),
        needs.length > 1 ? layout("small", said("screen.objective.all-needed")) : null,
        condition === null ? null : layout("small", byAndWhen(condition)),
        condition === null ? null : layout("small", wordsOf(condition.why)),
        needs.length > 0 ? someWithheld(condition?.withheld === true) : null,
        // What a court can reach is told once above the acts that write the measure, of which there is one a need.
        isIn(view) ? courtBefore(view.readings.court, OPS.setCondition.name).note : null,
        // So is whoever a need follows and holds no public role: every need is judged by each of those acts.
        isIn(view) ? whomIn(view, SUCCESS).shown : null,
        isIn(view) ? measuring(view, work, needs.map(bare)) : null,
      ),
      { means: "screen.objective.success-means" },
    );
  });

// ---- how it is going ----

type Instance = Answer<"instancesOf">["items"][number];

/** What one instance of a flow is made of: what it lacks, what stands in place of a stage, how sure its links are, and
 *  what it comes to. */
function instanceRow(view: ObjectiveView, progression: string, one: Instance): View {
  const { of, state: how, lacks, noneExists, discharged, letter, amount, removed } = one;
  const flow = flowNamed(view, progression);
  const stage = (key: string): View => called(flow?.stages.find((each) => each.key === key)?.name ?? key);
  const unfound = amount === null || amount.total === null ? 0 : (amount.unfound?.length ?? 0);
  const stages = (all: Instance["lacks"]): View =>
    joined(
      all.map((each) =>
        together(stage(each.stage), called(": "), said(codeWord("calendar.stage-reading.state", each.state))),
      ),
    );
  return row({
    key: of,
    words: strong(subjectAmong(labelsIn(asked(view.readings.instances)), of)),
    beneath: line(
      how === "undetermined"
        ? undetermined(said("screen.objective.instance-untold"))
        : tag(codeWord("projects", how), { as: how === "meets" ? "good" : "attention" }),
      letter === null ? null : together(said(codeWord("basis", "connection")), space, called(letter)),
      amount === null
        ? null
        : amount.total === null
          ? undetermined(said(codeWord("projects", amount.why)))
          : together(said("screen.objective.comes-to"), space, called(amount.total)),
    ),
    says: together(
      unfound === 0
        ? null
        : layout(
            "small",
            said(
              unfound === 1
                ? "screen.money.sum-not-found-one"
                : { key: "screen.money.sum-not-found", values: { count: unfound } },
            ),
          ),
      lacks.length === 0 ? null : layout("small", said("screen.objective.lacks"), space, stages(lacks)),
      discharged.length === 0 ? null : layout("small", said("screen.objective.discharged"), space, stages(discharged)),
      ...noneExists.map((none) =>
        layout("small", stage(none.stage), called(": "), said("screen.objective.none-exists"), space, moment(none.at)),
      ),
      wentFrom(view, removed),
    ),
    end: link(
      `/app/timeline/${encodeURIComponent(of)}/${encodeURIComponent(progression)}`,
      said("screen.objective.open-steps"),
    ),
  });
}

/** The instances a need counted, once the member asks for them. */
function counted(view: ObjectiveView, need: NeedProgress, asks: Need | undefined): View | null {
  if (need.needs !== "flow" || asks?.needs !== "flow") return null;
  const { memory, readings, remember } = view;
  const isOpen = memory.counted?.need === need.key;
  return together(
    press({
      key: `counted-${need.key}`,
      label: isOpen ? "screen.objective.counted-hide" : "screen.objective.counted-show",
      means: "screen.objective.counted-means",
      tone: "quiet",
      does: () => remember({ counted: isOpen ? null : { need: need.key, on: [] } }),
    }),
    !isOpen
      ? null
      : state(asked(readings.instances), ({ given: { items, next, withheld } }) =>
          together(
            items.length === 0
              ? layout("small", said("screen.project.gap-none-held"))
              : layout("sheet", ...items.map((one) => instanceRow(view, asks.progression, one))),
            someWithheld(withheld),
            turning("counted", memory.counted?.on ?? [], next, (on) => remember({ counted: { need: need.key, on } })),
          ),
        ),
  );
}

// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
export const going = (view: ObjectiveView): View =>
  section(
    "screen.objective.going",
    state(view.readings.work, ({ progress, condition }) =>
      together(
        layout(
          "sheet",
          row({
            key: "progress",
            mark: withIcon("status"),
            words: progressSaid(progress),
            beneath: together(said("screen.objective.worked-out"), space, moment(progress.at)),
          }),
          ...progress.needs.map((need) => {
            const asks = condition?.needs.find(({ key }) => key === need.key);
            return row({
              key: need.key,
              words:
                need.needs === "evidence"
                  ? questionKnown(view, need.question)
                  : asks?.needs === "flow"
                    ? called(flowNamed(view, asks.progression)?.name ?? asks.progression)
                    : said("screen.project.need-flow"),
              beneath: needStands(need),
              says: together(wentFrom(view, need.removed), counted(view, need, asks)),
            });
          }),
        ),
        layout("small", sentences(said("screen.objective.never-typed"), said("screen.project.from-what-you-see"))),
      ),
    ),
    { means: "screen.objective.going-means" },
  );

// ---- what is still short ----

// canon:erj0js — Gap
export const short = (view: ObjectiveView): View | null => {
  const { memory, readings, remember } = view;
  if (readings.work.is === "read" && readings.work.value.condition === null) return null;
  return section(
    "screen.objective.short",
    state(readings.gaps, ({ given: { gaps, progress, removed } }) =>
      together(
        wentFrom(view, untoldIn(readings.work, removed)),
        gaps.items.length === 0
          ? gaps.withheld
            ? layout("note", gap("withheld"))
            : progress === "undetermined"
              ? layout("note", undetermined(said("screen.objective.short-untold")))
              : layout("note", said("screen.objective.short-none"))
          : gapRows(view, gaps.items, labelsIn(readings.gaps)),
        gaps.items.length > 0 ? someWithheld(gaps.withheld) : null,
        turning("gaps", memory.gapsOn, gaps.next, (gapsOn) => remember({ gapsOn })),
      ),
    ),
    { means: "screen.objective.short-means" },
  );
};

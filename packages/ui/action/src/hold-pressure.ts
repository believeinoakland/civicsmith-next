// Litigation hold: the legal threats that wait for an answer, wherever they came; what was recorded as pressure outside any
// action, and recording more of it.

import { codeWord } from "@civicsmith/edge-words";
import type { PressureShown } from "@civicsmith/slice-action";
import {
  act,
  field,
  fold,
  form,
  layout,
  press,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { isPressure, pressureFields } from "./action-pressure.ts";
import { formOf, type HoldView, nowSent, type Pressure, type Pressures } from "./hold-seen.ts";
import { cameSaid, markSaid } from "./hold-shown.ts";
import { heldGiven, heldSaid, holdingFields } from "./holding.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  choicesOf,
  courtBefore,
  joined,
  line,
  mayAct,
  note,
  projectNamed,
  small,
  space,
  toCounsel,
  turning,
  valueOf,
  worded,
} from "./parts.ts";

/** Where pressure came, as an act takes it: the reply, what was filed, or what was recorded. */
export const originOf = ({ came }: Pick<Pressure, "came">) =>
  "entry" in came
    ? { entry: String(came.entry) }
    : "filing" in came
      ? { filing: String(came.filing) }
      : { pressure: String(came.pressure) };
export const keyOf = (one: Pick<Pressure, "came">): string => Object.values(originOf(one))[0] ?? "";

/** The legal threats on which nobody has said anything of a hold: choosing one to place a hold for, or saying, with a
 *  reason, that none is needed. That there is none is said of what the reader may see. */
// canon:7vkb7r — Litigation hold
export function threats(view: HoldView): View {
  const { memory, readings, remember, me } = view;
  const before = courtBefore(readings.court, OPS.sayNoHoldNeeded.name);
  return section(
    "screen.hold.threats",
    state(asked(readings.threats), ({ given: { items, next }, more }) =>
      layout(
        "stack",
        items.length === 0
          ? note(
              said(
                next !== null || memory.threatsOn.length > 0
                  ? "screen.hold.threats-none-here"
                  : "screen.hold.threats-none",
              ),
            )
          : layout(
              "sheet",
              ...items.map((one) => {
                const key = keyOf(one);
                return row({
                  key,
                  words: strong(cameSaid(view, one.came, more)),
                  beneath: "held" in one.came ? heldSaid(one.came.held, (id) => more[`document:${id}`]) : null,
                  says: together(
                    markSaid(one),
                    me?.active !== true
                      ? null
                      : layout(
                          "acts",
                          press({
                            key: `for-${key}`,
                            label: "screen.hold.for-this",
                            means: "screen.hold.for-this-means",
                            ...(memory.from === key && { on: true }),
                            does: () => remember({ from: key }),
                          }),
                          act(OPS.sayNoHoldNeeded, {
                            key,
                            tone: "quiet",
                            args: ({ reason }) => ({ from: originOf(one), why: worded(reason) }),
                            ...before.after,
                          }),
                          toCounsel(
                            "entry" in one.came ? String(one.came.action) : one.project && String(one.project),
                            {
                              as: "button",
                            },
                          ),
                        ),
                  ),
                });
              }),
            ),
        items.length === 0 ? null : before.note,
        turning("threats", memory.threatsOn, next, (threatsOn) => remember({ threatsOn })),
      ),
    ),
    { means: "screen.hold.threats-means" },
  );
}

/** Whether the reader may act on what was recorded for a project, or for the whole team. */
const mayMark = ({ me, readings }: HoldView, { project }: Pick<Pressure, "project">): boolean =>
  mayAct(me, readings.own, project === null ? null : String(project));

/** Saying that what was recorded is pressure of another kind, or none after all. */
function marking(view: HoldView, one: Pressure): View {
  const key = keyOf(one);
  const of = `mark-${key}`;
  const before = courtBefore(view.readings.court, OPS.markRecordedPressure.name);
  return form(
    pressureFields(of, "screen.action.pressure-none"),
    before.note,
    act(OPS.markRecordedPressure, {
      key,
      args: ({ chosen, typed }) => {
        const [kind, words] = [chosen(`${of}-kind`), typed(`${of}-note`)];
        if (kind === "none") return { recorded: key, pressure: null };
        if (!isPressure(kind)) return { missing: "screen.action.pressure-kind-needed" };
        return words.trim() === ""
          ? { missing: "screen.action.pressure-note-needed" }
          : { recorded: key, pressure: { kind, note: worded(words) } };
      },
      ...before.after,
      then: () => view.remember({ open: null }),
    }),
  );
}

/** Opening what was recorded as a question of its own. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
function askingOf(view: HoldView, one: Pressure): View {
  const { memory, readings, remember } = view;
  const key = keyOf(one);
  const of = `ask-${key}`;
  const before = courtBefore(readings.court, OPS.askFromPressure.name);
  const whom = whomIn(view, of);
  return form(
    note(said("screen.action.ask-says")),
    one.project === null ? note(said("screen.hold.ask-no-project")) : null,
    field({
      name: of,
      label: "screen.action.ask-words",
      help: "screen.hold.ask-help",
      takes: "lines",
      most: 500,
      ownWords: true,
      paused: (words) => remember({ naming: nowNaming(memory.naming, of, "words", words) }),
    }),
    whom.shown,
    before.note,
    act(OPS.askFromPressure, {
      key,
      args: (given) => {
        const words = given.typed(of);
        return words.trim() === ""
          ? { missing: "screen.action.ask-needed" }
          : { pressure: key, asks: worded(words), acknowledged: whom.meant(given) };
      },
      ...whom.onRefused,
      ...before.after,
      then: () => remember({ naming: null, open: null }),
    }),
  );
}

const markBefore = (one: PressureShown | null): View =>
  one === null
    ? small(said("screen.hold.was-none"))
    : small(line(said(codeWord("docket.pressure-kind", one.kind)), byAndWhen(one)));

/** What was recorded: what it is, for which project, what held it, the questions opened from it, and the marks before. */
function recorded(view: HoldView, one: Pressure, more: Pressures["more"]): View | null {
  const { memory, readings, remember } = view;
  const { came, before, opened, project } = one;
  if (!("held" in came)) return null;
  const key = keyOf(one);
  const opens = (what: "mark" | "ask", label: "screen.hold.mark-again" | "screen.hold.ask"): View =>
    press({
      key: `${what}-${key}`,
      label,
      means: `${label}-means`,
      tone: "quiet",
      on: memory.open === `${what}-${key}`,
      does: () => remember({ open: memory.open === `${what}-${key}` ? null : `${what}-${key}`, naming: null }),
    });
  return row({
    key,
    words: heldSaid(came.held, (id) => more[`document:${id}`]),
    beneath: project === null ? said("screen.hold.whole-team") : projectNamed(readings.own, String(project)),
    says: layout(
      "stack",
      markSaid(one),
      opened.length === 0
        ? null
        : small(
            said("screen.hold.opened"),
            space,
            joined(
              opened.map((question) =>
                thing({
                  kind: "question",
                  id: String(question),
                  name: said("screen.action.asked-open"),
                  card: [said("screen.find.kind-question")],
                }),
              ),
            ),
          ),
      before.length === 0
        ? null
        : fold(`before-${key}`, "screen.hold.marks-before", layout("stack", ...before.map(markBefore))),
      !mayMark(view, one)
        ? null
        : together(
            layout("acts", opens("mark", "screen.hold.mark-again"), opens("ask", "screen.hold.ask")),
            memory.open === `mark-${key}` ? marking(view, one) : null,
            memory.open === `ask-${key}` ? askingOf(view, one) : null,
          ),
    ),
  });
}

/** Recording pressure that came outside any action: for which project, on which day, of what kind, and what holds it. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:z6r80t — Document pressure against supporters as evidence
function recording(view: HoldView): View | null {
  const { me, readings, remember } = view;
  if (me?.active !== true || !me.capabilities.includes("contribute")) return null;
  const before = courtBefore(readings.court, OPS.recordPressure.name);
  const of = formOf(view, "press");
  const mine = (valueOf(readings.own) ?? []).filter(
    ({ position, active }) => (position === "owner" || position === "joined") && active !== false,
  );
  return form(
    field({
      name: `${of}-project`,
      label: "screen.hold.press-for",
      help: "screen.hold.press-for-help",
      takes: {
        one: [
          { value: "team", words: said("screen.hold.whole-team") },
          ...mine.map(({ project }) => ({
            value: String(project),
            words: projectNamed(readings.own, String(project)),
          })),
        ],
      },
      choices: "menu",
    }),
    choicesOf([readings.own, false]).beside,
    field({ name: `${of}-day`, label: "screen.hold.press-day", takes: "day" }),
    pressureFields(of),
    holdingFields(view, of),
    before.note,
    act(OPS.recordPressure, {
      args: (given) => {
        const [project, on, kind] = [
          given.chosen(`${of}-project`),
          given.typed(`${of}-day`),
          given.chosen(`${of}-kind`),
        ];
        if (project === null || project === "") return { missing: "screen.hold.press-for-needed" };
        if (on === "") return { missing: "screen.due-date.day-needed" };
        if (!isPressure(kind)) return { missing: "screen.action.pressure-kind-needed" };
        const words = given.typed(`${of}-note`);
        if (words.trim() === "") return { missing: "screen.action.pressure-note-needed" };
        const held = heldGiven(view, of, given);
        return "missing" in held
          ? held
          : {
              ...{ project: project === "team" ? null : project, on, held: held.held },
              pressure: { kind, note: worded(words) },
            };
      },
      ...before.after,
      then: () => remember({ ...nowSent(view, "press"), holding: { of: "", by: "", document: null }, looking: null }),
    }),
  );
}

/** What was recorded outside any action, among the pressure at hand, and recording more. */
export function outside(view: HoldView): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.hold.outside",
    layout(
      "stack",
      note(said("screen.hold.outside-says")),
      state(asked(readings.pressure), ({ given: { items, next }, more }) => {
        const all = items.flatMap((one) => recorded(view, one, more) ?? []);
        const isPart = next !== null || memory.pressureOn.length > 0;
        return together(
          all.length === 0
            ? small(said(isPart ? "screen.hold.outside-none-here" : "screen.hold.outside-none"))
            : layout("sheet", ...all),
          turning("pressure", memory.pressureOn, next, (pressureOn) => remember({ pressureOn })),
        );
      }),
      recording(view),
    ),
    { means: "screen.hold.outside-means" },
  );
}

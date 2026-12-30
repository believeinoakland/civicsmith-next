// Removing for good words that members wrote in a plan, or that a proposal for it states. Who did what and when stays.

import { act, field, fold, form, layout, said, type View } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { joined, small, valueIn, wordsOf } from "./parts.ts";
import type { Known, Option, PlanView } from "./plan-seen.ts";
import { groundOf, grounds } from "./removing.ts";

type Text = { readonly act: unknown; readonly words: string | null; readonly gone: string | null };
const TEXTS = "plan-texts";

/** Whom an option would address, now or in an earlier wording. */
type Whom = Exclude<Option["to"], { readonly is: "office" }> | { readonly is: "office" };
const whomIn = (to: Whom): readonly (Text | null)[] =>
  to === null || to.is === "office"
    ? []
    : to.is === "audience"
      ? [to.described]
      : to.is === "undetermined"
        ? [to.why]
        : to.is === "press"
          ? [to.role, to.name]
          : [to.role];

/** What an act of the history put in the place of what stood: an earlier wording is told there alone. */
function putBy(put: Answer<"planHistory">["items"][number]["put"]): readonly (Text | null)[] {
  if (put === null) return [];
  if ("title" in put) return [put.title];
  if ("wants" in put) return [put.wants];
  if ("option" in put) {
    const { summary, detail, to, dates } = put.option;
    return [summary, detail, ...whomIn(to), ...dates.map(({ says }) => says)];
  }
  return "name" in put
    ? [put.name, ...put.phases.flatMap(({ name, checkpoint }) => [name, checkpoint?.condition ?? null])]
    : [];
}

/** The words that stand on the page, each once, under the act that wrote them: those of one act go together. Earlier ones
 *  are among them once the history or the notes that hold them are shown. */
function textsOf({ readings }: PlanView, { plan }: Known): ReadonlyMap<string, readonly Text[]> {
  const { closed, paused } = plan;
  const history = [
    ...(valueIn(readings.history)?.given.items ?? []),
    ...(valueIn(readings.since)?.each ?? []).flatMap((one) => valueIn(one)?.given.items ?? []),
  ];
  const all: readonly (Text | null)[] = [
    plan.title,
    ...(closed === null ? [] : [closed.why, closed.differently]),
    paused === null ? null : paused.why,
    ...plan.about.map(({ wants }) => wants),
    ...plan.options.flatMap(({ summary, detail, to, dates, decided, preparation }) => [
      ...[summary, detail, ...whomIn(to), ...dates.map(({ says }) => says)],
      ...[decided?.why ?? null, ...preparation.map(({ says }) => says)],
    ]),
    ...plan.scenarios.flatMap(({ name, phases, aside }) => [
      name,
      ...phases.flatMap((phase) => [
        ...[phase.name, phase.checkpoint?.condition ?? null, phase.checkpoint?.judged?.note ?? null],
      ]),
      aside?.why ?? null,
    ]),
    ...(valueIn(readings.notes)?.items ?? []).map(({ says }) => says),
    ...history.flatMap(({ wrote, put }) => [...putBy(put), wrote]),
  ];
  const by = new Map<string, readonly Text[]>();
  for (const one of all) {
    if (one === null || one.words === null) continue;
    const held = by.get(String(one.act)) ?? [];
    if (!held.some(({ words }) => words === one.words)) by.set(String(one.act), [...held, one]);
  }
  return by;
}

/** The form for it, `null` where nobody's words stand there. It stays open once the plan is closed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2fvj3r — Expunging
export function removingFromPlan(view: PlanView, known: Known): View | null {
  const texts = [...textsOf(view, known)];
  if (texts.length === 0) return null;
  const { ground } = view.memory;
  return fold(
    "removing-plan",
    "screen.plan.remove-words",
    form(
      layout("note", said("screen.plan.removing-says")),
      field({
        ...{ name: TEXTS, label: "screen.matter.which-words", choices: "plain" },
        takes: {
          any: texts.map(([value, all]) => ({
            value,
            words: joined(
              all.map((one) => wordsOf(one)),
              " · ",
            ),
          })),
        },
      }),
      grounds(ground, TEXTS, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      act(OPS.expungeFromPlan, {
        reason: "asked",
        args: (given) => {
          const ticked = given.ticked(TEXTS);
          if (ticked.length === 0) return { missing: "screen.project.texts-needed" };
          const why = groundOf(ground, TEXTS, given);
          return "missing" in why ? why : { what: ticked.map((one) => ({ act: one })), ...why, reason: given.reason };
        },
        then: () => view.remember({ ground: null }),
      }),
    ),
  );
}

/** Removing for good what one proposal states, why, and why it was set aside. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function removingProposal(view: PlanView, proposal: string): View {
  const { ground } = view.memory;
  const of = `proposal-${proposal}`;
  return fold(
    `removing-${of}`,
    "screen.plan.remove-proposal",
    form(
      layout("note", said("screen.plan.removing-proposal-says")),
      grounds(ground, of, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      act(OPS.expungeOptionProposal, {
        ...{ key: proposal, reason: "asked" },
        args: (given) => {
          const why = groundOf(ground, of, given);
          return "missing" in why ? why : { proposals: [proposal], ...why, reason: given.reason };
        },
        then: () => view.remember({ ground: null }),
      }),
    ),
  );
}

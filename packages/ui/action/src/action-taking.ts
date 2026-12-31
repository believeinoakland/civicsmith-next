// Action: taking up a proposal with changes. Each part of it can be changed in a form that begins with what is proposed, or
// written anew in its place; the record keeps which.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  said,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { levelAndCite, levelOf } from "./action-changing.ts";
import { BEARINGS, questionNamed } from "./action-letters.ts";
import { type Action, type ActionView, asideOf, type Proposal } from "./action-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { courtBefore, line, maybe, small, subjectNamed, valueOf, whenDay, worded, wordsOf } from "./parts.ts";
import { TIERS, tierSaid } from "./shown.ts";

type Proposed = Proposal["proposal"];
type Of<P extends Proposed["propose"]> = Extract<Proposed, { readonly propose: P }>;
type Changing = { readonly fields: View; readonly content: (given: Given) => Proposed | Missing };
const missing = (key: Phrase): Missing => ({ missing: key });

/** Those of a list that stay, each ticked to begin with. */
const staying = (name: string, all: readonly View[]): View =>
  field({
    name,
    label: "screen.action.taking-stay",
    takes: { any: all.map((words, nth) => ({ value: String(nth), words })) },
    choices: "plain",
    held: all.map((_, nth) => String(nth)),
  });
const stay = <T>(all: readonly T[], ticks: readonly string[]): readonly T[] =>
  all.filter((_, nth) => ticks.includes(String(nth)));
/** Several to choose one from, where none chosen leaves what is proposed. */
const another = (name: string, label: Phrase, all: readonly { readonly value: string; readonly words: View }[]): View =>
  field({
    name,
    label,
    takes: { one: [{ value: "", words: said("screen.action.taking-as-is") }, ...all] },
    choices: "menu",
  });
const why = (name: string, stands: string): View =>
  field({ name, label: "screen.action.taking-why", takes: "lines", most: 2_000, ownWords: true, starts: stands });

/** What a records request would seek: of what, how far along it is asked for, and whose. */
export function soughtSaid(
  { readings }: Pick<ActionView, "readings">,
  { progression, of, stage }: Of<"seeks">["seeks"][number],
): View {
  const labels = [readings.proposals, asideOf({ readings })].map((one) => maybe(valueOf(one)?.more.labels));
  return together(
    called(`${progression.replaceAll("_", " ")}, ${stage.replaceAll("_", " ")}: `),
    subjectNamed(labels.find((one) => valueOf(one)?.some(({ id }) => String(id) === of)) ?? labels[0] ?? labels[1], of),
  );
}

const OWED = ["them", "us", "undetermined"] as const;
/** The day that a proposed date states or is counted from, put in place of the one proposed. */
function onDay({ basis }: Of<"clock">, at: object): Of<"clock">["basis"] | null {
  if ("date" in basis) return { ...basis, date: at } as unknown as Of<"clock">["basis"];
  return "anchor" in basis && "at" in basis.anchor
    ? ({ ...basis, anchor: { ...basis.anchor, at } } as unknown as Of<"clock">["basis"])
    : null;
}

/** The fields by which a proposal is changed, and what they come to. */
function changing(view: ActionView, action: Action, given: Proposed, of: (part: string) => string): Changing {
  switch (given.propose) {
    case "tier":
      return {
        fields: together(
          field({
            name: of("tier"),
            label: "screen.action.tier",
            help: "screen.action.tier-help",
            takes: {
              one: TIERS.filter((one) => one !== "undetermined").map((value) => ({ value, words: tierSaid(value) })),
            },
            choices: "plain",
          }),
          why(of("why"), given.why),
        ),
        content: ({ chosen, typed }) => {
          const tier = TIERS.find((one) => one === chosen(of("tier")));
          return tier === undefined || tier === "undetermined"
            ? missing("screen.action.tier-needed")
            : { ...given, tier, why: typed(of("why")).trim() };
        },
      };
    case "laws":
      return {
        fields: together(
          staying(
            of("stay"),
            given.laws.map((one) => {
              if (!("law" in one)) return line(called(one.citation), said(codeWord("action", one.level)));
              const held = action.laws.find(({ law }) => String(law) === one.law);
              return held === undefined ? said("screen.action.law-gone") : wordsOf(held.citation);
            }),
          ),
          small(said("screen.action.laws-by-hand")),
          levelAndCite(of("law")),
          why(of("why"), given.why),
        ),
        content: ({ ticked, chosen, typed }) => {
          const citation = typed(`${of("law")}-cite`).trim();
          const level = levelOf(chosen(`${of("law")}-level`));
          if (citation !== "" && level === null) return missing("screen.action.level-needed");
          return {
            ...given,
            laws: [
              ...stay(given.laws, ticked(of("stay"))),
              ...(citation === "" || level === null ? [] : [{ level, citation, norm: null }]),
            ],
            why: typed(of("why")).trim(),
          };
        },
      };
    case "seeks":
      return {
        fields: together(
          staying(
            of("stay"),
            given.seeks.map((one) => soughtSaid(view, one)),
          ),
          why(of("why"), given.why),
        ),
        content: ({ ticked, typed }) => ({
          ...given,
          seeks: stay(given.seeks, ticked(of("stay"))),
          why: typed(of("why")).trim(),
        }),
      };
    case "clock": {
      const hasDay = onDay(given, {}) !== null;
      return {
        fields: together(
          field({
            name: of("says"),
            label: "screen.action.what-is-due",
            takes: "line",
            most: 500,
            ownWords: true,
            starts: given.says,
          }),
          hasDay
            ? field({
                name: of("day"),
                label: "screen.action.taking-day",
                help: "screen.action.taking-day-help",
                takes: "day",
              })
            : null,
          another(
            of("owed"),
            "screen.action.taking-owed",
            OWED.map((value) => ({ value, words: said(codeWord("action-dates", value)) })),
          ),
          action.laws.length === 0
            ? null
            : another(
                of("law"),
                "screen.action.law-belongs",
                action.laws.map(({ law, citation }) => ({ value: String(law), words: wordsOf(citation) })),
              ),
        ),
        content: ({ typed, chosen }) => {
          const [says, day] = [typed(of("says")).trim(), hasDay ? typed(of("day")) : ""];
          if (says === "") return missing("screen.action.what-is-due-needed");
          const when = day === "" ? null : whenDay(view.readings.zone, day);
          if (when !== null && "missing" in when) return when;
          return {
            ...given,
            says,
            basis: (when === null ? null : onDay(given, when.at)) ?? given.basis,
            owedBy: OWED.find((one) => one === chosen(of("owed"))) ?? given.owedBy,
            law: chosen(of("law")) || given.law,
          };
        },
      };
    }
    case "layout":
      return {
        fields: layout(
          "stack",
          ...given.claims.map(({ claim, note }, nth) =>
            layout(
              "box",
              strong(questionNamed(view, claim)),
              another(
                of(`bearing-${nth}`),
                "screen.action.taking-bears",
                BEARINGS.map((value) => ({ value, words: said(codeWord("action-keeping", value)) })),
              ),
              field({
                name: of(`note-${nth}`),
                label: codeWord("action", "note"),
                takes: "lines",
                most: 2_000,
                ownWords: true,
                starts: note ?? "",
              }),
            ),
          ),
        ),
        content: ({ chosen, typed }) => ({
          ...given,
          claims: given.claims.map(({ claim, bearing }, nth) => ({
            claim,
            bearing: BEARINGS.find((one) => one === chosen(of(`bearing-${nth}`))) ?? bearing,
            note: typed(of(`note-${nth}`)).trim() || null,
          })),
        }),
      };
  }
}

/** Taking a proposal up with the member's changes, or with their own in its place, which only they can say. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takingChanged(
  view: ActionView,
  action: Action,
  { id, proposal: given }: Proposal,
  needsReason: boolean,
): View {
  const key = String(id);
  const of = (part: string): string => `take-${key}-${part}`;
  const { fields, content } = changing(view, action, given, of);
  return form(
    fields,
    field({
      name: of("own"),
      label: "screen.question.own-words",
      takes: { any: [{ value: "own", words: said("screen.question.own-words-yes") }] },
    }),
    act(OPS.acceptForAction, {
      key: `${key}-changed`,
      label: "screen.action.taking-take",
      reason: needsReason ? "asked" : "none",
      args: (all) => {
        const changed = content(all);
        if ("missing" in changed) return changed;
        if (JSON.stringify(changed) === JSON.stringify(given)) return missing("screen.send.nothing-changed");
        return {
          ...{ proposal: key, seen: action.seen, reason: needsReason ? worded(all.reason) : null },
          taken: { uptake: all.ticked(of("own")).length > 0 ? "own_words" : "edited", content: changed },
        } as Taken<"acceptForAction">;
      },
      ...courtBefore(view.readings.court, OPS.acceptForAction.name).after,
    }),
  );
}

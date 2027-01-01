// Where the money went, as a picture: a line from who paid to who was paid for every figure between the two, with whatever
// is its center.

import { codeWord } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { MoneyFact, Party } from "@civicsmith/substrate-money";
import {
  type Connection,
  called,
  type GraphThing,
  graph,
  type Reading,
  said,
  section,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { amountOf, doubtsOf, type Known, type MoneyView, partySaid, periodOf } from "./money-page.ts";
import {
  atTimes,
  gapless,
  inLine,
  kindWord,
  labelSaid,
  type Named,
  type Names,
  note,
  removedSaid,
  UNTOLD,
} from "./parts.ts";

/** The most figures in one picture. */
const LINES = 60;
const KINDS: Readonly<Partial<Record<EntityKind, GraphThing["is"]>>> = {
  person: "person",
  office: "office",
  institution: "organization",
  body: "organization",
  movement: "organization",
  fund: "fund",
  contract: "document",
};
/** What a side stands as in the picture: the fund it names before the body, since money moves between funds; else a thing
 *  of its own. Two that a source calls by the same words may be two, so neither the words nor a side left open join. */
// canon:dnfzmn — Funds and accounts are entities with scheme identifiers; a party held only as written joins nothing
const keyOf = ({ id }: MoneyFact, party: Party, side: string): string =>
  (party.stated ? (party.fund ?? party.entity ?? party.account) : null) ??
  `${party.stated ? "written" : "unstated"} ${id} ${side}`;

function thingFor(key: string, party: Party, names: Names): GraphThing {
  if (!party.stated) return { key, name: null, is: "unstated", card: [said("screen.money.not-stated")] };
  const id = party.fund ?? party.entity ?? party.account;
  if (id === null)
    return {
      key,
      name: party.asWritten ?? party.identifier?.value ?? null,
      is: "other",
      card: [said("screen.money.as-written")],
    };
  const known = names.entity(id);
  if (typeof known === "string") return { key, name: { key: UNTOLD[known] }, is: "other", card: [] };
  return known === null
    ? { key, name: null, is: "other", card: [] }
    : { key, name: known.label, is: KINDS[known.kind] ?? "other", card: [kindWord(known.kind)] };
}

type Between = { readonly from: string; readonly to: string; readonly figures: readonly Known[] };
/** One line of the picture: of one figure, by its amount, its stage and its period; of several, by how many there are and
 *  to whom they go, each told on its card and none added to another, since a plan, a commitment and a payment may be of
 *  one amount. */
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
function lineFor({ from, to, figures }: Between): Connection {
  const [{ fact, names }] = figures as readonly [Known, ...Known[]];
  const figureSaid = (one: Known): View =>
    inLine(
      called(amountOf(one.fact)),
      said(codeWord("money", one.fact.stage ?? one.fact.phase)),
      periodOf(one.fact, one.names),
    );
  const isOne = figures.length === 1;
  // Only what the record follows by itself has several, so either key is then the id of what they have in common.
  const side = (word: "screen.money.column-from" | "screen.money.column-to", party: Party, key: string): View =>
    together(
      said(word),
      called(": "),
      isOne
        ? (partySaid(names, party) ?? said(party.stated ? "screen.money.as-written" : "screen.money.not-stated"))
        : labelSaid(names, key),
    );
  // canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
  const grades = figures.map((one) => one.fact.grade.parties?.weaker.letter ?? null);
  return {
    key: fact.id,
    from,
    to,
    kind: "money",
    word: isOne
      ? figureSaid(figures[0] as Known)
      : together(
          said({ key: "screen.money.graph-figures", values: { count: figures.length } }),
          gapless,
          labelSaid(names, to),
        ),
    // The weakest of them, and none where one has none.
    grade: grades.includes(null) ? null : (grades.toSorted().at(-1) ?? null),
    card: [
      side("screen.money.column-from", fact.payer, from),
      side("screen.money.column-to", fact.payee, to),
      ...(isOne
        ? [said(codeWord("money", fact.kind)), ...doubtsOf(fact)]
        : figures.map((one) => inLine(figureSaid(one), said(codeWord("money", one.fact.kind)), ...doubtsOf(one.fact)))),
    ],
  };
}

/** The lines of the picture: one for each pair and direction, however many figures it stands for. */
export function linesOf(figures: readonly Known[]): readonly Connection[] {
  const between = new Map<string, Between>();
  for (const one of figures) {
    const [from, to] = [keyOf(one.fact, one.fact.payer, "payer"), keyOf(one.fact, one.fact.payee, "payee")];
    const pair = `${from} > ${to}`;
    between.set(pair, { from, to, figures: [...(between.get(pair)?.figures ?? []), one] });
  }
  return [...between.values()].map(lineFor);
}

/** The things the asks of a center's own figures go by: only somebody or something the record follows can be asked of. */
export const followed = (trail: readonly string[]): readonly string[] => trail.filter((key) => key.startsWith("ENT-"));

/** The trail drawn. What was read of each center stays with it, so that everything of the picture's trail is among its
 *  things. */
export function pictureOn({ memory, remember, readings, liking }: MoneyView, own: readonly Known[]): View {
  const flows = followed(memory.trail).map((key) => atTimes(readings[`flow-${key}`]));
  const more = flows.flatMap((flow: Reading<Named<{ readonly items: readonly MoneyFact[] }>> | undefined) =>
    flow?.is === "read" ? flow.value.given.items.map((fact): Known => ({ fact, names: flow.value.names })) : [],
  );
  const all = [
    ...new Map(
      [...own, ...more].filter(({ fact }) => fact.withdrawn === null).map((one) => [one.fact.id, one]),
    ).values(),
  ];
  const shown = all.slice(0, LINES);
  const things = new Map<string, GraphThing>();
  const count = new Map<string, number>();
  for (const { fact, names } of shown) {
    const [from, to] = [keyOf(fact, fact.payer, "payer"), keyOf(fact, fact.payee, "payee")];
    if (!things.has(from)) things.set(from, thingFor(from, fact.payer, names));
    if (!things.has(to)) things.set(to, thingFor(to, fact.payee, names));
    count.set(from, (count.get(from) ?? 0) + 1);
  }
  const steps = linesOf(shown);
  const center = [...count].toSorted(([, one], [, other]) => other - one)[0]?.[0];
  if (center === undefined) return note("screen.money.graph-none");
  // One that a later reading no longer has keeps its place, unnamed: the picture can't be drawn without it.
  for (const key of memory.trail)
    if (!things.has(key)) things.set(key, { key, name: { key: UNTOLD.waiting }, is: "other", card: [] });
  const trail = memory.trail.length === 0 ? ([center] as const) : (memory.trail as readonly [string, ...string[]]);
  return section(
    "screen.money.graph",
    together(
      removedSaid(
        flows.flatMap((flow) => (flow?.is === "read" ? flow.value.given.removed : [])),
        liking.language,
      ),
      graph({ trail, things: [...things.values()], steps, choose: (next) => remember({ trail: next }) }),
      flows.some((flow) => flow === undefined || flow.is === "waiting") ? note("screen.money.graph-reading") : null,
      flows.some((flow) => flow?.is === "refused" || flow?.is === "unreached")
        ? note("screen.money.graph-unread")
        : null,
      all.length > shown.length ||
        steps.some(({ from, to }) => from === to) ||
        flows.some((flow) => flow?.is === "read" && flow.value.given.next !== null)
        ? note("screen.money.graph-cut")
        : null,
    ),
    { means: "screen.money.graph-means" },
  );
}

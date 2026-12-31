// The figures of a calculation judged together: which of its inputs' figures count, what is waited for, and what is kept
// of it, by which a later reading learns whether they would still be judged so, and by which the calculation is seen.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { countedThrough, type Table, type TableKey } from "@civicsmith/substrate-datasets";
import { documentUnder, factOf, type MoneyFact, type MoneyFactId, statesOf } from "@civicsmith/substrate-money";
import type { FiguresChosen } from "../contract.ts";
import { chosenHeld } from "./chosen.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { type Bound, bindInput, type InputGiven, inputsHeld } from "./inputs.ts";
import type { EvaluationRead, FiguresJudged } from "./settings.ts";
import { text } from "./shapes.ts";
import { type AnalysisState, asProject } from "./state.ts";
import { type AcrossInputs, acrossInputs, factsBeside, tableTold, type Wait, wholeOf } from "./states.ts";

/** A money input as bound, by which its facts are judged. */
type MoneyBound = Pick<Bound, "fingerprint" | "money">;

export type Judged = {
  /** What is chosen by itself and can't be: no state of a figure here, or two of one that would be counted twice. */
  readonly unknown: readonly string[];
  readonly waits: readonly Wait[];
  readonly out: AcrossInputs["out"];
  readonly kept: FiguresJudged;
};

/** The document that says how settled a money fact or a table is, where one does. */
function saidIn({ standing }: Pick<MoneyFact, "standing"> | Pick<Table, "standing">): readonly string[] {
  return "passage" in standing && standing.passage !== null ? [standing.passage.document] : [];
}

/** Judges the inputs' figures by what was chosen, given each money input as bound by it (absent where the call may not
 *  see it). */
export function judgeFigures(
  state: AnalysisState,
  ctx: CallContext,
  inputs: readonly InputGiven[],
  chosen: FiguresChosen,
  bound: ReadonlyMap<string, MoneyBound>,
): Judged {
  const across = acrossInputs(state, ctx, inputs, chosen);
  const money = [...bound.values()].flatMap((one) => (one.money === undefined ? [] : [one.money]));
  const waits = [...money.flatMap((one) => one.waits), ...across.waits];
  const known = new Set<string>([...across.choices, ...money.flatMap(({ states }) => states)]);
  const waiting = new Set(waits.flatMap(({ figures }) => figures.flatMap(({ fact }) => fact ?? [])));
  const twice = money.flatMap((one) => one.twice);
  const unknown = chosen.named.filter((one) => !known.has(one) && !waiting.has(one as MoneyFactId));
  const beside: Record<string, readonly MoneyFactId[]> = {};
  const told: Record<string, string> = {};
  const documents = new Set<string>();
  for (const { name, ref } of inputs) {
    const waitsFor = waits.filter(({ figures }) => figures.some(({ input }) => input === name)).map(({ why }) => why);
    let what: unknown = null;
    if ("moneyFacts" in ref) {
      const one = bound.get(name);
      const counted = one?.money;
      if (counted !== undefined) {
        const standingOf = (fact: MoneyFact) => [fact.id, fact.standing.standing];
        if (counted.beside.length > 0) beside[name] = counted.beside;
        const { facts, leftOut } = counted;
        for (const fact of [...facts, ...leftOut.map(({ fact: left }) => left)])
          for (const document of saidIn(fact)) documents.add(document);
        what = {
          fingerprint: one?.fingerprint,
          counted: facts.map(standingOf),
          left: leftOut.map(({ fact, why }) => [...standingOf(fact), why]),
        };
      }
    } else if ("table" in ref) {
      const table = tableTold(state, ctx, ref.table);
      if (table !== null) {
        for (const document of saidIn(table)) documents.add(document);
        const { resolution } = table;
        const rows = "rows" in resolution && resolution.said !== null ? resolution.rows : null;
        what = { standing: table.standing.standing, period: wholeOf(table), rows };
      }
    }
    const digest = { what, waitsFor, out: across.out.get(name) ?? null };
    told[name] = sha256(canonicalJson(digest as unknown as JsonValue));
  }
  const kept = { out: [...across.out.keys()], states: across.states, beside, told, saidIn: [...documents] };
  return { unknown: [...new Set([...unknown, ...twice])], waits, out: across.out, kept };
}

/** What is kept of how a held calculation's figures were judged, or `null` for one made before they were. */
export const judgedHeld = (state: AnalysisState, row: Row): FiguresJudged | null =>
  chosenHeld(row) === null ? null : (heldOrNone<EvaluationRead>(state, heldAs.read(text(row.id)))?.judged ?? null);

/** The figures of these inputs as the call reads them now; of a calculation made already, by `all` of the facts' words
 *  (`moneyCounted`). */
function judgedNow(
  state: AnalysisState,
  ctx: CallContext,
  inputs: readonly InputGiven[],
  chosen: FiguresChosen,
  words?: "all",
): Judged {
  const money = new Map<string, MoneyBound>();
  for (const input of inputs) {
    if (!("moneyFacts" in input.ref)) continue;
    const one = bindInput(state, ctx, input, chosen, words);
    if (typeof one !== "string") money.set(input.name, one);
  }
  return judgeFigures(state, ctx, inputs, chosen, money);
}

/** What is told of each input's figures as the call reads them now, by its name. */
export const toldNow = (
  state: AnalysisState,
  ctx: CallContext,
  inputs: readonly InputGiven[],
  chosen: FiguresChosen,
): FiguresJudged["told"] => judgedNow(state, ctx, inputs, chosen).kept.told;

/** That a call reads a held calculation's figures otherwise: the first input whose it does; and the documents by which it
 *  does, that is those that its own judgment names and that the calculation's didn't; every payment that members spoke of
 *  together with its own, by each of which it sees what they said, by its own id, since money alone tells all that one is
 *  seen by; and each from which it sees declared a table that reads otherwise, or a state of the same, with the project
 *  that this was made in. None where an act on its own payments alone did it; nor is an event or a line named, since to
 *  see one more only tells payments apart, and a calculation isn't made while two of its may be one. Nothing is named that
 *  the call doesn't see, or no reading would be concerned by the mark. */
export type ReadOtherwise = { readonly input: string; readonly papers: () => readonly string[] };

/** Whether the call would now read a figure of a held calculation as judged otherwise, `null` where none: another
 *  counts, or is left out, or stands otherwise, or a choice is waited for; or a table that counts among states of the
 *  same is superseded by one that isn't among them, which its member had nothing to choose of. Whatever a call doesn't
 *  see, as a state said since in a document kept from it, is no news to it. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function judgedOtherwise(state: AnalysisState, ctx: CallContext, row: Row): ReadOtherwise | null {
  const chosen = chosenHeld(row);
  const held = judgedHeld(state, row);
  if (chosen === null || held === null) return null;
  const inputs = inputsHeld(state, text(row.id));
  const now = judgedNow(state, ctx, inputs, chosen, "all");
  const among = new Set(inputs.flatMap(({ ref }) => ("table" in ref ? [ref.table] : [])));
  /** The table that took the place of an input's, where none of the others is it. */
  const passedBy = ({ name, ref }: InputGiven): TableKey | null => {
    if (!("table" in ref) || !held.states.includes(name) || held.out.includes(name)) return null;
    const by = tableTold(state, ctx, ref.table)?.supersededBy ?? null;
    return by === null || among.has(by) ? null : by;
  };
  const isOtherwise = (one: InputGiven) => now.kept.told[one.name] !== held.told[one.name] || passedBy(one) !== null;
  const input = inputs.find(isOtherwise)?.name;
  if (input === undefined) return null;
  const under = (facts: readonly MoneyFactId[]) => facts.flatMap((fact) => documentUnder(state.money, ctx, fact) ?? []);
  /** Whether a fact rests on a table's row in the end. */
  const isOfRow = (id: MoneyFactId): boolean => {
    const fact = factOf(state.money, ctx, id, "all");
    if (!fact.ok) return false;
    const { source } = fact.value;
    return "tableRow" in source || ("fact" in source && isOfRow(source.fact));
  };
  const papers = (): readonly string[] => {
    const given = inputs.flatMap(({ ref }) => ("moneyFacts" in ref ? ref.moneyFacts : []));
    // Whoever can't see one of these sees no such calculation.
    const before = new Set<string>([...held.saidIn, ...given, ...Object.values(held.beside).flat()]);
    const waiting = now.waits.flatMap(({ figures }) => figures.flatMap(({ fact }) => fact ?? []));
    const inPlay = [...given, ...Object.values(now.kept.beside).flat(), ...waiting];
    // A state of the very amount that counts is told nowhere, though it may be why that counts.
    const states = statesOf(state.money, ctx, inPlay, "all").held.flatMap((one) => one?.states ?? []);
    // A table declared again from a later paper, or read by another now, may stand otherwise beside its states by that.
    const beside = inputs.some((one) => "table" in one.ref && isOtherwise(one))
      ? new Set([...held.states, ...now.kept.states])
      : new Set<string>();
    const tables = inputs.flatMap((one) =>
      "table" in one.ref && (isOtherwise(one) || beside.has(one.name))
        ? [one.ref.table, passedBy(one) ?? []].flat()
        : [],
    );
    const facts = [...factsBeside(state, ctx, inPlay)];
    const news: readonly string[] = [
      ...now.kept.saidIn,
      ...[...waiting, ...states.map(({ fact }) => fact)].flatMap((id) => {
        const fact = factOf(state.money, ctx, id, "all");
        return fact.ok ? saidIn(fact.value) : [];
      }),
      ...facts,
      // A table's row may be read by another paper now than it was then, and is seen by the first still.
      ...under(facts.filter(isOfRow)),
      ...tables
        .flatMap((table) => countedThrough(state.datasets, table).flat())
        .filter(({ project, ids }) => state.open(ctx, project) && ids.every((id) => state.sees(ctx, id)))
        .flatMap(({ project, ids }) => [...ids, ...(project === null ? [] : [asProject(project)])]),
    ];
    return [...new Set(news)].filter((one) => !before.has(one) && state.shows(ctx, one)).sort();
  };
  return { input, papers };
}

// What of analysis rests on documents that are about to be limited to some projects. Every record here is seen only with
// all it rests on, and, made in a hidden project, only by whoever sees that project; so a record of those documents
// alone goes with them, and one of theirs and of something besides is lost to whoever sees the rest.
import type { HiddenReader } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import {
  goneOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CountedOutside, datasetsOutside, type TableKey } from "@civicsmith/substrate-datasets";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Analysis, InputRef, Threshold } from "../contract.ts";
import { CALCULATION_ID } from "./declare.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { inputsHeld } from "./inputs.ts";
import { goneBehind } from "./noted.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import { AnalysisState } from "./state.ts";
import { type Rests, restStands } from "./stated.ts";
import { CALC_EVIDENCE, CALCULATION, WORKBOOK, WORKBOOK_BINDING } from "./tables.ts";

/** How one thing stands, `null` where that can't be told. */
type Told = StandsOutside | null;

/** How what rests on all of these stands: told wherever one that is gone already settles it. What nobody outside sees
 *  already, for one of them, loses nothing by another that goes. */
function together(on: readonly Told[]): Told {
  if (on.includes("hidden")) return "hidden";
  const told = on.filter((one) => one !== null);
  const stands = outsideTogether(told);
  return stands === "goes" || told.length === on.length ? stands : null;
}

/** How what is shown whole by any one of these stands. */
const byAny = (on: readonly Told[]): Told =>
  (["apart", "loses", null, "goes"] as const).find((one) => on.includes(one)) ?? (on.includes(null) ? null : "hidden");

/** What each record here rests on stands as, each worked out once. */
class Outside {
  readonly #state: AnalysisState;
  readonly #hidden: HiddenReader;
  readonly #within: LimitAsked["within"];
  readonly #gone: (went: readonly string[]) => StandsOutside;
  readonly #how: (id: Id<string>) => Told;
  readonly #counted: ReturnType<CountedOutside>;
  readonly #known = new Map<string, Told>();

  constructor(state: AnalysisState, hidden: HiddenReader, stands: OutsideReader, asked: LimitAsked) {
    this.#state = state;
    this.#hidden = hidden;
    this.#within = asked.within;
    this.#gone = goneOutside(state.record, asked);
    const how = stands(asked);
    // A calculation is analysis's own, and is asked of nobody else.
    this.#how = (id) => this.#once(id, () => (parseId(CALCULATION_ID, id).ok ? this.calculation(id) : how(id)));
    // A set may hold calculations, which are asked of this again, so that none is worked out twice.
    this.#counted = datasetsOutside(state.datasets, hidden, () => this.id)(asked);
  }

  #once(key: string, work: () => Told): Told {
    const known = this.#known.get(key);
    if (known !== undefined) return known;
    const stands = work();
    this.#known.set(key, stands);
    return stands;
  }

  readonly id = (id: string): Told => this.#how(id as Id<string>);

  /** What being made in a project adds: a project not among those named keeps what it made, and a hidden one that is
   *  among them shows it to nobody outside. One whose hiding can't be told is taken as hidden, as the fence takes
   *  it. */
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  #madeIn(focus: unknown): readonly Told[] {
    if (focus === null) return [];
    const project = text(focus) as Id<string>;
    if (!this.#within.includes(project)) return ["apart"];
    return (this.#hidden(project)?.hidden ?? true) ? ["hidden"] : [];
  }

  /** How what was read of an id at an instant stands: as `goneOutside` says once it stands no more. By a document that had
   *  gone before (`gone`), nothing goes as another is expunged. */
  readonly #read =
    (at: unknown, gone: readonly string[] = []) =>
    (id: string): Told => {
      if (gone.includes(id) && this.#within.length === 0) return "apart";
      return restStands(this.#state, id, text(at) as Instant) ? this.id(id) : this.#gone([id]);
    };

  /** What values told rest on, each seen by any one of its statements; kept without it, they are seen by nobody. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  #stated(rests: Rests | undefined, how: (id: string) => Told): readonly Told[] {
    return rests?.map((statements) => byAny(statements.map((ids) => together(ids.map(how))))) ?? [this.#gone([])];
  }

  #ref(ref: InputRef, how: (id: string) => Told): readonly Told[] {
    if ("moneyFacts" in ref) return ref.moneyFacts.map(this.id);
    if ("figure" in ref) return [how(ref.cites.document)];
    if ("calculation" in ref) return [this.id(ref.calculation)];
    return this.#counted(ref);
  }

  /** What a calculation is seen by: its inputs, with the other states of their money facts and what says how settled
   *  their figures are, its threshold's passage, or norm and that one's text, what states
   *  whether its target binds the body, and, for a workbook, its capture and the source of every binding, withdrawn
   *  ones included. */
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
  computed(row: Row): readonly Told[] {
    const id = text(row.id);
    const read = heldOrNone<EvaluationRead>(this.#state, heldAs.read(id));
    const how = this.#read(row.made_at);
    const on = inputsHeld(this.#state, id).flatMap((input) => this.#ref(input.ref, how));
    on.push(
      ...Object.values(read?.judged?.beside ?? {})
        .flat()
        .map(this.id),
      ...(read?.judged?.saidIn ?? []).map(how),
    );
    if (row.threshold !== null) {
      const threshold = json<Threshold>(row.threshold);
      on.push("value" in threshold ? how((threshold.cites as CitedPassage).document) : this.id(threshold.norm));
      // A norm released is seen by whoever may not read its text, and a calculation resting on its target is not.
      on.push(...(read?.normText ?? []).map(this.id));
    }
    if (row.target !== null)
      on.push(...this.#stated(read?.binding, this.#read(row.made_at, goneBehind(this.#state, id))));
    if (row.workbook !== null) {
      for (const held of this.#state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${id}`))
        on.push(how(text(held.document)));
      for (const bound of this.#state.rows(
        sql`SELECT source, made_at FROM ${WORKBOOK_BINDING} WHERE calculation = ${id}`,
      )) {
        const source = json<{ readonly table?: TableKey; readonly cites?: CitedPassage }>(bound.source);
        if (source.table !== undefined) on.push(...this.#counted({ table: source.table }));
        else if (source.cites !== undefined) on.push(this.#read(bound.made_at)(source.cites.document));
      }
    }
    return [...on, ...this.#madeIn(row.focus)];
  }

  calculation(id: string): Told {
    const [row] = this.#state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
    if (row === undefined) return "apart";
    return row.gone === null ? together(this.computed(row)) : this.#gone([]);
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const calculationsOutside =
  (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader): OutsideReader =>
  (asked) => {
    const outside = new Outside(AnalysisState.of(analysis), hidden, stands, asked);
    return (id) => outside.id(id);
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const analysesResting =
  (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader): RestingReader =>
  (documents, within, projects) => {
    const state = AnalysisState.of(analysis);
    const asked = { documents, within, projects };
    const outside = new Outside(state, hidden, stands, asked);
    const kept: KeptOnDocuments[] = [];
    let isUntold = false;
    for (const row of state.rows(sql`SELECT * FROM ${CALCULATION} WHERE gone IS NULL ORDER BY seq`)) {
      const on = outside.computed(row);
      if (on.includes("hidden")) continue;
      // The obligation is left without what measured it.
      // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
      const measured = on.includes("goes")
        ? state.rows(sql`SELECT DISTINCT obligation FROM ${CALC_EVIDENCE} WHERE calculation = ${text(row.id)}`)
        : [];
      const left = measured.map((one) => outside.id(text(one.obligation)));
      const stands = [...on, ...left.filter((one) => one !== "goes" && one !== "hidden")];
      if (stands.includes(null)) isUntold = true;
      kept.push({ id: text(row.id) as Id<string>, on: stands.filter((one) => one !== null) });
    }
    return isUntold ? null : restingOutside(state.record, asked, kept);
  };

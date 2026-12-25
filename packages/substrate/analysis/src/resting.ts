// What of analysis rests on documents that are about to be limited to some projects. Every record here is seen only with
// all it rests on, and, made in a hidden project, only by whoever sees that project; so a record of those documents
// alone goes with them, and one of theirs and of something besides is lost to whoever sees the rest.
import type { HiddenReader } from "@civicsmith/kernel-authority";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import {
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Analysis, Column, Input, InputRef, Threshold } from "../contract.ts";
import { declarationsOf, type UsesRead } from "./datasets.ts";
import { CALCULATION_ID } from "./declare.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import { AnalysisState } from "./state.ts";
import type { Rests } from "./stated.ts";
import {
  CALC_EVIDENCE,
  CALCULATION,
  DATA_TABLE,
  DRAW,
  FROZEN_SET,
  INGEST,
  VISIT,
  WORKBOOK,
  WORKBOOK_BINDING,
} from "./tables.ts";

/** How one thing stands, `null` where that can't be told. */
type Told = StandsOutside | null;

/** How what rests on all of these stands: told wherever one that is gone already settles it. */
function together(on: readonly Told[]): Told {
  const told = on.filter((one) => one !== null);
  const stands = outsideTogether(told);
  return stands === "goes" || stands === "hidden" || told.length === on.length ? stands : null;
}

/** How what is shown whole by any one of these stands. */
const byAny = (on: readonly Told[]): Told =>
  (["apart", "loses", null, "goes"] as const).find((one) => on.includes(one)) ?? (on.includes(null) ? null : "hidden");

/** What each record here rests on stands as, each worked out once. */
class Outside {
  readonly #state: AnalysisState;
  readonly #hidden: HiddenReader;
  readonly #within: LimitAsked["within"];
  readonly #how: (id: Id<string>) => Told;
  readonly #known = new Map<string, Told>();

  constructor(state: AnalysisState, hidden: HiddenReader, stands: OutsideReader, asked: LimitAsked) {
    this.#state = state;
    this.#hidden = hidden;
    this.#within = asked.within;
    const how = stands(asked);
    // A calculation is analysis's own, and is asked of nobody else.
    this.#how = (id) => this.#once(id, () => (parseId(CALCULATION_ID, id).ok ? this.calculation(id) : how(id)));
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
   *  among them shows it to nobody outside. One whose hiding can't be told is taken as hidden, as the fence takes it. */
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  #madeIn(focus: unknown): readonly Told[] {
    if (focus === null) return [];
    const project = text(focus) as Id<string>;
    if (!this.#within.includes(project)) return ["apart"];
    return (this.#hidden(project)?.hidden ?? true) ? ["hidden"] : [];
  }

  /** What values told rest on, each seen by any one of its statements; kept without it, they are seen by nobody. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  #stated(rests: Rests | undefined): readonly Told[] {
    return (
      rests?.map((statements) => byAny(statements.map((ids) => together(ids.map(this.id))))) ?? (["hidden"] as const)
    );
  }

  /** What a declaration of a table is seen by: its document, or, frozen from uses, every event it rests on and what
   *  states what its rows tell of them. */
  #seenBy(row: Row): readonly Told[] {
    const uses = row.uses === null ? null : json<UsesRead>(row.uses);
    const on =
      uses === null ? [this.id(text(row.document))] : [...uses.events.map(this.id), ...this.#stated(uses.rests)];
    return [...on, ...this.#madeIn(row.focus)];
  }

  /** One declaration of a table, with what a column of it is resolved through: it is seen still without that crosswalk's
   *  table, and loses what tells whom its values name. */
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  declaration(row: Row): readonly Told[] {
    const own = this.#seenBy(row);
    const stands = together(own);
    if (stands === "goes" || stands === "hidden") return own;
    const walks = json<readonly Column[]>(row.columns).flatMap(({ resolves }) =>
      resolves !== null && "crosswalk" in resolves ? [this.#shown(resolves.crosswalk)] : [],
    );
    return [
      ...own,
      ...walks.flatMap((one): readonly Told[] => (one === "goes" ? ["loses"] : one === null ? [null] : [])),
    ];
  }

  /** How a table is seen, whatever its columns are resolved through. */
  #shown(key: string): Told {
    return this.#once(`shown ${key}`, () =>
      byAny(declarationsOf(this.#state, key).map((row) => together(this.#seenBy(row)))),
    );
  }

  #table(key: string): Told {
    return this.#once(`table ${key}`, () =>
      byAny(declarationsOf(this.#state, key).map((row) => together(this.declaration(row)))),
    );
  }

  freezing(row: Row): readonly Told[] {
    return [...json<readonly string[]>(row.ids).map(this.id), ...this.#madeIn(row.focus)];
  }

  #set(key: string): Told {
    return this.#once(`set ${key}`, () =>
      byAny(
        this.#state
          .rows(sql`SELECT ids, focus FROM ${FROZEN_SET} WHERE key = ${key}`)
          .map((row) => together(this.freezing(row))),
      ),
    );
  }

  /** What a draw is made from, and its project. */
  #drawn(row: Row): readonly Told[] {
    const key = text(row.frame);
    const isSet = this.#state.rows(sql`SELECT 1 AS held FROM ${FROZEN_SET} WHERE key = ${key} LIMIT 1`).length > 0;
    return [isSet ? this.#set(key) : this.#table(key), ...this.#madeIn(row.focus)];
  }

  #visits(draw: string): readonly Told[] {
    return this.#state
      .rows(sql`SELECT testimony, exhibits FROM ${VISIT} WHERE draw = ${draw}`)
      .flatMap((row) => [text(row.testimony), ...json<readonly string[]>(row.exhibits)])
      .map(this.id);
  }

  /** A draw, with the visits made to it; where one of those is seen by nobody outside already, so is every estimate over
   *  them, and what is left is the draw. */
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  draw(row: Row): readonly Told[] {
    const visits = this.#visits(text(row.key));
    return [...this.#drawn(row), ...(visits.includes("hidden") ? [] : visits)];
  }

  #ref(ref: InputRef): readonly Told[] {
    if ("table" in ref) return [this.#table(ref.table)];
    if ("set" in ref) return [this.#set(ref.set)];
    if ("moneyFacts" in ref) return ref.moneyFacts.map(this.id);
    if ("figure" in ref) return [this.id(ref.cites.document)];
    if ("calculation" in ref) return [this.id(ref.calculation)];
    const [row] = this.#state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${ref.draw}`);
    if (row === undefined) return ["hidden"];
    return row.question === null ? this.#drawn(row) : [...this.#drawn(row), ...this.#visits(text(row.key))];
  }

  /** What a calculation is seen by: its inputs, its threshold's passage, or norm and that one's text, what states whether
   *  its target binds the body, and, for a workbook, its capture and the source of every binding, withdrawn ones included. */
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
  computed(row: Row): readonly Told[] {
    const on = json<readonly Input[]>(row.inputs).flatMap((input) => this.#ref(input.ref));
    if (row.threshold !== null) {
      const threshold = json<Threshold>(row.threshold);
      on.push(this.id("value" in threshold ? (threshold.cites as CitedPassage).document : threshold.norm));
      // A norm released is seen by whoever may not read its text, and a calculation resting on its target is not.
      if (row.read !== null) on.push(...(json<EvaluationRead>(row.read).normText ?? []).map(this.id));
    }
    if (row.target !== null)
      on.push(...this.#stated(row.read === null ? undefined : json<EvaluationRead>(row.read).binding));
    if (row.workbook !== null) {
      const id = text(row.id);
      for (const held of this.#state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${id}`))
        on.push(this.id(text(held.document)));
      for (const bound of this.#state.rows(sql`SELECT source FROM ${WORKBOOK_BINDING} WHERE calculation = ${id}`)) {
        const source = json<{ readonly table?: string; readonly cites?: CitedPassage }>(bound.source);
        if (source.table !== undefined) on.push(this.#table(source.table));
        else if (source.cites !== undefined) on.push(this.id(source.cites.document));
      }
    }
    return [...on, ...this.#madeIn(row.focus)];
  }

  calculation(id: string): Told {
    const [row] = this.#state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
    return row === undefined ? "apart" : together(this.computed(row));
  }

  /** What an ingest is seen by: the two declarations of its table, the one its binding was adopted over and the one the
   *  facts are written from. */
  ingest(row: Row): readonly Told[] {
    return this.#state
      .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq IN (${Number(row.adopted)}, ${Number(row.declaration)})`)
      .flatMap((one) => this.declaration(one));
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const calculationsOutside =
  (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader): OutsideReader =>
  (asked) => {
    const outside = new Outside(AnalysisState.of(analysis), hidden, stands, asked);
    return (id) => outside.id(id);
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const analysesResting =
  (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader): RestingReader =>
  (documents, within, projects) => {
    const state = AnalysisState.of(analysis);
    const asked = { documents, within, projects };
    const outside = new Outside(state, hidden, stands, asked);
    const kept: KeptOnDocuments[] = [];
    let isUntold = false;
    const keep = (id: unknown, on: readonly Told[]): void => {
      if (on.includes("hidden")) return;
      if (on.includes(null)) isUntold = true;
      kept.push({ id: text(id) as Id<string>, on: on.filter((one) => one !== null) });
    };
    for (const row of state.rows(sql`SELECT key, document, columns, uses, focus FROM ${DATA_TABLE} ORDER BY seq`))
      keep(row.key, outside.declaration(row));
    for (const row of state.rows(sql`SELECT key, ids, focus FROM ${FROZEN_SET} ORDER BY seq`))
      keep(row.key, outside.freezing(row));
    for (const row of state.rows(sql`SELECT * FROM ${DRAW} ORDER BY write_order`)) keep(row.key, outside.draw(row));
    for (const row of state.rows(sql`SELECT * FROM ${CALCULATION} ORDER BY seq`)) {
      const on = outside.computed(row);
      // The obligation is left without what measured it.
      // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
      const measured = on.includes("goes")
        ? state.rows(sql`SELECT DISTINCT obligation FROM ${CALC_EVIDENCE} WHERE calculation = ${text(row.id)}`)
        : [];
      const left = measured.map((one) => outside.id(text(one.obligation)));
      keep(row.id, [...on, ...left.filter((one) => one !== "goes" && one !== "hidden")]);
    }
    for (const row of state.rows(sql`SELECT key, adopted, declaration FROM ${INGEST} ORDER BY seq`))
      keep(row.key, outside.ingest(row));
    return isUntold ? null : restingOutside(state.record, asked, kept);
  };

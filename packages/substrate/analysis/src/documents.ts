// The documents that what a calculation was computed over was taken from: a table's own, a money fact's source, a
// passage's; and, through a set, a draw or another calculation, those of what it holds. Which documents stand behind a
// table, a set or a draw is asked of `substrate/datasets`, and behind a fact of `substrate/money`, under the call's sight.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type DrawKey,
  drawWhole,
  type SetKey,
  setWhole,
  type TableKey,
  tableWhole,
} from "@civicsmith/substrate-datasets";
import type { DocumentId } from "@civicsmith/substrate-entities";
import { factOf, MONEY_FACT_ID } from "@civicsmith/substrate-money";
import type { GradeFacts, InputDocuments, InputRef, Threshold } from "../contract.ts";
import { CALCULATION_ID } from "./declare.ts";
import { heldAs, heldOf, heldOrNone } from "./held.ts";
import { countedSeen, refsHeld, THRESHOLD_NAME } from "./inputs.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION, WORKBOOK } from "./tables.ts";

/** Documents, or `null` where one of them can't be told. */
type Told = readonly string[] | null;

const together = (all: readonly Told[]): Told =>
  all.includes(null) ? null : [...new Set(all.flatMap((one) => one ?? []))];

/** What one read answers of the documents behind things, each worked out once however many things rest on it. */
class Behind {
  readonly #state: AnalysisState;
  readonly #ctx: CallContext;
  readonly #known = new Map<string, Told>();

  constructor(state: AnalysisState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  #once(key: string, work: () => Told): Told {
    const known = this.#known.get(key);
    if (known !== undefined) return known;
    const told = work();
    this.#known.set(key, told);
    return told;
  }

  /** The document a table was read from, and those of the crosswalks by which it is told whom its values name. A frozen
   *  table of uses was read from none, and nothing tells the documents of the acts in it. */
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  #table(key: TableKey): Told {
    return this.#once(key, () => {
      const documents = new Set<string>();
      // A crosswalk's own columns may be resolved through another, which is added as it is met.
      const tables = new Set([key]);
      for (const one of tables) {
        const document = countedSeen(this.#state, this.#ctx, { table: one })?.document ?? null;
        const whole = tableWhole(this.#state.datasets, this.#ctx, one);
        if (document === null || !whole.ok) return null;
        documents.add(document);
        for (const { resolves } of whole.value.table.columns)
          if (resolves !== null && "crosswalk" in resolves) tables.add(resolves.crosswalk);
      }
      return [...documents];
    });
  }

  /** What a set holds: a captured document is one, a calculation or a money fact rests on its own, and of anything else
   *  nothing here tells. */
  #set(key: SetKey): Told {
    return this.#once(key, () => {
      const whole = setWhole(this.#state.datasets, this.#ctx, key);
      return whole.ok ? together(whole.value.ids.map((id) => this.#named(id))) : null;
    });
  }

  #named(id: Id<string>): Told {
    if (parseId(CALCULATION_ID, id).ok) return this.#calculation(id);
    if (parseId(MONEY_FACT_ID, id).ok) return this.#fact(id);
    const bundle = readBundle(this.#state.record, this.#ctx, id);
    return bundle.ok && bundle.value.capture !== null ? [id] : null;
  }

  /** What a draw was drawn from. Once something drawn was visited it rests on the testimony and the exhibits of each
   *  visit too, which no read of a draw as a whole tells. */
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  #draw(key: DrawKey): Told {
    const whole = drawWhole(this.#state.datasets, this.#ctx, key);
    if (!whole.ok || whole.value.standings?.some(({ standing }) => standing !== "not_visited")) return null;
    const from = whole.value.draw.set;
    return countedSeen(this.#state, this.#ctx, { table: from }) === null ? this.#set(from) : this.#table(from);
  }

  #fact(id: string): Told {
    return this.#once(id, () => {
      const fact = factOf(this.#state.money, this.#ctx, id);
      if (!fact.ok) return null;
      const { source } = fact.value;
      if ("passage" in source) return [source.passage.document];
      return "tableRow" in source ? this.#table(source.tableRow.table) : this.#fact(source.fact);
    });
  }

  #ref(ref: InputRef): Told {
    if ("moneyFacts" in ref) return together(ref.moneyFacts.map((id) => this.#fact(id)));
    if ("figure" in ref) return [ref.cites.document];
    if ("calculation" in ref) return this.#calculation(ref.calculation);
    if ("table" in ref) return this.#table(ref.table);
    return "set" in ref ? this.#set(ref.set) : this.#draw(ref.draw);
  }

  /** A threshold's passage's document; or those its norm's text is in, as they were kept when it was measured against,
   *  since its target is cited in that text. */
  #threshold(row: Row): Told {
    const threshold = json<Threshold>(row.threshold);
    if ("value" in threshold) return [threshold.cites.document];
    const kept = heldOrNone<EvaluationRead>(this.#state, heldAs.read(text(row.id)))?.normText ?? null;
    return kept?.every((document) => this.#state.sees(this.#ctx, document)) ? kept : null;
  }

  #calculation(id: string): Told {
    return this.#once(id, () => {
      const [row] = this.#state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
      return row === undefined ? null : together(this.inputs(row).map((one) => one.documents));
    });
  }

  /** Each input its grade facts name, and the threshold. What a workbook holds bound to no source stands in its own
   *  file. */
  inputs(row: Row): readonly InputDocuments[] {
    const id = text(row.id);
    const refs = refsHeld(this.#state, row);
    const file = this.#state
      .rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${id}`)
      .map((one) => text(one.document));
    const told = heldOf<GradeFacts>(this.#state, heldAs.grade(id)).inputs.map(({ name }) => {
      const ref = refs.get(name);
      return { name, documents: ref === undefined ? file : this.#ref(ref) };
    });
    const all = row.threshold === null ? told : [...told, { name: THRESHOLD_NAME, documents: this.#threshold(row) }];
    return all as readonly { readonly name: string; readonly documents: readonly DocumentId[] | null }[];
  }
}

/** The documents each input of a calculation rests on, for a call that sees the calculation whole and so everything it
 *  names, down through the calculations among them. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const documentsBehind = (state: AnalysisState, ctx: CallContext, row: Row): readonly InputDocuments[] =>
  new Behind(state, ctx).inputs(row);

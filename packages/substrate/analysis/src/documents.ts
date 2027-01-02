// The documents that what a calculation was computed over was taken from: a table's own, a money fact's source, a
// passage's; and, through a set, a draw, a frozen table of acts or another calculation, those of what it holds. Which
// documents stand behind each thing is asked of the package that keeps it, under the call's sight.
import type { HiddenReader } from "@civicsmith/kernel-authority";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type CountedRef,
  type DrawKey,
  datasetsOutside,
  drawWhole,
  type SetKey,
  setWhole,
  type TableKey,
  tableWhole,
} from "@civicsmith/substrate-datasets";
import type { DocumentId } from "@civicsmith/substrate-entities";
import { factOf, MONEY_FACT_ID } from "@civicsmith/substrate-money";
import { NORM_ID, type NormId, normDocuments } from "@civicsmith/substrate-norms";
import { OBLIGATION_ID, obligationRests } from "@civicsmith/substrate-obligations";
import { EVENT_ID, eventDocuments, eventOf } from "@civicsmith/substrate-time";
import type { GradeFacts, InputDocuments, InputRef, Threshold } from "../contract.ts";
import { CALCULATION_ID } from "./declare.ts";
import { heldAs, heldOf, heldOrNone } from "./held.ts";
import { countedSeen, factsUnder, refsHeld, THRESHOLD_NAME } from "./inputs.ts";
import { notedBy } from "./noted.ts";
import { Once } from "./once.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION, WORKBOOK } from "./tables.ts";

/** Why more may stand behind a thing than the documents told: only somebody's word, or what can't be told. */
type Why = Extract<InputDocuments, { readonly whole: false }>["why"];
/** Documents, and why they may not be all that a thing rests on, `null` where they are. */
type Told = { readonly documents: readonly DocumentId[]; readonly why: Why | null };

const UNTOLD: Told = Object.freeze({ documents: Object.freeze([]), why: "untold" });
/** What a thing rests on that is in no document. */
const WORD: Told = Object.freeze({ documents: Object.freeze([]), why: "word_alone" });
/** What is told of a thing that the call may not see at all, or that isn't held: known by being this very value. */
const UNSEEN: Told = Object.freeze({ ...UNTOLD });
const only = (document: string): Told => ({ documents: [document as DocumentId], why: null });
/** The two reasons together are the second: what can't be told may be a document. */
// canon:8ghvb1 — Undetermined is a first-class answer
const together = (all: readonly Told[]): Told => ({
  documents: [...new Set(all.flatMap((one) => one.documents))],
  why: (["untold", "word_alone"] as const).find((why) => all.some((one) => one.why === why)) ?? null,
});
const input = (name: string, { documents, why }: Told): InputDocuments =>
  why === null ? { name, documents, whole: true } : { name, documents, whole: false, why };

/** The name a workbook's own file is told under, which no binding's id is. */
export const WORKBOOK_NAME = "workbook";

const NONE_HIDDEN: HiddenReader = () => ({ hidden: false, lastHidden: null });

const NOTHING: Told = Object.freeze({ documents: Object.freeze([]), why: null });

/** What rests on documents that its own package alone can name. */
const isRead = (id: string): boolean =>
  [MONEY_FACT_ID, EVENT_ID, OBLIGATION_ID, NORM_ID].some((one) => parseId(one, id).ok);

/** What one read answers of the documents behind things, each worked out once however many things rest on it. */
class Behind {
  readonly #state: AnalysisState;
  readonly #ctx: CallContext;
  readonly #known = new Once<Told>(NOTHING);
  /** Where what is read is to be kept, by name, whatever has its documents read later as they then stand, and whatever
   *  can't be told; else `null`. */
  readonly #names: Set<string> | null;

  constructor(state: AnalysisState, ctx: CallContext, names: Set<string> | null = null) {
    this.#state = state;
    this.#ctx = ctx;
    this.#names = names;
  }

  /** Keeps a name in the place of the documents behind it. */
  #name(...names: readonly string[]): Told {
    for (const one of names) this.#names?.add(one);
    return NOTHING;
  }

  /** What isn't told, by its name where that is kept. */
  #untold(id: string, told: Told): Told {
    return this.#names === null ? told : this.#name(id);
  }

  /** Every id by which a table, a set or a draw is seen: a table's documents, one for each declaration of it; the acts
   *  and powers in a frozen table of acts; a set's ids; a draw's own set or table, and the testimony and the exhibits of
   *  each visit. `datasetsOutside` answers how each of them stands and asks that of the reader it is given: one gone
   *  settles nothing about the others, so while each is said to go, it asks of every one. It applies no sight. */
  #seenBy(ref: CountedRef): readonly Id<string>[] {
    const asked = new Set<Id<string>>();
    const going = () => (id: Id<string>) => {
      asked.add(id);
      return "goes" as const;
    };
    datasetsOutside(this.#state.datasets, NONE_HIDDEN, going)({ documents: [], within: [], projects: [] })(ref);
    return [...asked];
  }

  /** What a table is seen by. A frozen table of acts is seen by any one statement of each thing it tells, so it is asked
   *  of every one, and one that the call may not see is left out without a word: to the scheduler's context, which sees
   *  all, none is. Whether the call sees a calculation or a money fact among them is asked apart, since `#calculation` reads
   *  one as for a call that sees it whole, and `#fact` tells of one that isn't seen that its documents can't be told. */
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  #stating(table: TableKey): Told {
    const all = this.#seenBy({ table });
    if (this.#ctx.class === "scheduler") return together(all.map((id) => this.#named(id)));
    const isAsked = (id: string) => [CALCULATION_ID, MONEY_FACT_ID].some((one) => parseId(one, id).ok);
    const seen = all.filter((id) => !isAsked(id) || this.#state.sees(this.#ctx, id));
    return together(seen.map((id) => this.#named(id)).filter((one) => one !== UNSEEN));
  }

  /** The documents a table was read from, and those of the crosswalks by which it is told whom its values name. A frozen
   *  table of acts was read from none, and rests on the acts and the powers in it. That a table was declared from another
   *  document too is told to the scheduler's context alone, since the call may not see that one. */
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  // canon:m3nb22 — A count is a disclosure
  #table(key: TableKey): Told {
    if (this.#names !== null) return this.#name(key);
    return this.#known.of(key, () => {
      const documents: Told[] = [];
      // A crosswalk's own columns may be resolved through another, which is added as it is met.
      const tables = new Set([key]);
      for (const table of tables) {
        const seen = countedSeen(this.#state, this.#ctx, { table });
        const whole = tableWhole(this.#state.datasets, this.#ctx, table);
        if (seen === null || !whole.ok) {
          documents.push(UNTOLD);
          continue;
        }
        documents.push(
          seen.document === null || this.#ctx.class === "scheduler" ? this.#stating(table) : only(seen.document),
        );
        for (const { resolves } of whole.value.table.columns)
          if (resolves !== null && "crosswalk" in resolves) tables.add(resolves.crosswalk);
      }
      return together(documents);
    });
  }

  /** The table of a money fact, and each crosswalk by which it is told whom its values name, without which nobody is
   *  shown the fact. */
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  #tableOfFact(key: TableKey): Told {
    if (this.#names === null) return this.#table(key);
    const tables = new Set([key]);
    for (const table of tables) {
      const whole = tableWhole(this.#state.datasets, this.#ctx, table);
      for (const { resolves } of whole.ok ? whole.value.table.columns : [])
        if (resolves !== null && "crosswalk" in resolves) tables.add(resolves.crosswalk);
    }
    return this.#name(...tables);
  }

  /** What a set holds, each by itself. */
  #set(key: SetKey): Told {
    return this.#known.of(key, () => {
      const whole = setWhole(this.#state.datasets, this.#ctx, key);
      const ids = whole.ok ? whole.value.ids : [];
      if (this.#names !== null) return together([this.#name(key), ...ids.filter(isRead).map((id) => this.#named(id))]);
      return whole.ok ? together(ids.map((id) => this.#named(id))) : UNTOLD;
    });
  }

  /** What one id rests on: a captured document and a member's own account are each one, a calculation, a money fact, an
   *  event, an obligation and a norm rest on their own, and of anything else nothing here tells. */
  #named(id: Id<string>): Told {
    if (parseId(CALCULATION_ID, id).ok) return this.#calculation(id);
    if (parseId(MONEY_FACT_ID, id).ok) return this.#fact(id);
    if (parseId(EVENT_ID, id).ok) return this.#event(id);
    if (parseId(OBLIGATION_ID, id).ok) return this.#obligation(id);
    if (parseId(NORM_ID, id).ok) return this.#norm(id as NormId);
    const bundle = readBundle(this.#state.record, this.#ctx, id);
    if (!bundle.ok) return this.#untold(id, UNSEEN);
    return bundle.value.capture !== null || this.#state.account?.(id) === true ? only(id) : this.#untold(id, UNTOLD);
  }

  /** The documents an event's attestations cite. A source's row and a member's testimony are somebody's word that stands
   *  in no document, so where the call is shown one, whose word the event is can't be told from the documents. Of an
   *  attestation in a document it may not see, the call is told nothing. An event whose when is stale is refused whole,
   *  and so its documents are untold for as long. */
  // canon:m3nb22 — A count is a disclosure
  #event(id: string): Told {
    return this.#known.of(id, () => {
      const event = eventOf(this.#state.time, this.#ctx, id);
      const documents = eventDocuments(this.#state.time, this.#ctx, id);
      if (!event.ok) return this.#untold(id, event.code === "when_stale" ? UNTOLD : UNSEEN);
      if (!documents.ok) return this.#untold(id, UNTOLD);
      const { attestations } = event.value;
      if (attestations.length === 0) return { documents: documents.value, why: "untold" };
      const isStated = attestations.every(({ by }) => "datedFact" in by);
      return { documents: documents.value, why: isStated ? null : "word_alone" };
    });
  }

  /** What an obligation is seen by, in all its versions: whoever sees it sees all of those. */
  #obligation(id: string): Told {
    return this.#known.of(id, () => {
      const rests = obligationRests(this.#state.obligations, this.#ctx, id);
      if (!rests.ok) return this.#untold(id, UNSEEN);
      const told = together(rests.value.on.map((one) => this.#named(one)));
      return rests.value.all ? told : together([told, WORD]);
    });
  }

  /** The documents a norm's text is in, or the one whose passage cites a norm that is only cited, as the call is shown
   *  them: where it is shown none, they are untold. */
  // canon:m3nb22 — A count is a disclosure
  #norm(id: NormId): Told {
    return this.#known.of(id, () => {
      const documents = normDocuments(this.#state.norms, this.#ctx, id);
      if (!documents.ok) return this.#untold(id, UNSEEN);
      return documents.value.length === 0 ? this.#untold(id, UNTOLD) : { documents: documents.value, why: null };
    });
  }

  /** What a draw was drawn from; and, where it carries a question, so that how each thing drawn stands is computed over,
   *  the testimony and the exhibits of each visit. Whoever sees a draw sees all of those. */
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  #draw(key: DrawKey): Told {
    return this.#known.of(key, () => {
      const whole = drawWhole(this.#state.datasets, this.#ctx, key);
      if (!whole.ok) return this.#untold(key, UNTOLD);
      const { draw, standings } = whole.value;
      const isTable = countedSeen(this.#state, this.#ctx, { table: draw.set }) !== null;
      const from = isTable ? this.#table(draw.set) : this.#set(draw.set);
      if (this.#names !== null) return together([from, this.#name(key)]);
      if (standings === null) return from;
      const under = new Set(this.#seenBy(isTable ? { table: draw.set } : { set: draw.set }));
      const visits = this.#seenBy({ draw: key }).filter((id) => !under.has(id));
      return together([from, ...visits.map((id) => this.#named(id))]);
    });
  }

  #fact(id: string): Told {
    return this.#known.of(id, () => {
      const fact = factOf(this.#state.money, this.#ctx, id);
      if (!fact.ok) return this.#untold(id, UNTOLD);
      const { source } = fact.value;
      if ("passage" in source) return only(source.passage.document);
      return "tableRow" in source ? this.#tableOfFact(source.tableRow.table) : this.#fact(source.fact);
    });
  }

  #ref(ref: InputRef): Told {
    if ("moneyFacts" in ref) return together(ref.moneyFacts.map((id) => this.#fact(id)));
    if ("figure" in ref) return only(ref.cites.document);
    if ("calculation" in ref) return this.#calculation(ref.calculation);
    if ("table" in ref) return this.#table(ref.table);
    return "set" in ref ? this.#set(ref.set) : this.#draw(ref.draw);
  }

  /** A threshold's passage's document; or those its norm's text is in, as they were kept when it was measured against,
   *  since its target is cited in that text. */
  #threshold(row: Row): Told {
    const threshold = json<Threshold>(row.threshold);
    if ("value" in threshold) return only(threshold.cites.document);
    const kept = heldOrNone<EvaluationRead>(this.#state, heldAs.read(text(row.id)))?.normText ?? null;
    if (kept === null) return UNTOLD;
    const seen = kept.filter((document) => this.#state.sees(this.#ctx, document));
    return together([...seen.map(only), ...(seen.length === kept.length ? [] : [UNTOLD])]);
  }

  /** The documents behind all of these. */
  all(refs: readonly InputRef[], ids: readonly string[]): readonly string[] {
    return together([...refs.map((ref) => this.#ref(ref)), ...ids.map((id) => this.#named(id as Id<string>))])
      .documents;
  }

  /** What a calculation was computed over. Of one that went nothing is held, though a frozen table of acts may have been
   *  stated by it besides: it is told as an obligation that is answered no more is. */
  // canon:2fvj3r — Expunging
  #calculation(id: string): Told {
    if (this.#names !== null) return this.#name(id);
    return this.#known.of(id, () => {
      const [row] = this.#state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
      if (row === undefined || row.gone !== null) return UNSEEN;
      const inputs = this.inputs(row);
      return together(inputs.map((one) => ({ documents: one.documents, why: one.whole ? null : one.why })));
    });
  }

  /** Each input its grade facts name, a workbook's own file, and the threshold. Whatever of a workbook is bound to no
   *  source stands in that file, and a workbook of no formula and no binding names no input. */
  inputs(row: Row): readonly InputDocuments[] {
    const id = text(row.id);
    const refs = refsHeld(this.#state, row);
    const [book] = this.#state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${id}`);
    const file = book === undefined ? UNTOLD : only(text(book.document));
    const told = heldOf<GradeFacts>(this.#state, heldAs.grade(id)).inputs.map(({ name }) => {
      const ref = refs.get(name);
      if (ref !== undefined && "moneyFacts" in ref)
        return input(name, together(factsUnder(this.#state, id, { name, ref }).map((fact) => this.#fact(fact))));
      return input(name, ref === undefined ? file : this.#ref(ref));
    });
    if (book !== undefined) told.push(input(WORKBOOK_NAME, file));
    if (row.threshold !== null) told.push(input(THRESHOLD_NAME, this.#threshold(row)));
    return told;
  }
}

/** What stands behind things that name inputs, or ids of what the record holds, by name, as `BEHIND` keeps it. */
export function behindOf(
  state: AnalysisState,
  ctx: CallContext,
  { refs = [], ids = [] }: { readonly refs?: readonly InputRef[]; readonly ids?: readonly string[] },
): readonly string[] {
  const names = new Set<string>();
  const documents = new Behind(state, ctx, names).all(refs, ids);
  return [...new Set([...documents, ...names])].map((name) => notedBy(state, name));
}

/** The same of a calculation held: its inputs, with the other states of their money facts and what says how settled its
 *  figures are; its threshold's passage, or its norm's text; what its target binds by; and a workbook's own file and
 *  each binding. */
export function behindCalculation(state: AnalysisState, ctx: CallContext, row: Row): readonly string[] {
  const read = heldOrNone<EvaluationRead>(state, heldAs.read(text(row.id)));
  const threshold = row.threshold === null ? null : json<Threshold>(row.threshold);
  const texts = read?.normText ?? [];
  const by = threshold === null ? [] : "value" in threshold ? [threshold.cites.document] : [threshold.norm];
  const books = state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${text(row.id)}`);
  const judged = read?.judged;
  const ids = [
    ...[...(judged?.saidIn ?? []), ...Object.values(judged?.beside ?? {}).flat()],
    ...[...(texts.length === 0 ? by : texts), ...(read?.binding ?? []).flat(2)],
    ...books.map(({ document }) => text(document)),
  ];
  return behindOf(state, ctx, { refs: [...refsHeld(state, row).values()], ids });
}

/** The documents each input of a calculation rests on, for a call that sees the calculation whole and so everything it
 *  names, down through the calculations among them. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const documentsBehind = (state: AnalysisState, ctx: CallContext, row: Row): readonly InputDocuments[] =>
  new Behind(state, ctx).inputs(row);

// What here rests on documents about to be limited to some projects, by no edge of the record, and how a fact would then
// stand. A fact is seen with its one source, so it goes with the document that source is in, the captured one its table
// was read from included. Where a table's binding names no document, what turns on it can't be told, and is `null`.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  goneOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { eventsOutside } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Money, MoneyFactId } from "../contract.ts";
import { boundOf, concernsOf, factRow, factsNamed, isEvent, tablePassage } from "./facts.ts";
import { text, textOrNull } from "./shapes.ts";
import { standingDocuments } from "./standing.ts";
import { MoneyState, type Standing } from "./state.ts";
import {
  CONCERN,
  EVENT_TIE,
  FACT,
  FUND_TYPE,
  MONEY_SET,
  SAME_FACT,
  SET_ACT,
  STANDING_SAID,
  WITHDRAWAL,
} from "./tables.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

const listed = (ids: Iterable<string>): string => canonicalJson([...new Set(ids)] as JsonValue);

/** Whether two facts are rows read through one binding of one table, so that they stand alike whatever it names. */
const ofOneTable = (a: Row, b: Row): boolean =>
  a.sight_table !== null && a.sight_table === b.sight_table && a.sight_binding === b.sight_binding;

/** What a fact's source is: how it stands, `null` where no document of its table is told, and that document. */
type Source = { readonly stands: StandsOutside | null; readonly document: string | null };

/** How facts stand once the documents asked are limited. */
class Outside {
  readonly #isStanding: Standing;
  readonly #state: MoneyState;
  readonly #whole: () => CallContext;
  readonly #document: (bundle: Id<string>) => StandsOutside;
  readonly #gone: (went: readonly string[]) => StandsOutside;
  /** `hidden` for a document that whoever sees no project may not see already. */
  readonly #restricted: (bundle: Id<string>) => StandsOutside;
  readonly #tables = new Map<string, Source>();
  readonly event: (event: Id<string>) => StandsOutside;

  constructor(state: MoneyState, whole: () => CallContext, asked: LimitAsked) {
    this.#state = state;
    this.#isStanding = state.standing();
    this.#whole = whole;
    this.#document = documentOutside(state.record, asked);
    this.#gone = goneOutside(state.record, asked);
    const { projects } = asked;
    this.#restricted = documentOutside(state.record, { documents: [], within: projects, projects });
    this.event = eventsOutside(state.time, asked);
  }

  #source(row: Row): Source {
    const of = (document: string): Source => ({ stands: this.#document(document as Id<string>), document });
    if (row.sight_document !== null) return of(text(row.sight_document));
    const key = `${row.sight_table}:${row.sight_binding}`;
    const known = this.#tables.get(key);
    if (known !== undefined) return known;
    const passage = tablePassage(this.#state, this.#whole(), row);
    const source = passage === null ? { stands: null, document: null } : of(passage.document);
    this.#tables.set(key, source);
    return source;
  }

  /** A fact as its source shows it; `null` where the document of its table is not told. One gone with what it was read
   *  from stands as `goneOutside` says. A row that says no time is asked of its source alone. */
  // canon:m6svhy — A money fact follows its source's visibility
  source(row: Row): StandsOutside | null {
    const { stands, document: named } = this.#source(row);
    const document = named ?? textOrNull(row.table_document);
    const isGone =
      document !== null && row.made_at !== undefined && !this.#isStanding(document, text(row.made_at) as Instant);
    return isGone ? this.#gone([document]) : stands;
  }

  /** What a fact names beside its source: the fact it adjusts, each event it concerns, and each passage by which its
   *  standing is said. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  named(row: Row): "loses" | "apart" | null {
    const adjusted = factRow(this.#state, row.adjusts);
    const beneath = adjusted === null || ofOneTable(adjusted, row) ? "apart" : this.source(adjusted);
    if (beneath === "goes") return "loses";
    const events = concernsOf(this.#state, text(row.id)).filter(isEvent);
    if (events.some((id) => this.event(id) === "goes")) return "loses";
    if (this.standing(row)) return "loses";
    return beneath === null ? null : "apart";
  }

  /** Whether a passage by which a fact's standing is said to some who see the fact goes. Who sees the fact sees the
   *  document it rests on; any other that is restricted, somebody of them may not see. */
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  standing(row: Row): boolean {
    const own = row.sight_document ?? tablePassage(this.#state, this.#whole(), row)?.document;
    const unseen = (id: string) => id !== own && this.#restricted(id as Id<string>) === "hidden";
    return standingDocuments(this.#state, this.#whole(), row, unseen).some(
      (id) => this.#document(id as Id<string>) === "goes",
    );
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function factsOutside(
  money: Money,
  whole: () => CallContext,
  asked: LimitAsked,
): (fact: Id<string>) => StandsOutside | null {
  const state = MoneyState.of(money).serve();
  const outside = new Outside(state, whole, asked);
  return (id) => {
    const row = factRow(state, id);
    if (row === null) return "apart";
    const source = outside.source(row);
    return source === "apart" ? outside.named(row) : source;
  };
}

/** The funds whose type is stated by a passage of the documents listed, as JSON. A type that a later act replaced governs
 *  nothing, and is read by nobody. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
const typedBy = (state: MoneyState, limited: string): readonly string[] =>
  state
    .rows(
      sql`SELECT fund AS id, made_at, json_extract(basis, '$.passage.document') AS document FROM ${FUND_TYPE} WHERE seq IN (SELECT max(seq) FROM ${FUND_TYPE} GROUP BY fund) AND json_extract(basis, '$.passage.document') IN (SELECT value FROM json_each(${limited}))`,
    )
    .filter((row) => state.standing()(text(row.document), text(row.made_at) as Instant))
    .map((row) => text(row.id));

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m6svhy — A money fact follows its source's visibility
export function factsResting(
  money: Money,
  whole: () => CallContext,
  hidden: Parameters<typeof C.factsResting>[2],
): RestingReader {
  const state = MoneyState.of(money);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const outside = new Outside(state, whole, asked);
    const limited = listed(documents);
    const kept: KeptOnDocuments[] = [];
    const doubtful: KeptOnDocuments[] = [];
    // A document's own facts, and those of each table by the binding it was read through. A ledger's facts may be more
    // than one statement can be given, so no list of them all is bound.
    for (const group of state.rows(
      sql`SELECT DISTINCT sight_document, sight_table, sight_binding FROM ${FACT} WHERE sight_document IS NULL OR sight_document IN (SELECT value FROM json_each(${limited}))`,
    )) {
      const stands = outside.source(group);
      if (stands !== "goes" && stands !== null) continue;
      const into = stands === null ? doubtful : kept;
      for (const row of state.rows(
        sql`SELECT id, made_at, table_document FROM ${FACT} WHERE sight_document IS ${group.sight_document ?? null} AND sight_table IS ${group.sight_table ?? null} AND sight_binding IS ${group.sight_binding ?? null}`,
      ))
        if (outside.source({ ...group, ...row }) !== "hidden")
          into.push({ id: text(row.id) as Id<string>, on: ["goes"] });
    }
    const left = new Set<string>();
    for (const act of state.rows(
      sql`SELECT DISTINCT s.money_set, m.focus, f.sight_document, f.sight_table, f.sight_binding, f.table_document, f.made_at FROM ${SET_ACT} s JOIN ${MONEY_SET} m ON m.id = s.money_set JOIN ${FACT} f ON f.id = s.fact WHERE f.sight_document IS NULL OR f.sight_document IN (SELECT value FROM json_each(${limited}))`,
    )) {
      // A trail of a hidden project that is named is seen by nobody outside. Where its hiding can't be told, it is taken as
      // hidden, as the fence takes it.
      // canon:yw3b6b — A hidden project answers as an id that names nothing
      const focus = textOrNull(act.focus) as Id<string> | null;
      if (focus !== null && within.includes(focus) && (hidden(focus)?.hidden ?? true)) continue;
      const stands = outside.source(act);
      if (stands === null) return null;
      if (stands === "goes") left.add(text(act.money_set));
    }
    const events = state
      .rows(sql`SELECT target FROM ${CONCERN} WHERE target LIKE 'EVT-%' UNION SELECT event FROM ${EVENT_TIE}`)
      .map((row) => text(row.target) as Id<string>)
      .filter((event) => outside.event(event) === "goes");
    // Read whole, since a fact of a table is read with what is said of its standing.
    for (const row of state.rows(
      sql`SELECT f.* FROM ${FACT} f LEFT JOIN ${FACT} a ON a.id = f.adjusts WHERE (f.id NOT IN (SELECT fact FROM ${WITHDRAWAL}) AND ((a.id IS NOT NULL AND (a.sight_document IS NULL OR a.sight_document IN (SELECT value FROM json_each(${limited})))) OR f.id IN (SELECT value FROM json_each(${listed(factsNamed(state, events))})))) OR json_extract(f.standing_passage, '$.document') IN (SELECT value FROM json_each(${limited})) OR f.id IN (SELECT fact FROM ${STANDING_SAID} WHERE json_extract(standing_passage, '$.document') IN (SELECT value FROM json_each(${limited})))`,
    )) {
      const source = outside.source(row);
      if (source === "goes" || source === "hidden") continue;
      const named = outside.named(row);
      if (named === "apart") continue;
      if (source === null || named === null) return null;
      left.add(text(row.id));
    }
    // Facts of a table whose standing is the table's own, to everyone or to whoever can't see what is said of the fact.
    for (const group of state.rows(
      sql`SELECT DISTINCT sight_table, sight_binding, NULL AS sight_document FROM ${FACT} WHERE sight_table IS NOT NULL AND source_fact IS NULL AND (standing IS NULL OR standing_passage IS NOT NULL) AND id NOT IN (SELECT fact FROM ${STANDING_SAID} WHERE standing_passage IS NULL)`,
    )) {
      const standing = boundOf(state, whole(), group)?.standing;
      if (standing === undefined || standing.standing === "undetermined") continue;
      if (!(documents as readonly string[]).includes(standing.passage?.document ?? "")) continue;
      const source = outside.source(group);
      if (source === "goes" || source === "hidden") continue;
      if (source === null) return null;
      for (const row of state.rows(
        sql`SELECT id, made_at, table_document, standing IS NOT NULL OR id IN (SELECT fact FROM ${STANDING_SAID}) AS own FROM ${FACT} WHERE sight_table = ${group.sight_table ?? null} AND sight_binding = ${group.sight_binding ?? null} AND source_fact IS NULL AND (standing IS NULL OR standing_passage IS NOT NULL) AND id NOT IN (SELECT fact FROM ${STANDING_SAID} WHERE standing_passage IS NULL)`,
      )) {
        if (outside.source({ ...group, ...row }) === "hidden") continue;
        const own = Number(row.own) === 1 ? factRow(state, row.id) : null;
        if (own === null || outside.standing(own)) left.add(text(row.id));
      }
    }
    // Each fact from elsewhere of which a member said, together with one that goes, whether they are one figure. Of two
    // that some act names, one governs always; of a withdrawn fact, none does.
    // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
    for (const row of state.rows(
      sql`SELECT DISTINCT f.id, f.sight_document, f.sight_table, f.sight_binding, f.table_document, f.made_at, g.made_at AS on_made, g.table_document AS on_table_document, g.sight_document AS on_document, g.sight_table AS on_table, g.sight_binding AS on_binding FROM ${SAME_FACT} s JOIN ${SAME_FACT} t ON t.said = s.said AND t.fact <> s.fact JOIN ${FACT} f ON f.id = s.fact JOIN ${FACT} g ON g.id = t.fact WHERE (g.sight_document IS NULL OR g.sight_document IN (SELECT value FROM json_each(${limited}))) AND f.id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    )) {
      const beside = {
        sight_document: row.on_document,
        sight_table: row.on_table,
        sight_binding: row.on_binding,
        table_document: row.on_table_document,
        made_at: row.on_made,
      } as Row;
      if (ofOneTable(row, beside)) continue;
      const source = outside.source(row);
      if (source === "goes" || source === "hidden") continue;
      const stands = outside.source(beside);
      if (stands !== "goes" && stands !== null) continue;
      if (source === null || stands === null) return null;
      left.add(text(row.id));
    }
    for (const id of typedBy(state, limited)) left.add(id);
    for (const id of left) kept.push({ id: id as Id<string>, on: LEFT_BEHIND });
    // What cites a fact that may go with the documents may rest on them.
    if (restingOutside(state.record, asked, doubtful).length > 0) return null;
    return restingOutside(state.record, asked, kept);
  };
}

export function factsConcerning(money: Money, targets: readonly Id<string>[]): readonly MoneyFactId[] {
  const state = MoneyState.of(money).serve();
  const stands = state.standing();
  // Of a fact from a table only a call can be told what document its binding names now, which whoever asks reads the fact
  // with; here it goes by the one named as it was written.
  return state
    .rows(
      sql`SELECT id, coalesce(sight_document, table_document) AS document, made_at FROM ${FACT} WHERE id IN (SELECT value FROM json_each(${listed(factsNamed(state, targets))})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
    )
    .filter((row) => row.document === null || stands(text(row.document), text(row.made_at) as Instant))
    .map((row) => text(row.id) as MoneyFactId);
}

// What here rests on documents that are about to be limited to some projects. Every record here is seen only with all it
// rests on, and, made in a hidden project, only by whoever sees that project; so a record of those documents alone goes
// with them, and one of theirs and of something besides is lost to whoever sees the rest.
import type { HiddenReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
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
import { expungedAt } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { keySeen } from "@civicsmith/substrate-obligations";
import type { Column, CountedOutside, CountedRef, Datasets, SeenThrough } from "../contract.ts";
import { declarationsNamed, declarationsOf, usesOf } from "./datasets.ts";
import { heldList, listOf } from "./lists.ts";
import { standsBy } from "./said.ts";
import { json, text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";
import { isKey, type Rests, restStands, statedByIds, UNSEEN } from "./stated.ts";
import { DATA_TABLE, DRAW, FROZEN_SET, INGEST, VISIT } from "./tables.ts";

/** How one thing stands, `null` where that can't be told. */
type Told = StandsOutside | null;

/** How what rests on all of these stands: told wherever one that is gone already settles it. What nobody outside sees
 *  already, for one of them, loses nothing by another that goes. */
function together(on: readonly Told[]): Told {
  if (on.includes("hidden")) return "hidden";
  const told = on.filter((one) => one !== null);
  const stands = outsideTogether(told);
  return stands === "goes" || stands === "hidden" || told.length === on.length ? stands : null;
}

/** How what is shown whole by any one of these stands. */
const byAny = (on: readonly Told[]): Told =>
  (["apart", "loses", null, "goes"] as const).find((one) => on.includes(one)) ?? (on.includes(null) ? null : "hidden");

/** How each record here stands, by what it rests on, each worked out once. */
class Outside {
  readonly #state: DatasetsState;
  readonly #hidden: HiddenReader;
  readonly #within: LimitAsked["within"];
  readonly #gone: (went: readonly string[]) => StandsOutside;
  readonly #how: (id: Id<string>) => Told;
  readonly #known = new Map<string, Told>();
  readonly #counted = new Map<string, readonly Told[]>();
  /** How many times a calculation was asked about. */
  #calculations = 0;

  constructor(state: DatasetsState, hidden: HiddenReader, stands: OutsideReader, asked: LimitAsked) {
    this.#state = state;
    this.#hidden = hidden;
    this.#within = asked.within;
    this.#gone = goneOutside(state.record, asked);
    const how = stands(asked);
    // A calculation may count the very table that is being worked out. Its own package answers it then, and keeps what it
    // finds, so neither it nor what was worked out by it is kept here.
    this.#how = (id) => {
      if (!id.startsWith("CALC-")) return this.#once(id, () => how(id));
      this.#calculations += 1;
      return how(id);
    };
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
   *  gone before (`gone`) nothing goes as another is expunged; where one is to be limited, it is as limited still as it was.
   *  It is asked of either way, since `substrate/analysis` learns by what is asked which documents a table is seen by: so
   *  what is not to be seen is asked of only where something is to be limited. Whoever lacks it is told still, and so is
   *  whoever is left outside once it is limited. What a key tells rests on no document. */
  readonly #read =
    (at: Instant, gone: readonly string[] = []) =>
    (id: string): Told => {
      if (isKey(id)) return "apart";
      if (id.startsWith(UNSEEN)) {
        const on = this.#within.length === 0 ? "apart" : this.id(id.slice(UNSEEN.length));
        return on === null ? null : on === "hidden" || on === "goes" ? "apart" : "hidden";
      }
      if (gone.includes(id) && expungedAt(this.#state.record, id as Id<string>) !== null) {
        const stands = this.id(id);
        return this.#within.length === 0 ? "apart" : stands;
      }
      return restStands(this.#state, id, at) ? this.id(id) : this.#gone([id]);
    };

  /** What values told rest on, each seen by any one of its statements. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  #stated(rests: Rests, how: (id: string) => Told): readonly Told[] {
    return rests.map((statements) => byAny(statements.map((ids) => together(ids.map(how)))));
  }

  /** What a declaration of a table is seen by: its document, or, frozen from acts, every event it rests on and what
   *  states what its rows tell of them. */
  #seenBy(row: Row): readonly Told[] {
    const uses = row.document === null ? usesOf(this.#state, row) : null;
    const how = this.#read(text(row.made_at) as Instant, uses?.gone);
    const on = uses === null ? [how(text(row.document))] : [...uses.events.map(how), ...this.#stated(uses.rests, how)];
    return [...on, ...this.#madeIn(row.focus)];
  }

  /** One declaration of a table, with what a column of it is resolved through and the document that says how settled its
   *  data is: it is seen still without that crosswalk's table, and without that document, and loses what each tells. */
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
      ...[...walks, this.#settled(row)].flatMap((one): readonly Told[] =>
        one === "goes" ? ["loses"] : one === null ? [null] : [],
      ),
    ];
  }

  /** How the document stands by which whoever sees a declaration is told how settled its data is: that of the last
   *  standing said that isn't hidden from them already. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  #settled(row: Row): Told {
    for (const says of standsBy(this.#state, Number(row.seq))) {
      const stands = says === null || says === row.document ? "apart" : this.id(says);
      if (stands !== "hidden") return stands;
    }
    return "apart";
  }

  /** How a table is seen, whatever its columns are resolved through. */
  #shown(key: string): Told {
    return this.#once(`shown ${key}`, () =>
      byAny(declarationsOf(this.#state, key).map((row) => together(this.#seenBy(row)))),
    );
  }

  /** What a table or a set is seen by whole: by the declaration or the freezing that shows it best. */
  #whole(key: string): readonly Told[] {
    const known = this.#counted.get(key);
    if (known !== undefined) return known;
    const before = this.#calculations;
    const each = [
      ...declarationsOf(this.#state, key).map((row) => this.declaration(row)),
      ...this.#state
        .rows(sql`SELECT key, focus FROM ${FROZEN_SET} WHERE key = ${key}`)
        .map((row) => this.freezing(row)),
    ];
    const stands = each.length === 0 ? this.#gone([]) : byAny(each.map(together));
    const on = each.find((one) => together(one) === stands) ?? [stands];
    if (this.#calculations === before) this.#counted.set(key, on);
    return on;
  }

  /** One freezing of a set: every id of it, and its project. */
  freezing(row: Row): readonly Told[] {
    return [...heldList<string>(this.#state, listOf.ids(text(row.key))).map(this.id), ...this.#madeIn(row.focus)];
  }

  #visits(draw: string): readonly Told[] {
    return this.#state
      .rows(sql`SELECT testimony, exhibits FROM ${VISIT} WHERE draw = ${draw}`)
      .flatMap((row) => [text(row.testimony), ...json<readonly string[]>(row.exhibits)])
      .map(this.id);
  }

  /** A draw: what it was drawn from, and every visit made to it, one of which being hidden hides the draw. */
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  draw(row: Row): readonly Told[] {
    return [...this.#whole(text(row.frame)), ...this.#madeIn(row.focus), ...this.#visits(text(row.key))];
  }

  /** What a thing counted is seen by; one not held is seen by nobody. */
  counted(ref: CountedRef): readonly Told[] {
    if ("table" in ref) return this.#whole(ref.table);
    if ("set" in ref) return this.#whole(ref.set);
    const [row] = this.#state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${ref.draw}`);
    return row === undefined ? [this.#gone([])] : this.draw(row);
  }

  /** What an ingest is seen by: the two declarations of its table, the one its binding was adopted over and the one the
   *  facts are written from. */
  ingest(row: Row): readonly Told[] {
    return this.#state
      .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq IN (${Number(row.adopted)}, ${Number(row.declaration)})`)
      .flatMap((one) => this.declaration(one));
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const datasetsOutside =
  (datasets: Datasets, hidden: HiddenReader, stands: OutsideReader): CountedOutside =>
  (asked) => {
    const outside = new Outside(DatasetsState.of(datasets), hidden, stands, asked);
    return (counted) => outside.counted(counted);
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const datasetsResting =
  (datasets: Datasets, hidden: HiddenReader, stands: OutsideReader): RestingReader =>
  (documents, within, projects) => {
    const state = DatasetsState.of(datasets);
    const asked = { documents, within, projects };
    const outside = new Outside(state, hidden, stands, asked);
    const kept: KeptOnDocuments[] = [];
    let isUntold = false;
    const keep = (id: unknown, on: readonly Told[]): void => {
      if (on.includes("hidden")) return;
      if (on.includes(null)) isUntold = true;
      kept.push({ id: text(id) as Id<string>, on: on.filter((one) => one !== null) });
    };
    for (const row of state.rows(
      sql`SELECT seq, key, document, columns, focus, made_at FROM ${DATA_TABLE} ORDER BY seq`,
    ))
      keep(row.key, outside.declaration(row));
    for (const row of state.rows(sql`SELECT key, focus FROM ${FROZEN_SET} ORDER BY seq`))
      keep(row.key, outside.freezing(row));
    for (const row of state.rows(sql`SELECT * FROM ${DRAW} ORDER BY write_order`)) keep(row.key, outside.draw(row));
    for (const row of state.rows(sql`SELECT key, adopted, declaration FROM ${INGEST} ORDER BY seq`))
      keep(row.key, outside.ingest(row));
    return isUntold ? null : restingOutside(state.record, asked, kept);
  };

/** One way by which something counted is seen, with all that a frozen table of acts rests on. */
type Way = Omit<SeenThrough, "stated"> & { readonly rests: Rests };

/** What a table, a set or a draw is seen by, as it is held: every declaration and freezing, whether or not its document
 *  is held still. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
function waysOf(state: DatasetsState, key: string): readonly (readonly Way[])[] {
  const way = ({ focus, made_at }: Row, ids: readonly unknown[], rests: Rests = []): Way => ({
    project: focus === null ? null : (text(focus) as Id<string>),
    ids: ids as readonly Id<string>[],
    rests,
    at: text(made_at) as Instant,
  });
  const whole = (of: string): readonly Way[] => [
    ...declarationsNamed(state, of).map((row) => {
      if (row.document !== null) return way(row, [row.document]);
      const { events, rests } = usesOf(state, row);
      return way(row, events, rests);
    }),
    ...state
      .rows(sql`SELECT focus, made_at FROM ${FROZEN_SET} WHERE key = ${of} ORDER BY seq`)
      .map((row) => way(row, heldList<string>(state, listOf.ids(of)))),
  ];
  const [draw] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${key}`);
  if (draw === undefined) return [whole(key)];
  const visits = state
    .rows(sql`SELECT testimony, exhibits FROM ${VISIT} WHERE draw = ${key}`)
    .flatMap((row) => [text(row.testimony), ...json<readonly string[]>(row.exhibits)]);
  return [whole(text(draw.frame)), [way(draw, visits)]];
}

export const countedThrough = (datasets: Datasets, key: string): readonly (readonly SeenThrough[])[] =>
  waysOf(DatasetsState.of(datasets).serve(), key).map((ways) =>
    ways.map(({ rests, ...way }) => ({ ...way, stated: statedByIds(rests) as SeenThrough["stated"] })),
  );

/** Whether the call could see it, each id by what `could` says; what isn't an id as the table itself is shown by it
 *  (`restSeen`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function countedCould(
  datasets: Datasets,
  ctx: CallContext,
  key: string,
  could: (id: string) => boolean,
): boolean {
  const state = DatasetsState.of(datasets).serve();
  const told = (id: string): boolean =>
    isKey(id)
      ? keySeen(state.obligations, ctx, id, could)
      : id.startsWith(UNSEEN)
        ? !state.saw(ctx, id.slice(UNSEEN.length))
        : could(id);
  return waysOf(state, key).every((ways) =>
    ways.some(
      ({ project, ids, rests }) =>
        state.open(ctx, project) &&
        ids.every(could) &&
        rests.every((statements) => statements.some((one) => one.every(told))),
    ),
  );
}

// What stands behind what is kept here: noted with it by name as it is made, since the rows beneath can't be asked once
// a document is deleted; followed from there as things stand, through each table, set, draw and calculation, to the
// documents; and whom the removal of one may be told to.
import { canonicalJson, type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { standsOutside } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, purgedBundle, wholeExpunging } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { countedThrough } from "@civicsmith/substrate-datasets";
import { factsOutside, MONEY_FACT_ID } from "@civicsmith/substrate-money";
import { dutiesOutside, OBLIGATION_ID } from "@civicsmith/substrate-obligations";
import {
  EVENT_ID,
  eventAttestedOnce,
  knownBy,
  type LimitedTo,
  limitedTo,
  seenOrGone,
} from "@civicsmith/substrate-time";
import { CALCULATION_ID } from "./declare.ts";
import { behindCalculation } from "./documents.ts";
import { goneBefore } from "./noted.ts";
import { Once } from "./once.ts";
import { json, shaKey, text } from "./shapes.ts";
import { type AnalysisState, runIn } from "./state.ts";
import { BEHIND, CALC_INPUT, CALCULATION } from "./tables.ts";

/** What says of a holder that what stands behind it was looked for. */
const LOOKED = "";

/** Notes what stands behind a holder, by name, beside what is noted already. */
export function keepNames(tx: Transaction, holder: string, names: readonly string[]): void {
  for (const ref of [LOOKED, ...names])
    runIn(tx, sql`INSERT INTO ${BEHIND} (holder, ref) VALUES (${holder}, ${ref}) ON CONFLICT DO NOTHING`);
}

/** Notes what stands behind a calculation as it is made, and again as a workbook is bound to one source more. */
export function keepBehind(state: AnalysisState, tx: Transaction, ctx: CallContext, calculation: string): void {
  const [row] = runIn(tx, sql`SELECT * FROM ${CALCULATION} WHERE id = ${calculation}`);
  if (row === undefined) throw new TypeError("analysis: a calculation written a moment ago is not held");
  keepNames(tx, calculation, behindCalculation(state, ctx, row));
}

/** Every document that is expunged now, for what is judged from here on. */
export const goneNow = (state: AnalysisState, ctx: CallContext): ReadonlySet<string> =>
  new Set([...bundlesGaveWay(state.record, ctx)].filter((one) => expungedAt(state.record, one) !== null));

/** Notes of what stands behind a calculation, as it is made, what was gone already as its judging began: nothing was read
 *  there, and it is named, as the paper of a provision that was withdrawn, only to keep the calculation from those it was
 *  limited from. The instants alone wouldn't tell it from what went since. */
export function keepGone(state: AnalysisState, tx: Transaction, calculation: string, gone: ReadonlySet<string>): void {
  const names = gone.size === 0 ? [] : [...new Beneath(state).under(calculation)].filter((one) => gone.has(one));
  if (names.length > 0) keepNames(tx, goneBefore(calculation), names);
}

const isCalculation = (id: string): boolean => parseId(CALCULATION_ID, id).ok;

/** What is noted behind a holder, and, of a calculation, what it is found by as an input. */
const namesOf = (state: AnalysisState, holder: string): readonly string[] =>
  state
    .rows(
      sql`SELECT ref FROM ${BEHIND} WHERE holder = ${holder} AND ref <> ${LOOKED} UNION SELECT ref FROM ${CALC_INPUT} WHERE calculation = ${holder}`,
    )
    .map(({ ref }) => text(ref));

/** What stands behind things here as they now stand, whoever may see it, each worked out once. */
export class Beneath {
  readonly #state: AnalysisState;
  readonly #under = new Map<string, ReadonlySet<string>>();
  readonly #beneath = new Map<string, readonly string[]>();
  readonly #isGone = new Map<string, boolean>();
  /** The projects in which any table, set or draw that was gone through was made. */
  readonly projects = new Set<string>();
  /** Everything that has something noted, which spares asking of each id of a long set. */
  readonly #noted: ReadonlySet<string>;
  /** Whether an id is of a package's row, which with no reader of rows given is all that can't be told. */
  readonly #isRow: (id: string) => boolean;
  /** What a package above noted of an id, nothing where none asks. */
  readonly #above: (id: string) => readonly string[];

  constructor(state: AnalysisState, above: (id: string) => readonly string[] = () => []) {
    this.#state = state;
    this.#above = above;
    const stands = standsOutside(state.record, {})({ documents: [], within: [], projects: [] });
    this.#noted = new Set(state.rows(sql`SELECT DISTINCT holder FROM ${BEHIND}`).map(({ holder }) => text(holder)));
    this.#isRow = (id) => stands(id as Id<string>) === null;
  }

  /** Every document and every id behind a holder, down through each table, set, draw and calculation, and through what
   *  an id is noted to have rested on. */
  under(holder: string): ReadonlySet<string> {
    const known = this.#under.get(holder);
    if (known !== undefined) return known;
    const found = this.behind(this.#named(holder));
    this.#under.set(holder, found);
    return found;
  }

  /** The same behind some names. */
  behind(names: readonly string[]): ReadonlySet<string> {
    const all = new Set(names);
    // A set goes on over what is added to it as it is gone through, so that one which rests on itself is gone through once.
    for (const name of all) for (const one of this.#at(name)) all.add(one);
    return new Set([...all].filter((name) => shaKey(name) === null));
  }

  /** Whether anything is noted of an id, here or above. */
  isNoted(id: string): boolean {
    return this.#noted.has(id) || this.#above(id).length > 0;
  }

  #named(holder: string): readonly string[] {
    return [...namesOf(this.#state, holder), ...this.#above(holder)];
  }

  /** What a name itself names, one step down. */
  #at(name: string): readonly string[] {
    const known = this.#beneath.get(name);
    if (known !== undefined) return known;
    const key = shaKey(name);
    const found =
      key !== null ? this.#through(key) : isCalculation(name) || this.isNoted(name) ? this.#named(name) : [];
    this.#beneath.set(name, found);
    return found;
  }

  #through(key: string): readonly string[] {
    const ways = countedThrough(this.#state.datasets, key as Parameters<typeof countedThrough>[1]).flat();
    for (const { project } of ways) if (project !== null) this.projects.add(project);
    return [...new Set(ways.flatMap(({ ids, stated }) => [...ids, ...stated.flat(2)]))];
  }

  /** Of what stands behind something, the ids of another package's rows that a call which sees everything is answered no
   *  more. */
  gone(ctx: CallContext, behind: ReadonlySet<string>): readonly string[] {
    return [...behind].filter((id) => {
      const known = this.#isGone.get(id);
      if (known !== undefined) return known;
      const isGone = !isCalculation(id) && this.#isRow(id) && !this.#state.sees(ctx, id);
      this.#isGone.set(id, isGone);
      return isGone;
    });
  }
}

/** Keeps of each of the deleted documents that stands behind anything here whom it was limited to, whatever goes with it:
 *  what rested on it may go later, with another. Of one purged since, nothing tells it any more. */
export function keepLimits(state: AnalysisState, tx: Transaction, documents: readonly Id<string>[]): void {
  for (const document of documents) {
    if (purgedBundle(state.record, document)) continue;
    const to = canonicalJson(limitedTo(state.time, document) as never);
    runIn(
      tx,
      sql`INSERT INTO ${BEHIND} (holder, ref, limited_to) VALUES (${document}, ${document}, ${to}) ON CONFLICT DO NOTHING`,
    );
  }
}

/** Whether a holder has anything noted. */
export const isNoted = (tx: Transaction, holder: string): boolean =>
  runIn(tx, sql`SELECT 1 AS held FROM ${BEHIND} WHERE holder = ${holder} LIMIT 1`).length > 0;

/** The staling that tells that a calculation went with an expunged document, or `null`. */
export function wentBy(state: AnalysisState, calculation: string): string | null {
  const [row] = state.rows(sql`SELECT gone FROM ${CALCULATION} WHERE id = ${calculation}`);
  return row === undefined || row.gone === null || row.gone === "" ? null : text(row.gone);
}

/** Whether another package's row, which the call is answered no more, was read in letters whose file gave way and that the
 *  call sees, or in documents that are gone and that it could see, as that package answers it: a money fact by its source,
 *  an event by all that any one attestation rested on by which the call knew it, before any other was joined with it, and an obligation by what its versions name. Nothing is asked
 *  where no file ever gave way and no document went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readInLetters(state: AnalysisState, ctx: CallContext): (id: Id<string>) => boolean {
  const documents = [...bundlesGaveWay(state.record, ctx)].filter((document) => state.saw(ctx, document));
  if (documents.length === 0) return () => false;
  const asked = { documents, within: [], projects: [] };
  const whole = () => ctx;
  let fact: ReturnType<typeof factsOutside> | null = null;
  let duty: ReturnType<ReturnType<typeof dutiesOutside>> | null = null;
  return (id) => {
    if (parseId(MONEY_FACT_ID, id).ok) {
      fact ??= factsOutside(state.money, whole, asked);
      return fact(id) === "goes";
    }
    if (parseId(EVENT_ID, id).ok)
      return knownBy(state.time, ctx, id, null).some((on) => on.length > 0 && on.every((one) => state.saw(ctx, one)));
    if (!parseId(OBLIGATION_ID, id).ok) return false;
    duty ??= dutiesOutside(state.obligations, whole)(asked);
    return duty(id) === "goes";
  };
}

/** Of documents that went, or whose file did, those that a money fact or an event which nobody is answered any more was
 *  read in, so that no other is named for it; all of them where that can't be told, as of an obligation, whose versions
 *  may have changed since. */
export function readAmong(
  state: AnalysisState,
  ctx: CallContext,
  id: string,
  documents: readonly Id<string>[],
): readonly Id<string>[] {
  const isIn = (document: Id<string>): boolean => {
    if (parseId(MONEY_FACT_ID, id).ok)
      return (
        factsOutside(state.money, () => ctx, { documents: [document], within: [], projects: [] })(id as Id<string>) ===
        "goes"
      );
    if (!parseId(EVENT_ID, id).ok) return true;
    const attested: readonly (readonly string[])[] = eventAttestedOnce(state.time, id as Id<string>);
    return attested.some((on) => on.includes(document));
  };
  const read = documents.length < 2 ? documents : documents.filter(isIn);
  return read.length === 0 ? documents : read;
}

/** Whether the call may be told that a calculation went: one that could see all that stood behind it, each table by any
 *  of its declarations, and each project that anything of it was made in. A document deleted since is judged by whom it
 *  was limited to, one that stays, though its file gave way, by who sees it, and an id that went with either by those
 *  that it went with; and till the pass that notes that, by the documents it was read in. One that counts a table which
 *  rests on it too is judged by all else, as it was seen while it stood (`Asking` of `substrate/datasets`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:m3nb22 — A count is a disclosure
export function couldSee(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const known = new Once<boolean>(true);
  const could = (name: string): boolean =>
    known.of(name, () => (isCalculation(name) ? computed(name) : shaKey(name) === null ? named(name) : counted(name)));
  const computed = (id: string): boolean => {
    const [row] = state.rows(sql`SELECT focus FROM ${CALCULATION} WHERE id = ${id}`);
    return row !== undefined && state.open(ctx, row.focus) && namesOf(state, id).every(could);
  };
  const counted = (key: string): boolean =>
    countedThrough(state.datasets, key as Parameters<typeof countedThrough>[1]).every((ways) =>
      ways.some(
        ({ project, ids, stated }) =>
          state.open(ctx, project) &&
          ids.every(could) &&
          stated.every((statements) => statements.some((one) => one.every(could))),
      ),
    );
  // Asked of few, and it judges for the call each document that ever went.
  let read: ReturnType<typeof readInLetters> | null = null;
  const named = (id: string): boolean => {
    if (state.sees(ctx, id)) return true;
    const kept: readonly Row[] = state.rows(sql`SELECT ref, limited_to FROM ${BEHIND} WHERE holder = ${id}`);
    const own = kept.find(({ ref }) => ref === id);
    if (own !== undefined)
      return own.limited_to !== null && seenOrGone(state.time, ctx, id as Id<string>, json<LimitedTo>(own.limited_to));
    const names = kept.map(({ ref }) => text(ref)).filter((ref) => ref !== LOOKED);
    if (names.length > 0) return names.every(could);
    read ??= readInLetters(state, ctx);
    if (read(id as Id<string>)) return true;
    // One deleted that the consumer hasn't come to yet is judged as it will be noted.
    const document = id as Id<string>;
    if (purgedBundle(state.record, document) || wholeExpunging(state.record, document) === null) return false;
    return seenOrGone(state.time, ctx, document, limitedTo(state.time, document));
  };
  return ctx.class === "scheduler" || could(calculation);
}

// What an AI judged of limited documents, beside the questions of other projects: kept of the document alone, and
// answered only while it stands. Whom it is told to is `offers.ts`'s and `looked.ts`'s to say, which ask here.
import type { InformationId } from "@civicsmith/intake-capture";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Judged } from "./bearing.ts";
import { runIn, type State, textOrNull } from "./state.ts";
import { BESIDE, LOOKS_SAID, READING } from "./tables.ts";

/** The words of a question as a mark that tells them from others. It is made with a secret that no copy takes, so that
 *  nobody can find by it the words of a question that were expunged since. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const markOf = (state: State, words: string): string => sha256(`${state.secret()}\n${words}`).slice(0, 32);

// ---- whether an AI may look at all ----

const EVERYBODY = "*";
/** Whether an AI may look through what a member holds. It may until they say otherwise; but after a copy was put back,
 *  which holds nothing of what they said, only once they say so. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export function looksOf(state: State, member: Actor): C.LooksSaid {
  const said = new Map(
    state
      .rows(sql`SELECT member, looks FROM ${LOOKS_SAID} WHERE member IN (${member}, ${EVERYBODY})`)
      .map((row) => [String(row.member), Number(row.looks) === 1]),
  );
  const own = said.get(member);
  if (own !== undefined) return own ? "on" : "off";
  return said.get(EVERYBODY) === false ? "off_since_put_back" : "on";
}
export const saysLooks = (tx: Transaction, member: string, looks: boolean): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOKS_SAID} (member, looks) VALUES (${member}, ${looks ? 1 : 0}) ON CONFLICT (member) DO UPDATE SET looks = excluded.looks`,
  );
export function looksUnsaid(tx: Transaction): void {
  runIn(tx, sql`DELETE FROM ${LOOKS_SAID}`);
  saysLooks(tx, EVERYBODY, false);
}

// ---- how the looking through a document stands ----

/** A question to be read beside a document, and the mark of its words. */
export type ToAsk = readonly [question: Id<string>, words: string];
export type Reading = {
  readonly document: InformationId;
  readonly stands: string;
  readonly parts: number;
  readonly isWhole: boolean;
  readonly last: string | null;
  readonly asks: readonly ToAsk[] | null;
  readonly place: number;
  readonly isBegun: boolean;
};
export const readingFrom = (row: Row): Reading => ({
  document: String(row.document) as InformationId,
  stands: String(row.stands),
  parts: Number(row.parts),
  isWhole: Number(row.whole) === 1,
  last: textOrNull(row.last),
  asks: row.asks === null || row.asks === undefined ? null : (JSON.parse(String(row.asks)) as readonly ToAsk[]),
  place: Number(row.place),
  isBegun: Number(row.begun) === 1,
});
export function readingOf(state: State, document: string): Reading | null {
  const [row] = state.rows(sql`SELECT * FROM ${READING} WHERE document = ${document}`);
  return row === undefined ? null : readingFrom(row);
}

// ---- what was judged ----

/** One thing judged: of one part of the text, beside one question in the words marked. */
export type JudgedRow = {
  readonly question: string;
  readonly part: number;
  readonly words: string;
  readonly bears: {
    readonly unit: number;
    readonly from: number;
    readonly to: number;
    readonly why: string | null;
  } | null;
  readonly model: string;
  readonly version: string;
  readonly at: Instant;
};
export const judgedRows = (state: State, document: string): readonly JudgedRow[] =>
  state.rows(sql`SELECT * FROM ${BESIDE} WHERE document = ${document} ORDER BY question, part`).map((row) => ({
    question: String(row.question),
    part: Number(row.part),
    words: String(row.words),
    bears:
      Number(row.bears) === 1
        ? { unit: Number(row.unit), from: Number(row.starts), to: Number(row.ends), why: textOrNull(row.why) }
        : null,
    model: String(row.model),
    version: String(row.version),
    at: String(row.at) as Instant,
  }));

/** What was judged of a document whose reading stands now. */
export class ReadNow {
  readonly #state: State;
  readonly #reading: Reading;
  readonly rows: readonly JudgedRow[];
  constructor(state: State, reading: Reading, rows: readonly JudgedRow[]) {
    this.#state = state;
    this.#reading = reading;
    this.rows = rows;
  }
  /** Whether every part of it was read, and nothing of it was left out. */
  get isWhole(): boolean {
    return this.#reading.isWhole && new Set(this.rows.map(({ part }) => part)).size === this.#reading.parts;
  }
  /** What was judged beside a question in these words. */
  of(question: string, words: string): readonly JudgedRow[] {
    const own = this.rows.filter((row) => row.question === question);
    if (own.length === 0) return own;
    const mark = markOf(this.#state, words);
    return own.filter((row) => row.words === mark);
  }
  judged(question: string, words: string): Judged {
    const own = this.of(question, words);
    if (own.some(({ bears }) => bears !== null)) return "bears";
    return this.#reading.isWhole && own.length === this.#reading.parts ? "no" : null;
  }
}

/** Whether a member is in any of the projects that a document is limited to. Whoever left them all holds it still and
 *  sees it no more, till they join one again. */
// canon:86wenk — An AI credential sees no more than the one it acts for
export const isWithin = ({ given }: State, member: Actor, limitedTo: readonly Id<string>[]): boolean =>
  limitedTo.some((project) => given.joined(project, member));

/** What was judged of a document that a member holds, or `null` where nothing was or it stands no longer: its text reads
 *  otherwise now, one of its projects or the team keeps it from AI, or its holder wants no AI to look or is in none of
 *  its projects. Why is told to
 *  nobody. It is judged at every reading. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export function readNow(
  state: State,
  holder: Actor,
  document: Id<string>,
  limitedTo: readonly Id<string>[],
): ReadNow | null {
  const { looker } = state;
  const reading = looker === null ? null : readingOf(state, document);
  if (looker === null || reading === null || looksOf(state, holder) !== "on") return null;
  if (!isWithin(state, holder, limitedTo)) return null;
  if (looker.mayRead(limitedTo) !== "yes" || looker.stands(document) !== reading.stands) return null;
  const rows = judgedRows(state, document);
  return rows.length === 0 ? null : new ReadNow(state, reading, rows);
}

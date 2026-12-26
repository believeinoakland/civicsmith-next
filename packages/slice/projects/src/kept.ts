// How far a consumer went in each project, and in what order the projects' work is done.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { workServes } from "@civicsmith/slice-aspirations";
import { runIn, type State } from "./state.ts";
import { KEPT, READING } from "./tables.ts";

/** What is kept of a project by a consumer: its position in a feed; that its gaps are to be read again once it is at the
 *  end of the feeds it follows a page at a time (`awaiting`); when a consumer last ran or looked there, or since when the
 *  stake it last showed was declared; and when its tables were made again in a copy put back (`copied`). */
export type KeptName =
  | ("steps" | "questions" | "news" | "stages" | "stances" | "amounts" | "resolutions" | "derivations")
  | ("awaiting" | "moves_at" | "flag_at" | "stake" | "copied");
export function keptAt(state: State, project: Id<string>, name: KeptName): string | null {
  const [row] = state.rows(project, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = ${name}`);
  return row === undefined ? null : String(row.value);
}
export const keepAt = (tx: Transaction, project: Id<string>, name: KeptName, value: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${name}, ${value}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );
export const forget = (tx: Transaction, project: Id<string>, name: KeptName): void =>
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE project = ${project} AND name = ${name}`);
/** A position as its feed gave it, or `null` for the start. */
export const positionOf = <P extends number>(kept: string | null): P | null =>
  kept === null ? null : (Number(kept) as P);
/** Asks a question of one thing once, as of a position, since most projects stand at the same one. */
export function once<P, T>(read: (of: P) => T): (of: P) => T {
  const known = new Map<P, T>();
  return (of) => {
    if (!known.has(of)) known.set(of, read(of));
    return known.get(of) as T;
  };
}

/** A project whose work is due, and since when. */
export type DueProject = { readonly project: Id<string>; readonly since: Instant };
/** The projects due in the order of work, at most so many: first what has waited longer than a whole cadence, then what
 *  has an open gap, then what serves an aspiration in force, then what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function inOrderOfWork(
  state: State,
  due: readonly DueProject[],
  now: Instant,
  cadence: number,
  most: number,
): readonly Id<string>[] {
  if (due.length <= most) return due.map(({ project }) => project);
  const rankOf = ({ project, since }: DueProject): number => {
    if (Date.parse(now) - Date.parse(since) > cadence) return 0;
    const [read] = state.rows(project, sql`SELECT open, names FROM ${READING} WHERE project = ${project}`);
    if (read !== undefined && Number(read.open) > 0) return 1;
    const over = read === undefined ? [] : (JSON.parse(String(read.names)) as readonly Id<string>[]);
    return over.some((thing) => workServes(state.given.aspiring, thing, project) === "aspiration") ? 2 : 3;
  };
  return due
    .map((one) => ({ ...one, rank: rankOf(one) }))
    .sort((a, b) => a.rank - b.rank || compareInstants(a.since, b.since))
    .slice(0, most)
    .map(({ project }) => project);
}

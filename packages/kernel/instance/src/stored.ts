// What the handlers of instance's ops share: who administers, the newest row of a table, the choice of profiles that
// stands, and a write numbered after the last.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  type PackageStore,
  type Row,
  read,
  run,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { NotAnAdministrator, ProfileChoice } from "../contract.ts";
import { INSTANCE_NAME, INSTANCE_VERSION, PROFILES_TABLE, settled } from "./declaration.ts";

/** Takes a context and refuses unless its sight says the caller administers. Instance does not depend on authority,
 *  so the sight the call carries is what decides. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export function administers(ctx: CallContext): Outcome<true, NotAnAdministrator> {
  return ctx.sight.administers ? { ok: true, value: true } : { ok: false, code: "not_an_administrator" };
}

/** Runs the work as one transaction, written by this package for the actor. */
export const writing = <T, C extends string>(
  store: PackageStore,
  actor: Actor,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> =>
  transact(store, { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor }, work);

/** The rows a read of instance's own tables returns. A read the store refuses is a defect. */
export const rowsOf = (store: PackageStore, statement: ReturnType<typeof sql>): readonly Row[] =>
  settled(read(store, statement), "a read of its own table");

/** Reads one column of the newest row of a table, or `null` when it holds none. */
export function newest(store: PackageStore, statement: ReturnType<typeof sql>, column: string): string | null {
  const value = rowsOf(store, statement)[0]?.[column];
  return typeof value === "string" ? value : null;
}

export function recordedChoice(store: PackageStore): ProfileChoice | null {
  const text = newest(store, sql`SELECT profiles FROM ${PROFILES_TABLE} ORDER BY write_order DESC LIMIT 1`, "profiles");
  // Written only as JSON of a checked choice. An id the release no longer holds is answered as recorded, never dropped.
  return text === null ? null : (Object.freeze(JSON.parse(text)) as ProfileChoice);
}

/** Appends a row numbered one past the table's highest, inside the transaction given. */
export function appendNext(
  tx: Parameters<typeof run>[0],
  table: typeof PROFILES_TABLE,
  row: { readonly [column: string]: string | number | null },
): void {
  const [top] = settled(run(tx, sql`SELECT coalesce(max(step), 0) + 1 AS next FROM ${table}`), "the next step");
  settled(append(tx, table, { step: Number(top?.next ?? 1), ...row }), "an append to its own table");
}

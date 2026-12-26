// What the system noticed, as what a member does with it needs it: whether it is noticed now, and who may be told that
// something was held from it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Look, NamedAs } from "./named.ts";
import { positionRefused, runIn, type State } from "./state.ts";
import { FINDING } from "./tables.ts";
import { refuse, textOrNull } from "./values.ts";

/** A finding that is noticed now, for this call: what its key is a digest of, and what each of its instances, as far as
 *  the call sees them, rests on. */
export type NoticedHere = {
  readonly key: string;
  readonly source: C.NoticedSource;
  readonly check: string;
  readonly version: number | null;
  readonly project: string | null;
  readonly rests: readonly NamedAs[];
};

/** Whether something is noticed now, for this call. It is the only way to a finding, and waits for its source. */
export async function noticedNow(
  _state: State,
  _ctx: CallContext,
  _key: string,
): Promise<Outcome<NoticedHere, C.NoticedUnknown | C.NoticedUnread>> {
  return refuse("noticed_unread");
}

/** Keeps what a finding's key is a digest of, once a member does something with it. */
export function writeFinding(tx: Transaction, { key, source, check, version, project }: NoticedHere): void {
  runIn(
    tx,
    sql`INSERT INTO ${FINDING} (finding, source, check_name, version, noticed_for) VALUES (${key}, ${JSON.stringify(source)}, ${check}, ${version}, ${project}) ON CONFLICT (finding) DO NOTHING`,
  );
}

/** Whether the call may be told that something was held from a finding: one noticed for a project, only by who takes
 *  part in it; and only while it sees all of one of the instances that were there. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export function findingSeen(look: Look, key: string, rests: readonly NamedAs[]): boolean {
  const { ctx, state } = look;
  const [row] = state.rows(sql`SELECT noticed_for FROM ${FINDING} WHERE finding = ${key}`);
  if (row === undefined || positionRefused(state, ctx, textOrNull(row.noticed_for)) !== null) return false;
  const instances = new Set(rests.map(({ role }) => role));
  return [...instances].some((one) => rests.every((rest) => rest.role !== one || look.sees(rest)));
}

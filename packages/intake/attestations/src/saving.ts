// The team's setting for archive saves: on until an administrator turns it off, every turn of it kept.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ArchiveSaving } from "../contract.ts";
import { type AttestationsState, runIn } from "./state.ts";
import { SAVING, WANTED } from "./tables.ts";

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export function archiveSavingNow(state: AttestationsState): ArchiveSaving {
  const last = state.row(sql`SELECT * FROM ${SAVING} ORDER BY turn DESC LIMIT 1`);
  return last === null
    ? { on: true, setBy: null, at: null }
    : { on: last.saves === 1, setBy: String(last.set_by) as Actor, at: String(last.at) as Instant };
}

/** Sets it, and, turned off, ends each arrival's save that the setting alone asked for, tried before or not, and one that
 *  a copy spares, which is then not owed should that copy go. One ended is owed no more when the setting is turned on
 *  again. */
export function setSaving(state: AttestationsState, tx: Transaction, by: Actor, on: boolean): ArchiveSaving {
  const at = state.instant();
  const [last] = runIn(tx, sql`SELECT MAX(turn) AS turn FROM ${SAVING}`);
  const kept = append(tx, SAVING, { turn: Number(last?.turn ?? 0) + 1, saves: on ? 1 : 0, set_by: by, at });
  if (!kept.ok) throw new TypeError(`attestations: the setting for archive saves was not kept (${kept.code})`);
  if (!on) endSavesOfSetting(tx, at);
  return { on, setBy: by, at };
}

/** Ends every save that the team's setting alone asked for. */
export function endSavesOfSetting(tx: Transaction, at: Instant): void {
  runIn(
    tx,
    sql`UPDATE ${WANTED} SET state = 'left', ended = ${at} WHERE kind = 'archive_save' AND because = 'setting' AND ended IS NULL`,
  );
}

// The feed of what is done to the stages of instances and to the flows they follow: a row written in the transaction of
// each act, at a position of its own, and read back in order. It names no item, no document and no member, and applies
// no sight; how an instance stands is never taken from it.
import type { Instant } from "@civicsmith/kernel-grammar";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Calendar, ProgressionKey, StageChanged, StagePosition } from "../contract.ts";
import { PAGE_MAX } from "./acts.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { CalendarState, runIn } from "./state.ts";
import { STAGE_CHANGE } from "./tables.ts";

/** How many positions one millisecond holds: more than are ever taken in one, so that no position runs ahead of the
 *  clock. */
const PER_MILLISECOND = 1000;

type InStage = Extract<StageChanged, { readonly stage: string }>;

/** Tells what the act of this transaction did, at the instant the act keeps: at that instant's position, or the one
 *  after the last where that is no less. */
export function tell(
  tx: Transaction,
  at: Instant,
  progression: string,
  done: Pick<InStage, "did" | "entity" | "stage"> | { readonly did: "declared" },
): void {
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${STAGE_CHANGE}`);
  const position = Math.max(Date.parse(at) * PER_MILLISECOND, Number(last?.position ?? 0) + 1);
  const { entity, stage } = done.did === "declared" ? { entity: null, stage: null } : done;
  must(append(tx, STAGE_CHANGE, { position, progression, entity, stage, did: done.did, at }), "what was done");
}

export function stagesChangedAfter(
  calendar: Calendar,
  after: StagePosition | null,
  limit: number,
): { readonly changes: readonly StageChanged[]; readonly next: StagePosition | null } {
  const most = Math.max(0, Math.min(Math.trunc(limit) || 0, PAGE_MAX));
  const changes = CalendarState.of(calendar)
    .serve()
    .rows(
      sql`SELECT position, progression, entity, stage, did, at FROM ${STAGE_CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`,
    )
    .map((row): StageChanged => {
      const position = Number(row.position) as StagePosition;
      const [progression, at] = [text(row.progression) as ProgressionKey, text(row.at) as Instant];
      const did = text(row.did) as StageChanged["did"];
      if (did === "declared") return { position, progression, did, entity: null, stage: null, at };
      return { position, progression, did, entity: text(row.entity) as EntityId, stage: text(row.stage), at };
    });
  return { changes, next: changes.at(-1)?.position ?? after };
}

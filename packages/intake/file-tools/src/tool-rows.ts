// The team's outside tools as their rows keep them: which are on, whose they are, and what is left of a month's budget.
import type { Handling, OfferedToolId, ToolKind } from "@civicsmith/fleet-file-scanner";
import type { AsData, OutsideTool, ToolId } from "@civicsmith/intake-file-safety";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { SecurityTool } from "../contract.ts";
import { runIn, type ToolsState } from "./state.ts";
import { SPENT, TOOL, USED } from "./tables.ts";
import { json, jsonOrNull, monthOf, numberOrNull, textOrNull } from "./values.ts";

export type ToolState = SecurityTool["state"];

export type ToolRow = {
  readonly tool: ToolId;
  readonly offered: OfferedToolId;
  readonly kinds: readonly ToolKind[];
  readonly region: string | null;
  readonly host: string | null;
  readonly settings: Readonly<Record<string, JsonValue>>;
  /** The id of each sealed credential, by the name the catalog gives it. */
  readonly secrets: Readonly<Record<string, string>>;
  readonly handling: AsData<Handling>;
  readonly seen: string;
  readonly maxBytes: number | null;
  readonly keeping: boolean;
  readonly everyFile: boolean;
  readonly budget: number;
  readonly addedBy: Actor;
  readonly added: Instant;
  readonly tested: SecurityTool["tested"];
  readonly state: ToolState;
  readonly stateSince: Instant;
  readonly troubles: number;
  readonly listDue: number | null;
  readonly sentTo: number | null;
  readonly sentTries: number;
  readonly sentDue: number | null;
};

const toolOf = (row: Row): ToolRow => ({
  tool: String(row.tool) as ToolId,
  offered: String(row.offered) as OfferedToolId,
  kinds: json(row.kinds),
  region: textOrNull(row.region),
  host: textOrNull(row.host),
  settings: json(row.settings),
  secrets: json(row.secrets),
  handling: json(row.handling),
  seen: String(row.seen),
  maxBytes: numberOrNull(row.max_bytes),
  keeping: Number(row.keeping) === 1,
  everyFile: Number(row.every_file) === 1,
  budget: Number(row.budget),
  addedBy: String(row.added_by) as Actor,
  added: String(row.added) as Instant,
  tested: jsonOrNull(row.tested),
  state: String(row.state) as ToolState,
  stateSince: String(row.state_since) as Instant,
  troubles: Number(row.troubles),
  listDue: numberOrNull(row.list_due),
  sentTo: numberOrNull(row.sent_to),
  sentTries: Number(row.sent_tries),
  sentDue: numberOrNull(row.sent_due),
});

export const toolRows = (state: ToolsState): readonly ToolRow[] =>
  state.rows(sql`SELECT * FROM ${TOOL} ORDER BY tool_no`).map(toolOf);

export function toolRow(state: ToolsState, tool: string): ToolRow | null {
  const row = state.row(sql`SELECT * FROM ${TOOL} WHERE tool = ${tool}`);
  return row === null ? null : toolOf(row);
}

/** The tools that are on, of a kind or, for `null`, of any. */
export const toolsOn = (state: ToolsState, kind: ToolKind | null): readonly ToolRow[] =>
  toolRows(state).filter((tool) => tool.state === "on" && (kind === null || tool.kinds.includes(kind)));

/** Whether what a tool is sent reaches an outside company: it does unless the tool is on the organization's own
 *  servers, the catalog's own code names no company as its recipient, and no other company works for its maker. */
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export function isOutsideCompany({ ownServers, recipient, subProcessors }: AsData<Handling>): boolean {
  const namesNoCompany = "code" in recipient && recipient.company === null;
  const namesNoOther = subProcessors === "not-stated" || subProcessors.length === 0;
  return !(ownServers && namesNoCompany && namesNoOther);
}

/** How many calls of a tool were made in the present month. */
export const callsMade = (state: ToolsState, { tool }: ToolRow): number =>
  Number(
    state.row(sql`SELECT calls FROM ${SPENT} WHERE tool = ${tool} AND month = ${monthOf(state.now())}`)?.calls ?? 0,
  );

export const isSpent = (state: ToolsState, tool: ToolRow): boolean => callsMade(state, tool) >= tool.budget;

/** A tool that is on, as file safety is told of it. */
export const outsideTool = (state: ToolsState, row: ToolRow): OutsideTool => ({
  tool: row.tool,
  offered: row.offered,
  handling: row.handling,
  kinds: row.kinds,
  maxBytes: row.maxBytes,
  everyFile: row.everyFile,
  outsideCompany: isOutsideCompany(row.handling),
  spent: isSpent(state, row),
});

/** When the present month's budget was spent, or `null`. */
export const spentAt = (state: ToolsState, { tool }: ToolRow): Instant | null =>
  textOrNull(
    state.row(sql`SELECT spent_at FROM ${SPENT} WHERE tool = ${tool} AND month = ${monthOf(state.now())}`)?.spent_at,
  );

/** Counts a call of a tool against its budget, before it is made. */
export function spend(state: ToolsState, tx: Transaction, { tool, budget }: ToolRow, document: string): void {
  const month = monthOf(state.now());
  const [now] = runIn(
    tx,
    sql`INSERT INTO ${SPENT} (tool, month, calls) VALUES (${tool}, ${month}, 1) ON CONFLICT (tool, month) DO UPDATE SET calls = calls + 1 RETURNING calls`,
  );
  if (Number(now?.calls) === budget)
    runIn(tx, sql`UPDATE ${SPENT} SET spent_at = ${state.instant()} WHERE tool = ${tool} AND month = ${month}`);
  runIn(
    tx,
    sql`INSERT INTO ${USED} (tool, month, document, calls) VALUES (${tool}, ${month}, ${document}, 1) ON CONFLICT (tool, month, document) DO UPDATE SET calls = calls + 1`,
  );
}

/** Puts a tool into a state; one it is in already is left as it is. `on` ends its trouble. */
export function setToolState(state: ToolsState, tx: Transaction, tool: ToolId, to: ToolState): void {
  const isTrouble = to !== "on" && to !== "untested" ? 1 : 0;
  runIn(
    tx,
    sql`UPDATE ${TOOL} SET state = ${to}, state_since = ${state.instant()}, troubles = troubles + ${isTrouble} WHERE tool = ${tool} AND state <> ${to}`,
  );
}

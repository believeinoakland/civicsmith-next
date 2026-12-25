// The slot for the outside tools, and all that leaves this package through it. `intake/file-tools` fills it, and is told
// here what it asks of this package.
import type { ToolCall, ToolKind } from "@civicsmith/fleet-file-scanner";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isHeld } from "./files.ts";
import { accept, refuse } from "./outcome.ts";
import { FIGURES_KEPT_MS, type OwnFigure, runIn, SafetyState } from "./state.ts";
import { ADDRESS, COUNT, FILE } from "./tables.ts";
import { HOUR, msOf } from "./values.ts";

/** That a tool was sent nothing, and why. */
export type NotSentAs = { readonly sent: false; readonly why: C.NotSent };

/** Any answer of the scanner's client. */
type Answering = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Has a tool sent a document's file, or an address it was fetched from. `asReceiver` says that whoever asked is the one
 *  who may have the document sent to an outside company. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export const sendTo = <A extends Answering>(
  state: SafetyState,
  ctx: CallContext,
  tool: string,
  document: Id<string>,
  asReceiver: boolean,
  request: (tool: ToolCall) => Promise<A>,
  sends: "file" | "address" = "file",
) => state.tools.send(ctx, { tool, document, isHeld: () => isHeld(state, document), sends, asReceiver }, request);

/** Whether a tool of a kind, or of any for `null`, is on, or that one where it is named. */
export const isOn = (state: SafetyState, kind: ToolKind | null, offered?: string): boolean =>
  state.tools.on(kind).some((tool) => offered === undefined || tool.offered === offered);

export const registerOutsideTools: typeof C.registerOutsideTools = (safety, tools) => {
  const { slots } = SafetyState.of(safety);
  if (slots.tools !== null) return refuse("outside_tools_registered");
  slots.tools = tools;
  return accept(true);
};

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export const lookUpAgain: typeof C.lookUpAgain = (safety, open) => {
  const state = SafetyState.of(safety);
  const tx = joinTransaction(open, state.given.store);
  const on = state.tools.on("web-reputation").map(({ tool }) => String(tool));
  for (const { tool } of runIn(tx, sql`SELECT DISTINCT tool FROM ${ADDRESS}`))
    if (!on.includes(String(tool))) runIn(tx, sql`DELETE FROM ${ADDRESS} WHERE tool = ${String(tool)}`);
  runIn(tx, sql`UPDATE ${FILE} SET look_due = ${state.now()} WHERE is_a = 'document' AND look_due IS NOT NULL`);
};

export const armFileSafety: typeof C.armFileSafety = (safety) => SafetyState.of(safety).arm();

// ---- the figures of each whole hour ----

const OWN: Readonly<Record<OwnFigure, true>> = {
  files_scanned: true,
  files_found: true,
  holds_placed: true,
  holds_released: true,
  deeper_checks: true,
  sandbox_submissions: true,
  safe_views: true,
  safe_copies: true,
  reputation_listed: true,
};

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const figuresOf: typeof C.figuresOf = (safety, hour) => {
  const state = SafetyState.of(safety);
  const from = msOf(hour);
  const ended = from + HOUR;
  if (from % HOUR !== 0 || ended > state.now() || ended <= state.now() - FIGURES_KEPT_MS) return null;
  const counted = new Map(
    state
      .rows(sql`SELECT kind, figure FROM ${COUNT} WHERE hour = ${from}`)
      .map(({ kind, figure }) => [String(kind), Number(figure)]),
  );
  return Object.fromEntries(Object.keys(OWN).map((kind) => [kind, counted.get(kind) ?? 0]));
};

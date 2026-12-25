// Which outside tools a member's ask would send a file to now, and why none would.
import type { ToolKind } from "@civicsmith/fleet-file-scanner";
import { type MayOpen, whoMayOpen } from "@civicsmith/intake-withholding";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { NoTool, ToolAsked, ToolsAsked } from "../contract.ts";
import { type FileRow, ownSession } from "./files.ts";
import type { SafetyState } from "./state.ts";
import { isOutsideCompany, isSpent, type ToolRow, toolsOn } from "./tool-rows.ts";

/** The kinds a deeper check asks, and the kind that rebuilds a copy. */
export const CHECKING: readonly ToolKind[] = ["scan", "sandbox"];
export const REBUILDING: readonly ToolKind[] = ["rebuild"];

const asAsked = ({ tool, offered, handling }: ToolRow): ToolAsked => ({ tool, offered, handling });

/** The tools on of the kinds given, each with why it would be passed over for the file, `null` for none. */
export const toolsFor = (
  state: SafetyState,
  { bytes }: FileRow,
  kinds: readonly ToolKind[],
): readonly { readonly tool: ToolRow; readonly why: Exclude<NoTool, "no_tool_on"> | null }[] => {
  const on = kinds.flatMap((kind) => toolsOn(state, kind));
  return on
    .filter((tool, at) => on.findIndex((one) => one.tool === tool.tool) === at)
    .map((tool) => ({
      tool,
      why: isSpent(state, tool)
        ? "budget_spent"
        : tool.maxBytes !== null && bytes > tool.maxBytes
          ? "over_tools_size"
          : null,
    }));
};

/** Who may open the file's document to the team, as the call is to be told; `null` where it is open. */
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export function mayOpen(state: SafetyState, ctx: CallContext, { document }: FileRow): MayOpen | null {
  const may = whoMayOpen(state.given.withholding, ctx, document);
  if (!may.ok) return { caller: false, ask: "nobody" };
  return may.value === null ? null : { ...may.value, caller: may.value.caller && ownSession(state, ctx) };
}

export function toolsAsked(state: SafetyState, ctx: CallContext, row: FileRow, kinds: readonly ToolKind[]): ToolsAsked {
  const on = toolsFor(state, row, kinds);
  const would = on.filter(({ why }) => why === null).map(({ tool }) => tool);
  if (would.length === 0) {
    const why =
      on.length === 0
        ? "no_tool_on"
        : on.every((one) => one.why === "budget_spent")
          ? "budget_spent"
          : "over_tools_size";
    return { tools: null, why, askInstead: null };
  }
  const may = mayOpen(state, ctx, row);
  const isKept = (tool: ToolRow) => may !== null && !may.caller && isOutsideCompany(tool.handling);
  const [first, ...rest] = would.filter((tool) => !isKept(tool)).map(asAsked);
  const askInstead = may !== null && would.some(isKept) ? may.ask : null;
  return first === undefined
    ? { tools: null, why: "not_the_receiver", askInstead }
    : { tools: [first, ...rest], askInstead };
}

/** Whether the tools given are those the caller's ask would use now. */
export function areThose(given: readonly string[], { tools }: ToolsAsked): boolean {
  const now = new Set<string>((tools ?? []).map(({ tool }) => tool));
  return new Set(given).size === now.size && given.every((tool) => now.has(tool));
}

/** Whether one of the tools given is an outside company's that the caller may not have the file sent to. */
export function isNotTheirs(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  given: readonly string[],
  kinds: readonly ToolKind[],
): boolean {
  const may = mayOpen(state, ctx, row);
  if (may === null || may.caller) return false;
  return toolsFor(state, row, kinds).some(({ tool }) => given.includes(tool.tool) && isOutsideCompany(tool.handling));
}

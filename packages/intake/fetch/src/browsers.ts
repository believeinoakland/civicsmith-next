// Each member's own browser identification, as their latest call here carried it, for the fetches made for them while
// they are away. Nothing composes one, and no item answers it.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { Fetching } from "../contract.ts";
import { FetchState } from "./state.ts";
import { BROWSER } from "./tables.ts";

export const keepBrowser = (fetching: Fetching, ctx: CallContext): void => keepBrowserOf(FetchState.of(fetching), ctx);

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export function keepBrowserOf(state: FetchState, ctx: CallContext): void {
  if (ctx.class !== "interface" || ctx.session === null) return;
  const { caller, browser } = ctx;
  const kept = state.row(sql`SELECT identification FROM ${BROWSER} WHERE member = ${caller}`);
  if (kept !== null && kept.identification === browser) return;
  state.put(
    sql`INSERT INTO ${BROWSER} (member, identification, read_at) VALUES (${caller}, ${browser}, ${state.instant()}) ON CONFLICT (member) DO UPDATE SET identification = excluded.identification, read_at = excluded.read_at`,
    caller,
  );
}

/** What a fetch for the member presents as: their browser's identification as this very call carried it where the call
 *  is their own, and else as last kept; `null` within it for a browser that presents none, and `null` where theirs has
 *  never been read. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export function presentingAs(
  state: FetchState,
  ctx: CallContext,
  member: Actor,
): { readonly identification: string | null } | null {
  if (ctx.class === "interface" && ctx.caller === member) return { identification: ctx.browser };
  const kept = state.row(sql`SELECT identification FROM ${BROWSER} WHERE member = ${member}`);
  if (kept === null) return null;
  return { identification: kept.identification === null ? null : String(kept.identification) };
}

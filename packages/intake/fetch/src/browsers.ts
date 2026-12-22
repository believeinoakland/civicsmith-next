// Each member's own browser identification and the hints it sends beside it, as their latest call here carried them, for
// the fetches made for them while they are away. Nothing composes one, and no item answers it.
import type { Presenting } from "@civicsmith/fleet-browser";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { Fetching, Header } from "../contract.ts";
import { FetchState } from "./state.ts";
import { BROWSER } from "./tables.ts";

export const keepBrowser = (fetching: Fetching, ctx: CallContext): void => keepBrowserOf(FetchState.of(fetching), ctx);

/** What the browser of the member calling presents, as this very call carried it. */
export const presentedIn = ({ browser, browserHints }: CallContext): Presenting => ({
  identification: browser,
  hints: browserHints,
});

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export function keepBrowserOf(state: FetchState, ctx: CallContext): void {
  if (ctx.class !== "interface" || ctx.session === null) return;
  const { caller } = ctx;
  const { identification, hints } = presentedIn(ctx);
  const kept = state.row(sql`SELECT identification, hints FROM ${BROWSER} WHERE member = ${caller}`);
  const written = JSON.stringify(hints);
  if (kept !== null && kept.identification === identification && kept.hints === written) return;
  state.put(
    sql`INSERT INTO ${BROWSER} (member, identification, hints, read_at) VALUES (${caller}, ${identification}, ${written}, ${state.instant()}) ON CONFLICT (member) DO UPDATE SET identification = excluded.identification, hints = excluded.hints, read_at = excluded.read_at`,
    caller,
  );
}

/** What a fetch for the member presents as: their browser as this very call carried it where the call is their own, and
 *  else as last kept; `null` where theirs has never been read. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export function presentingAs(state: FetchState, ctx: CallContext, member: Actor): Presenting | null {
  if (ctx.class === "interface" && ctx.caller === member) return presentedIn(ctx);
  const kept = state.row(sql`SELECT identification, hints FROM ${BROWSER} WHERE member = ${member}`);
  if (kept === null) return null;
  return {
    identification: kept.identification === null ? null : String(kept.identification),
    hints: JSON.parse(String(kept.hints)) as readonly Header[],
  };
}

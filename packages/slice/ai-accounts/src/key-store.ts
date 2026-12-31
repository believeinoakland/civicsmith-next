// The team's own way to its gateway's key store: the keyholder's lasting key to the team's Cloudflare account. An
// administrator begins the giving of one here and may have it forgotten. The keyholder alone has the key and says how it
// stands: nothing of that is kept here, but who began or ended it and when.
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { instantOf } from "./instants.ts";
import { accept, refuse } from "./outcome.ts";
import { keyholderOf } from "./outside.ts";
import { isActiveSession, isSession, notAdministrator, ownersNow, TEAM } from "./owners.ts";
import { putChange } from "./settings.ts";
import type { AiState } from "./state.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
type Admin = NotASession | NotAnAdministrator;

/** The code that refuses whoever may not set the team's key store now, or `null`: a member deactivated since their
 *  session began may not. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
const notNow = (state: AiState, ctx: CallContext): Admin | null =>
  isActiveSession(state, ctx) ? notAdministrator(ctx) : "not_a_session";

const instant = (given: string) => instantOf(Date.parse(given));

/** How the key stands, by the keyholder's word. */
async function standing(state: AiState): Promise<C.KeyStoreStanding> {
  const its = await keyholderOf(state).lastingKey();
  if (!its.ok)
    return { state: its.code === "keyholder-absent" || its.code === "not-installed" ? "not_installed" : "not_told" };
  switch (its.state) {
    case "no-gateway":
      return { state: "no_gateway" };
    case "none":
      return { state: "none" };
    case "held": {
      const { name, since, endsAt, gateways } = its;
      return {
        ...{ state: "held", name, gateways, since: instant(since) },
        endsAt: endsAt === null ? null : instant(endsAt),
      };
    }
    case "ended":
      return { state: "ended", name: its.name, why: its.why };
  }
}

// canon:a77h97 — AI providers
export async function teamsKeyStore(state: AiState, ctx: CallContext): Answer<C.TeamsKeyStore, NotASession> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const now = await standing(state);
  return accept({ standing: now, decide: ownersNow(state, TEAM) });
}

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function beginKeyStore(
  state: AiState,
  ctx: CallContext,
): Answer<C.KeyStoreBegun, Admin | C.KeyStoreNotInstalled | C.KeyStoreUnavailable> {
  const no = notNow(state, ctx);
  if (no !== null) return refuse(no);
  const begun = await keyholderOf(state).beginLastingKey();
  if (!begun.ok) {
    const isMissing = ["store-not-installed", "keyholder-absent", "not-installed"].includes(begun.code);
    return refuse(isMissing ? "key_store_not_installed" : "key_store_unavailable");
  }
  const still = notNow(state, ctx);
  if (still !== null) return refuse(still);
  state.write(ctx.caller, (put) => putChange(state, put, TEAM, ctx.caller, "key_store_begun", null, {}));
  const { pages, gateway, name, give: form, lapsesAt } = begun;
  return accept({ pages, gateway, name, give: { form, lapses: instant(lapsesAt) } });
}

export async function removeKeyStore(
  state: AiState,
  ctx: CallContext,
): Answer<C.KeyStoreStanding, Admin | C.KeyStoreUnavailable> {
  const no = notNow(state, ctx);
  if (no !== null) return refuse(no);
  const dropped = await keyholderOf(state).dropLastingKey();
  if (!dropped.ok) return refuse("key_store_unavailable");
  // Written though the member's place changed meanwhile: it was done, and by them.
  state.write(ctx.caller, (put) => putChange(state, put, TEAM, ctx.caller, "key_store_removed", null, {}));
  return accept(await standing(state));
}

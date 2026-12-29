// What an account presents for one call, and by which of its connectings.
import type { ProviderId } from "@civicsmith/fleet-keyholder";
import type { ProgramId } from "@civicsmith/fleet-provider-programs";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { AccountsHeld, WorkToPay } from "../contract.ts";
import { type Account, liveAccount } from "./account.ts";
import { isLentFor, loanTo } from "./loans.ts";
import { openingDue } from "./openings.ts";
import { accept, refuse } from "./outcome.ts";
import { openSignIn, secretId } from "./outside.ts";
import type { AiState } from "./state.ts";

type For = Pick<WorkToPay, "member" | "project" | "use">;

/** The account and what opens its sign-in for the work, `null` where nothing does; or `null` where it can't pay for
 *  it: a member's own serves another's work by a loan, and by what was sealed for that. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:g9d4dd — A member's own subscription serves only that member
function serving(
  state: AiState,
  id: C.AiAccountId,
  work: For,
): { readonly held: Account; readonly secret: string | null } | null {
  const held = liveAccount(state, id);
  if (held === null) return null;
  if (!isLentFor(held, work)) return { held, secret: held.secret };
  return work.project === null || loanTo(state, held, work.project) === null ? null : { held, secret: held.loanSecret };
}

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export async function presents(
  state: AiState,
  ctx: CallContext,
  id: C.AiAccountId,
  work: For,
): ReturnType<AccountsHeld["presents"]> {
  const first = serving(state, id, work);
  if (first === null) return refuse("account_absent");
  const { held, secret } = first;
  if (secret === null || !isConnected(held)) return presented(state, held, work, null);
  const opened = await openSignIn(state, ctx, secretId(secret));
  // What opened may have been sealed anew meanwhile, or belong to an earlier connecting.
  const now = serving(state, id, work);
  if (now === null) return refuse("account_absent");
  if (now.held.generation !== held.generation || now.secret !== secret) return presents(state, ctx, id, work);
  if (!opened.ok)
    switch (opened.code) {
      case "seal_key_missing":
      case "secret_unreadable":
        return refuse(opened.code);
      case "not_the_calls":
        return refuse("account_absent");
      case "gone":
        return refuse("not_connected");
    }
  const { value: ref } = opened;
  return presented(state, now.held, work, { reveal: () => ref });
}

const isConnected = ({ connection }: Account): boolean => connection === "held" || connection === "not_needed";

/** What a call goes out with, and which connecting of the account that is, so that what comes of it is taken of what the
 *  provider was shown: the account may be connected again while the call is out. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function presented(state: AiState, held: Account, { use }: For, signIn: C.OpenedSignIn | null) {
  const by = isConnected(held) ? presentedBy(held, signIn) : null;
  if (by === null) return refuse("not_connected");
  return accept({ presents: by, connecting: held.generation, opening: openingDue(state, held, use) });
}

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
function presentedBy(held: Account, signIn: C.OpenedSignIn | null): C.CallCredential | null {
  const { place, route, connectionName, federated, reference } = held;
  if (signIn !== null) return route === null ? null : { by: "program", program: route as ProgramId, signIn };
  if (place !== null) return { by: "gateway", place };
  if (connectionName !== null && route !== null)
    return { by: "keyholder", provider: route as ProviderId, connection: connectionName };
  if (federated !== null) return { by: "federated", name: federated };
  if (reference !== null) return { by: "reference", reference };
  return held.connection === "not_needed" ? { by: "built_in" } : null;
}

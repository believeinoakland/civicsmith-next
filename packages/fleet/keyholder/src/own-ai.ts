// What the account's gateway is told of an AI that the team brings: a custom provider, which belongs to the whole
// account. It is described at https://developers.cloudflare.com/ai-gateway/configuration/custom-providers/ and in the
// reference of `ai-gateway/custom-providers`. None of it was tried with a credential.

import type {
  GatewayChanged,
  GatewayCode,
  GatewayNotGranted,
  GatewayProvider,
  OwnAiName,
  Refused,
} from "../contract.ts";
import { type At, accountOf, cloudflare, isRefusal } from "./cloudflare.ts";
import type { Outside } from "./deps.ts";

/** What a status that is no success means. Cloudflare's pages name the permission that each request takes, and not the
 *  status that refuses a credential without it: 403 is taken for that one, and any other refusal for another cause. By
 *  a 404 they mean a provider that isn't there or that the credential has no access to: of one that `stands`, the last. */
function codeOf(status: number | null, stands = false): GatewayNotGranted | GatewayCode {
  if (status === 403 || (status === 404 && stands)) return "gateway-not-granted";
  return isRefusal(status) ? "gateway-refused" : "gateway-unavailable";
}

const { ask, listed, removed } = cloudflare((status) => codeOf(status));
const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

const providersOf = (at: At): string => `${accountOf(at)}/ai-gateway/custom-providers`;
/** What stands under a name. Cloudflare's search takes a part of an id, a name or a slug, so each found is compared. */
const standing = (outside: Outside, at: At, name: OwnAiName) =>
  listed(outside, at, `${providersOf(at)}?search=${name}`, ({ slug }) => slug === name);

/** Tells the gateway of `address` by its scheme and host. It asks for the making first and once, so nothing is made
 *  later than that one request is waited for. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function tellOwnAi(outside: Outside, at: At, name: OwnAiName, address: string) {
  const { origin } = new URL(address);
  // Without `enable` Cloudflare makes it turned off. The name it is shown by is the slug too, which is sure to be free.
  const body = { name, slug: name, base_url: origin, enable: true };
  const made = await ask(outside, at, "POST", providersOf(at), { body, nullAt: 409 });
  if (!made.ok) return made;
  if (made.value === null) {
    const found = await standing(outside, at, name);
    if (!found.ok) return found;
    const [there] = found.value;
    // Said to be taken, and not in the list: asked again, it is one or the other.
    if (there === undefined) return refused<GatewayCode>("gateway-unavailable");
    const { base_url: base, enable } = there;
    if (typeof base !== "string" || typeof enable !== "boolean") return refused<GatewayCode>("gateway-unavailable");
    // Parsed, since Cloudflare doesn't say that an address comes back written as it was sent.
    if (!enable || URL.parse(base)?.href !== `${origin}/`) return refused<GatewayChanged>("gateway-changed");
  }
  return { ok: true, gateway: `custom-${name}` as GatewayProvider } as const;
}

/** Takes away what stands under a name, by the id found there. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function forgetOwnAi(outside: Outside, at: At, name: OwnAiName) {
  const found = await standing(outside, at, name);
  if (!found.ok) return found;
  let isSure = true;
  for (const { id } of found.value) {
    const gone = await removed(outside, at, providersOf(at), id);
    if (!gone.ok) return gone;
    if (gone.value === null) isSure = false;
  }
  if (isSure) return { ok: true } as const;
  // Cloudflare answers alike for one that is gone already and one the credential has no access to.
  const left = await standing(outside, at, name);
  if (!left.ok) return left;
  return left.value.length === 0 ? ({ ok: true } as const) : refused(codeOf(404, true));
}

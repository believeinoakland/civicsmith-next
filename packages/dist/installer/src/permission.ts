// The permission: what is asked for, the sign-in at Cloudflare by which it is had, and giving it back.
import type { Begun, Ended, InstallerBuild, InstallerReach, PermissionAsked, PermissionMissed } from "../contract.ts";
import { Permission, SIGN_IN } from "./cloudflare/call.ts";
import { brought, cleared, kept, SIGNING_IN_SECONDS } from "./cookies.ts";
import { INSTALLER_PATHS } from "./paths.ts";
import { base64url } from "./read.ts";

/** By Cloudflare's own names for them, as its program `wrangler` 4.177.0 lists them. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export const PERMISSIONS: readonly PermissionAsked[] = Object.freeze([
  { permission: "account-settings.read", why: "account", required: true },
  { permission: "workers-scripts.write", why: "programs", required: true },
  { permission: "workers-r2.write", why: "files", required: true },
  { permission: "containers.write", why: "containers", required: true },
  { permission: "aig.write", why: "gateways", required: false },
  { permission: "account-logs.read", why: "logs", required: false },
]);

type Signing = Pick<InstallerBuild, "client" | "address">;

const digestOf = async (text: string): Promise<string> =>
  base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));

/** The permission that a request brought, or `null`. */
export function held(request: Request): Permission | null {
  const cookie = brought(request, "permission");
  return cookie === null ? null : Permission.ofCookie(cookie);
}

// ---- asking ----

/** What the proof's cookie holds: what the permission was asked for, when, and two texts drawn for this one sign-in.
 *  Cloudflare sends `state` back, and is told of `proof` only its digest, until the permission is had by it. */
type SigningIn = {
  readonly for: Begun["for"];
  readonly since: number;
  readonly state: string;
  readonly proof: string;
};
const written = ({ for: what, since, state, proof }: SigningIn): string => [what, since, state, proof].join(".");
function signingIn(request: Request): SigningIn | null {
  const parts = /^(install|update|remove)\.(\d+)\.([\w-]+)\.([\w-]+)$/.exec(brought(request, "signing_in") ?? "");
  const [, what, since, state, proof] = parts ?? [];
  if (what !== "install" && what !== "update" && what !== "remove") return null;
  return state === undefined || proof === undefined ? null : { for: what, since: Number(since), state, proof };
}

/** Takes what the permission is for, and answers the address of Cloudflare's page where it is asked, with the cookies
 *  to set. One still held is given back, since what comes takes its place. */
// canon:c08514 — No credential travels in a URL
// canon:zadfe4 — The installer never asks the founder for a token or an account id
export async function begin(
  { client, address }: Signing,
  reach: InstallerReach,
  request: Request,
  { for: what }: Begun,
): Promise<{ readonly address: string; readonly cookies: readonly string[] }> {
  await held(request)?.giveBack(reach, client, true);
  const [state, proof] = [base64url(reach.random(16)), base64url(reach.random(32))];
  const asked = new URLSearchParams({
    response_type: "code",
    client_id: client,
    redirect_uri: `${address}${INSTALLER_PATHS.callback}`,
    scope: PERMISSIONS.map(({ permission }) => permission).join(" "),
    state,
    code_challenge: await digestOf(proof),
    code_challenge_method: "S256",
  });
  const cookie = kept("signing_in", written({ for: what, since: reach.now(), state, proof }));
  const cookies = [cookie, cleared("permission")].filter((one) => one !== null);
  return { address: `${SIGN_IN}/auth?${asked}`, cookies };
}

/** Takes the request by which Cloudflare sent the browser back, and answers where the browser is sent on, with the
 *  cookies to set: the permission's where it was given. The code in that request's address is good once, and only with
 *  the proof, and the address it is sent on to has neither. */
// canon:c08514 — No credential travels in a URL
export async function returned(
  { client, address }: Signing,
  reach: InstallerReach,
  request: Request,
): Promise<{ readonly to: string; readonly cookies: readonly string[] }> {
  const begun = signingIn(request);
  const page = begun?.for === "update" ? INSTALLER_PATHS.update : INSTALLER_PATHS.install;
  const missed = (why: PermissionMissed) => ({ to: `${page}?permission=${why}`, cookies: [cleared("signing_in")] });
  const said = new URL(request.url).searchParams;
  // Another site can send a browser here too: without this browser's own text, nothing that it says is taken.
  if (begun === null || said.get("state") !== begun.state) return missed("failed");
  if (said.get("error") === "access_denied") return missed("declined");
  const code = said.get("code");
  if (code === null || reach.now() - begun.since > SIGNING_IN_SECONDS * 1_000) return missed("failed");
  const callback = `${address}${INSTALLER_PATHS.callback}`;
  const permission = await Permission.had(reach, { client, code, proof: begun.proof, callback }, PERMISSIONS);
  if (permission === null) return missed("failed");
  const cookie = kept("permission", permission.toCookie());
  if (cookie === null) {
    // No browser would keep it, so nobody could use it.
    await permission.giveBack(reach, client);
    return missed("failed");
  }
  return { to: page, cookies: [cleared("signing_in"), cookie] };
}

// ---- giving it back ----

/** Gives the permission back, and has the browser forget it whether Cloudflare took it or not, with the credential of
 *  the work's own. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export async function end(
  { client }: Signing,
  reach: InstallerReach,
  request: Request,
): Promise<{ readonly value: Ended; readonly cookies: readonly string[] }> {
  const givenBack = (await held(request)?.giveBack(reach, client)) ?? false;
  return { value: { givenBack }, cookies: [cleared("permission"), cleared("work")] };
}

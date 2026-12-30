// The account's own registry of images: leave to read and to write there, which Cloudflare gives for minutes, and what
// stands there.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { InstallerReach } from "../../contract.ts";
import type { Leave } from "../../maker/wire.ts";
import type { Asks } from "../check/there.ts";
import { at, type Failed, type Said, UNREAD } from "../cloudflare/call.ts";
import { type Answer, askOutside, type How } from "../outside.ts";
import { isFields, jsonIn, textIn } from "../read.ts";

export const REGISTRY = "registry.cloudflare.com";
/** For how many minutes leave is asked for, and the name it goes by where Cloudflare states none. */
const [MINUTES, USER] = [15, "v1"];
const MANIFESTS = [
  "application/vnd.oci.image.manifest.v1+json",
  "application/vnd.docker.distribution.manifest.v2+json",
].join(", ");

const AWAY: Failed = Object.freeze({ ok: false, why: "away", status: null, code: null, said: null });

/** Has leave for the account's registry, for as short as is needed. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export async function leaveFor(
  { permission, reach, account }: Asks,
  permissions: readonly ("pull" | "push")[],
): Promise<Said<Leave>> {
  const said = await permission.ask(reach, at`/accounts/${account}/containers/registries/${REGISTRY}/credentials`, {
    ...{ method: "POST", body: { expiration_minutes: MINUTES, permissions }, again: true },
  });
  if (!said.ok) return said;
  const { username, password } = isFields(said.value) ? said.value : {};
  if (typeof password !== "string" || password === "") return UNREAD;
  return { ok: true, value: { registry: REGISTRY, user: textIn(username) ?? USER, password } };
}

/** How often a question that got no answer is asked, and how long is waited in between, in milliseconds. */
const [TRIES, AGAIN] = [3, 2_000];

async function asked(
  reach: InstallerReach,
  { user, password }: Leave,
  path: string,
  how: How = {},
): Promise<Said<Answer>> {
  const headers = { ...how.headers, authorization: `Basic ${btoa(`${user}:${password}`)}` };
  for (let tried = 1; ; tried += 1) {
    const answer = await askOutside(reach, `https://${REGISTRY}${path}`, { ...how, headers });
    if (answer !== null && answer.status !== 429 && answer.status < 500) return { ok: true, value: answer };
    if (tried === TRIES) return AWAY;
    await reach.wait(AGAIN);
  }
}

/** The registry's no to what the account's own leave was for. */
const refused = ({ status }: Answer): Failed => ({ ok: false, why: "refused", status, code: null, said: null });

/** The digest of the image that a name and a tag lead to, or `null` where there is none. It is worked out from what the
 *  registry has, and not believed. */
export async function digestThere({ reach, account }: Asks, leave: Leave, name: string, tag: string) {
  const said = await asked(reach, leave, at`/v2/${account}/${name}/manifests/${tag}`, {
    headers: { accept: MANIFESTS },
  });
  if (!said.ok) return said;
  const { status, text } = said.value;
  if (status === 404) return { ok: true, value: null } as const;
  if (status !== 200 || text === "") return refused(said.value);
  return { ok: true, value: `sha256:${sha256(new TextEncoder().encode(text))}` } as const;
}

const CATALOG = "/v2/_catalog";

/** Where the next page of the registry's list is, `null` for no more, and `undefined` where it says that there is one and
 *  not where. Of its address the question alone is taken, and the tags are asked for again. */
function nextOf(link: string | null): string | null | undefined {
  if (link === null) return null;
  const [, to] = /<([^>]+)>[^<,]*;\s*rel\s*=\s*"?next\b/i.exec(link) ?? [];
  if (to === undefined) return /\bnext\b/i.test(link) ? undefined : null;
  const next = URL.parse(to, `https://${REGISTRY}${CATALOG}`);
  if (next?.host !== REGISTRY || next.search === "") return undefined;
  next.searchParams.set("tags", "true");
  return `${CATALOG}${next.search}`;
}

/** The most pages of the registry's list that are read. */
const PAGES_MOST = 100;

/** Every image of the account, by its name there, with its tags. One that has no tag any more is gone. */
export async function imagesThere(
  { reach, account }: Asks,
  leave: Leave,
): Promise<Said<ReadonlyMap<string, readonly string[]>>> {
  const all = new Map<string, readonly string[]>();
  let path: string | null | undefined = `${CATALOG}?tags=true`;
  for (let page = 0; page < PAGES_MOST; page += 1) {
    const said: Said<Answer> = await asked(reach, leave, path);
    if (!said.ok) return said;
    if (said.value.status !== 200) return refused(said.value);
    const told = jsonIn(said.value.text);
    const repositories = isFields(told) ? told["repositories"] : undefined;
    // No list is no empty one.
    if (!isFields(repositories)) return UNREAD;
    for (const [written, tags] of Object.entries(repositories)) {
      const name = written.replace(/^\/+/, "");
      if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) return UNREAD;
      const own = name.startsWith(`${account}/`) ? name.slice(account.length + 1) : name;
      if (tags.length > 0) all.set(own, [...(all.get(own) ?? []), ...tags]);
    }
    path = nextOf(said.value.link);
    if (path === null) return { ok: true, value: all };
    if (path === undefined) return UNREAD;
  }
  return UNREAD;
}

/** Takes an image away with every tag of it, and has the registry let go of what no image needs any more. */
export async function imageGone(asks: Asks, leave: Leave, name: string): Promise<Said<null>> {
  const there = await imagesThere(asks, leave);
  if (!there.ok) return there;
  for (const tag of there.value.get(name) ?? []) {
    const said = await asked(asks.reach, leave, at`/v2/${asks.account}/${name}/manifests/${tag}`, {
      ...{ method: "DELETE", headers: { accept: MANIFESTS } },
    });
    if (!said.ok) return said;
    const { status } = said.value;
    if (status >= 300 && status !== 404) return refused(said.value);
  }
  // The image is gone whether or not this is done: the next one has it done too.
  await asked(asks.reach, leave, "/v2/gc/layers", { method: "PUT", headers: { "content-type": "application/json" } });
  return { ok: true, value: null };
}

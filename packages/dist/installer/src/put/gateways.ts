// The two AI gateways, and what the account's gateway is told of the AI providers it doesn't know by itself.
import type { GatewaySettings } from "@civicsmith/dist-bundler";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { at, type Said, UNREAD } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { type Fields, isFields, textIn } from "../read.ts";
import { differs, type Ended, FINISHED, taken } from "../work/ends.ts";
import type { Work } from "../work/work.ts";

type Gateway = GatewaySettings & { readonly id: string };

const gatewaysOf = ({ plan, programs }: Work): readonly Gateway[] =>
  programs.flatMap(({ gateways }) =>
    gateways.map((one) => ({ ...one, id: nameOf(plan.name, one.gateway === "ai_gateway" ? "ai" : "search") })),
  );

const isSet = (there: Fields, { settings }: Gateway): boolean =>
  Object.entries(settings).every(([name, value]) => there[name] === value);

/** What a gateway says of itself and an update doesn't take, and its store, which stays where it isn't said. All else is
 *  a setting, one that this build doesn't know among them: it is sent back as it stands, since Cloudflare says of the
 *  store and of `authentication` alone that one left out stays. Should Cloudflare not take it back, nothing is changed
 *  and the work says so, where a setting left out would be lost without a word.
 *  https://developers.cloudflare.com/api/ai-gateway/gateways/methods/get/ and .../methods/update/ ; the account's two ids
 *  that page no longer has, and Cloudflare's own client does (npm `cloudflare` 4.5.0, `AIGatewayGetResponse`). */
const NOT_SET: ReadonlySet<string> = new Set([
  ...["account_id", "account_tag", "id", "internal_id", "created_at", "modified_at", "is_default", "store_id"],
  ...["secret_name_format", "secret_name_prefix", "fedramp_level", "fedramp_mode"],
]);

/** What stands in an answer, which was read as JSON. */
const isThere = (value: unknown): value is JsonValue => value !== undefined;
const heldIn = (there: Fields): Readonly<Record<string, JsonValue>> =>
  Object.fromEntries(
    Object.entries(there).flatMap(([name, value]): [string, JsonValue][] =>
      !NOT_SET.has(name) && isThere(value) ? [[name, value]] : [],
    ),
  );

/** The settings whose texts are nobody's secret. */
const OPEN: ReadonlySet<string> = new Set([
  ...["dlp", "guardrails", "log_management_strategy", "logpush_public_key", "rate_limiting_technique"],
  ...["retry_backoff", "spend_limits", "workers_ai_billing_mode"],
]);
const textsIn = (value: JsonValue): readonly string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "object" && value !== null
      ? Object.values(value).flatMap(textsIn)
      : [];
/** What may be secret in the settings held: what the team has its gateway present to others, addresses among it, and
 *  every text of a setting that this build doesn't know. */
const secretsIn = (held: Readonly<Record<string, JsonValue>>): readonly string[] =>
  Object.entries(held)
    .flatMap(([name, value]) => (OPEN.has(name) ? [] : textsIn(value)))
    .filter((text) => text !== "");

/** Sets a gateway as the release says, and leaves every other setting of it as the team has it. It is read just before,
 *  so that a setting the team changed meanwhile isn't undone. */
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
async function set({ permission, reach }: Work, path: string, { settings }: Gateway): Promise<Said<unknown>> {
  const now = await permission.ask(reach, path);
  if (!now.ok) return now;
  if (!isFields(now.value)) return UNREAD;
  const held = heldIn(now.value);
  return permission.ask(reach, path, { method: "PUT", body: { ...held, ...settings }, secrets: secretsIn(held) });
}

async function read(work: Work, of: "gateways" | "custom-providers"): Promise<Said<readonly Fields[]>> {
  const { permission, reach, plan } = work;
  const said = await permission.list(reach, at`/accounts/${plan.account}/ai-gateway/${of}`);
  return said.ok ? { ok: true, value: said.value.filter(isFields) } : said;
}

/** Makes the gateways that aren't there and sets those that are otherwise than the release says. One that has the name
 *  and isn't known to be the copy's stops the work: leave for gateways may have been declined as the account was
 *  checked, when nobody looked whether the names were free. */
// canon:r211j0 — The installer tells the team's gateway of each listed AI provider it doesn't know, at an install and at an update
// canon:hcz2z9 — No install overwrites another instance's fleet
export async function putGateways(work: Work): Promise<Ended> {
  const { permission, reach, plan } = work;
  if (!permission.granted.includes("gateways")) return { is: "without", why: "declined" };
  const wanted = gatewaysOf(work);
  const there = await read(work, "gateways");
  if (!there.ok) return there;
  const bound = await work.boundNames();
  if (!bound.ok) return bound;
  const byId = new Map(there.value.map((one) => [textIn(one["id"]), one]));
  const foreign = wanted.find(({ id }) => byId.has(id) && !bound.value.has(id) && !work.state.made.includes(id));
  if (foreign !== undefined) return taken(foreign.id);

  let isAlready = true;
  const lacking = wanted.filter(({ id }) => !byId.has(id)).map(({ id }) => id);
  const noted = await work.willMake(lacking);
  if (!noted.ok) return noted;
  const path = at`/accounts/${plan.account}/ai-gateway/gateways`;
  for (const gateway of wanted) {
    const { id, settings } = gateway;
    const one = byId.get(id);
    if (one !== undefined && isSet(one, gateway)) continue;
    const put =
      one === undefined
        ? await permission.ask(reach, path, { method: "POST", body: { id, ...settings } })
        : await set(work, `${path}${at`/${id}`}`, gateway);
    if (!put.ok) {
      if (one === undefined && put.why === "refused") await work.didNotMake(id);
      return put;
    }
    work.changed();
    isAlready = false;
  }

  const told = await read(work, "custom-providers");
  if (!told.ok) return told;
  const providers = wanted.flatMap((gateway) => gateway.providers);
  const slugs = new Set(told.value.map(({ slug }) => slug));
  for (const { slug, name, base } of providers.filter((one) => !slugs.has(one.slug))) {
    const body = { slug, name, base_url: base };
    const put = await permission.ask(reach, at`/accounts/${plan.account}/ai-gateway/custom-providers`, {
      ...{ method: "POST", body },
    });
    if (!put.ok) return put;
    work.changed();
    isAlready = false;
  }
  if (isAlready) return { is: "already" };

  // canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
  const [after, toldAfter] = [await read(work, "gateways"), await read(work, "custom-providers")];
  if (!after.ok) return after;
  if (!toldAfter.ok) return toldAfter;
  const wrong = wanted.find((gateway) => !after.value.some((one) => one["id"] === gateway.id && isSet(one, gateway)));
  if (wrong !== undefined) return differs(wrong.id);
  const untold = providers.find(({ slug }) => !toldAfter.value.some((one) => one["slug"] === slug));
  return untold === undefined ? FINISHED : differs(untold.slug);
}

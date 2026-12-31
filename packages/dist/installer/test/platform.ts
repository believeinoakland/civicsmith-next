// What Cloudflare does as a copy is put up, kept in memory: Workers with their modules, versions and files, what they are
// bound to, file stores, gateways and containers. It refuses what Cloudflare is known to refuse.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { isFields, listIn } from "../src/read.ts";
import { gives, refuses } from "./answers.ts";

export type Worker = {
  readonly tags: readonly string[];
  readonly bindings: readonly JsonValue[];
  readonly isOpen: boolean;
  readonly schedules: readonly string[];
  /** How it is set beside that, and what it was put up with; nothing for a Worker that a test only puts there. */
  readonly settings?: Readonly<Record<string, JsonValue>>;
  readonly modules?: ReadonlyMap<string, Uint8Array>;
  readonly version?: string;
  readonly hasPreviews?: boolean;
  /** The text of each secret, which Cloudflare tells nobody. */
  readonly secrets?: Readonly<Record<string, string>>;
  /** The addresses of the files beside it. */
  readonly files?: readonly string[];
  readonly containers?: JsonValue;
};
export type Set = { readonly [name: string]: JsonValue };
/** What an account has beside its Workers. A test changes it as it likes. */
export type Holds = {
  /** Whether it is on the paid plan, and whether its storage of files is on. */
  isPaid: boolean;
  hasFiles: boolean;
  /** Its name in addresses. */
  address: string | null;
  readonly stores: string[];
  readonly gateways: string[];
  /** The classes of objects, each `[id, Worker, class]`, and the containers, each `[name, id of the class]`. */
  readonly spaces: (readonly [string, string, string])[];
  readonly containers: (readonly [string, string])[];
  /** What was asked of each store, gateway and application of containers as it was made. */
  readonly made: Map<string, Set>;
  readonly providers: Set[];
  /** The files of each store by their names, and the account's logging jobs. */
  readonly files: Map<string, string[]>;
  readonly jobs: Set[];
  readonly rollouts: Set[];
  /** The tokens of uploads of files, each with the addresses it is of. */
  readonly sessions: Map<string, { readonly files: readonly string[]; readonly lacks: string[] }>;
};

const isJson = (value: unknown): value is JsonValue => value !== undefined;
const setIn = (value: unknown): Set => {
  assert.ok(isFields(value));
  return Object.fromEntries(Object.entries(value).flatMap(([name, one]) => (isJson(one) ? [[name, one]] : [])));
};
const textOf = (value: unknown): string => {
  assert.ok(typeof value === "string", `no text: ${JSON.stringify(value)}`);
  return value;
};

let versions = 0;

/** Puts a Worker up from an upload's form, in place of the one of that name. */
export async function uploaded(
  request: Request,
  name: string,
  workers: Map<string, Worker>,
  holds: Holds,
): Promise<Response> {
  const form = await request.formData();
  const part = form.get("metadata");
  assert.ok(part instanceof Blob);
  const told: unknown = JSON.parse(await part.text());
  assert.ok(isFields(told));
  if (told["limits"] !== undefined && !holds.isPaid)
    return refuses(400, 100328, "CPU limits are not supported for the Free plan.");
  const before = workers.get(name);
  const isStrict = new URL(request.url).searchParams.get("bindings_inherit") === "strict";
  const bindings: Set[] = [];
  const secrets: Record<string, string> = {};
  for (const one of listIn(told["bindings"]).map(setIn)) {
    const of = textOf(one["name"]);
    if (one["type"] === "inherit") {
      const held = before?.bindings.map(setIn).find((each) => each["name"] === of);
      if (held === undefined && isStrict) return refuses(400, 10057, `Nothing to inherit for ${of}`);
      if (held === undefined) continue;
      bindings.push(held);
      const secret = before?.secrets?.[of];
      if (secret !== undefined) secrets[of] = secret;
      continue;
    }
    if (one["type"] === "r2_bucket" && !holds.stores.includes(textOf(one["bucket_name"])))
      return refuses(400, 10085, `R2 bucket '${textOf(one["bucket_name"])}' not found`);
    if (one["type"] === "service" && textOf(one["service"]) !== name && !workers.has(textOf(one["service"])))
      return refuses(400, 10143, `Service binding '${of}' references a Worker that was not found`);
    if (one["type"] === "secret_text") {
      secrets[of] = textOf(one["text"]);
      bindings.push({ type: "secret_text", name: of });
    } else bindings.push(one);
  }
  for (const [of] of Object.entries(isFields(told["exports"]) ? told["exports"] : {}))
    if (!holds.spaces.some(([, worker, one]) => worker === name && one === of))
      holds.spaces.push([`${name}/${of}`, name, of]);

  const assets = isFields(told["assets"]) ? told["assets"] : {};
  const session = holds.sessions.get(String(assets["jwt"]));
  if (assets["jwt"] !== undefined && (session === undefined || session.lacks.length > 0))
    return refuses(400, 10066, "The files of this upload are not all there");
  const modules = new Map<string, Uint8Array>();
  for (const [module, body] of form)
    if (body instanceof Blob && module !== "metadata") modules.set(module, new Uint8Array(await body.arrayBuffer()));
  assert.ok(modules.has(textOf(told["main_module"])));
  const { compatibility_date, compatibility_flags, limits, observability, logpush } = setIn(told);
  versions += 1;
  workers.set(name, {
    ...{ tags: listIn(told["tags"]).map(textOf), bindings, secrets, modules, version: `version-${versions}` },
    ...{
      isOpen: before?.isOpen ?? false,
      hasPreviews: before?.hasPreviews ?? true,
      schedules: before?.schedules ?? [],
    },
    settings: setIn({ compatibility_date, compatibility_flags, limits, observability, logpush }),
    files: session?.files ?? (told["keep_assets"] === true ? (before?.files ?? []) : []),
    containers: isJson(told["containers"]) ? told["containers"] : null,
  });
  return gives({ id: name });
}

/** Gives a Worker what a change of its settings says, in place of what it was bound to, and answers what it has then. */
function setAnew(worker: Worker, bound: readonly Set[], tags: readonly string[]): Worker | null {
  const secrets: Record<string, string> = {};
  const bindings: JsonValue[] = [];
  for (const { type, name, text } of bound) {
    const of = textOf(name);
    const held = worker.bindings.find((one) => isFields(one) && one["name"] === of);
    if (type === "inherit" && held === undefined) return null;
    bindings.push(type === "inherit" ? there(held) : { type: textOf(type), name: of });
    const secret = type === "inherit" ? worker.secrets?.[of] : textOf(text);
    if (secret !== undefined) secrets[of] = secret;
  }
  versions += 1;
  return { ...worker, bindings, secrets, tags, version: `version-${versions}` };
}
const there = <T>(value: T | undefined): T => {
  assert.ok(value !== undefined);
  return value;
};

/** Answers what is asked of one Worker that is there, but for its upload and its removal; `null` for anything else. */
export async function ofWorker(
  request: Request,
  { name, of }: { readonly name: string; readonly of: string | undefined },
  worker: Worker,
  workers: Map<string, Worker>,
): Promise<Response | null> {
  if (of === "settings" && request.method === "PATCH") {
    const part = (await request.formData()).get("settings");
    assert.ok(part instanceof Blob);
    const told: unknown = JSON.parse(await part.text());
    assert.ok(isFields(told));
    const now = setAnew(worker, listIn(told["bindings"]).map(setIn), listIn(told["tags"]).map(textOf));
    if (now === null) return refuses(400, 10057, "Nothing to inherit");
    workers.set(name, now);
    return gives(null);
  }
  const asked: unknown = request.method === "GET" ? null : await request.clone().json();
  if (of === "secrets") {
    const one = setIn(asked);
    const others = worker.bindings.map(setIn).filter((each) => each["name"] !== one["name"]);
    const kept = others.map((each): Set => ({ type: "inherit", name: textOf(each["name"]) }));
    workers.set(name, there(setAnew(worker, [...kept, one], worker.tags) ?? undefined));
    return gives({ name: textOf(one["name"]), type: "secret_text" });
  }
  if (of === "schedules") {
    const schedules =
      request.method === "PUT" ? listIn(asked).map((one) => textOf(setIn(one)["cron"])) : worker.schedules;
    workers.set(name, { ...worker, schedules });
    return gives({ schedules: schedules.map((cron) => ({ cron })) });
  }
  if (of === "subdomain") {
    const set = request.method === "POST" ? setIn(asked) : null;
    const isOpen = set === null ? worker.isOpen : set["enabled"] === true;
    const hasPreviews = set === null ? (worker.hasPreviews ?? false) : set["previews_enabled"] === true;
    workers.set(name, { ...worker, isOpen, hasPreviews });
    return gives({ enabled: isOpen, previews_enabled: hasPreviews });
  }
  if (of === "settings") return gives({ ...worker.settings, tags: worker.tags, bindings: worker.bindings });
  if (of === "deployments")
    return gives({ deployments: [{ versions: [{ version_id: worker.version ?? "none", percentage: 100 }] }] });
  if (of !== "content/v2") return null;
  const form = new FormData();
  for (const [module, bytes] of worker.modules ?? []) form.append(module, new Blob([bytes.slice()]), module);
  return new Response(form);
}

/** Begins the upload of a Worker's files. Cloudflare asks for those that it doesn't have. */
export async function filesBegun(request: Request, { sessions, made }: Holds): Promise<Response> {
  const asked: unknown = await request.json();
  const manifest = setIn(setIn(asked)["manifest"]);
  const keys = Object.values(manifest).map((one) => textOf(setIn(one)["hash"]));
  const lacks = [...new Set(keys)].filter((key) => !made.has(`file ${key}`));
  const token = `a-session's-own-token-${sessions.size}`;
  sessions.set(token, { files: Object.keys(manifest), lacks });
  return gives({ jwt: token, buckets: lacks.map((key) => [key]) });
}
/** Takes files of an upload, by its own token alone. */
export async function filesTaken(request: Request, { sessions, made }: Holds): Promise<Response> {
  const token = (request.headers.get("authorization") ?? "").slice("Bearer ".length);
  const session = sessions.get(token);
  if (session === undefined) return refuses(401, 10000, `Not a token of an upload: ${token}`);
  for (const [key, body] of await request.formData()) {
    assert.ok(body instanceof Blob);
    made.set(`file ${key}`, { type: body.type, text: atob(await body.text()) });
    const at = session.lacks.indexOf(key);
    if (at !== -1) session.lacks.splice(at, 1);
  }
  return gives(session.lacks.length === 0 ? { jwt: token } : {});
}

/** Lists a store's files, in pages that name the next. */
export function filesListed(files: readonly string[], asks: URLSearchParams): Response {
  const [from, size] = [Number(asks.get("cursor") ?? 0), Number(asks.get("per_page"))];
  const next = from + size;
  const page = files.slice(from, next).map((key) => ({ key, size: 1 }));
  return gives(page, { per_page: size, is_truncated: next < files.length, cursor: String(next) });
}

/** Takes something away that isn't a Worker. */
export function goneFrom(rest: string, { stores, gateways, containers, files }: Holds): Response {
  const [, store = "", key] = /^r2\/buckets\/([\w-]+)(?:\/objects\/(.+))?$/.exec(rest) ?? [];
  const [, kind, name = ""] = /^(ai-gateway\/gateways|containers\/applications)\/([\w-]+)$/.exec(rest) ?? [];
  const takes = <T>(all: T[], at: number): Response => {
    if (at === -1) return refuses(404, 7000, "There is no such thing");
    all.splice(at, 1);
    return gives(null);
  };
  const held = files.get(store) ?? [];
  if (key !== undefined) return takes(held, held.indexOf(decodeURIComponent(key)));
  if (kind === undefined && held.length > 0) return refuses(409, 10008, "The bucket you tried to delete is not empty.");
  if (kind === undefined) return takes(stores, stores.indexOf(store));
  if (kind.startsWith("ai")) return takes(gateways, gateways.indexOf(name));
  return takes(
    containers,
    containers.findIndex(([one]) => one === name),
  );
}

/** What a gateway is after an update. Cloudflare's page says of the store and of `authentication` alone that they stay
 *  where they are left out, and nothing of the other settings: here those are lost, and what is no setting stays.
 *  https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/ */
function updated(before: Set, asked: Set): Set {
  const STAYS = [
    ...["account_tag", "id", "internal_id", "created_at", "is_default", "fedramp_mode"],
    ...["store_id", "authentication"],
  ];
  return { ...Object.fromEntries(Object.entries(before).filter(([name]) => STAYS.includes(name))), ...asked };
}

/** Makes or changes a store, a gateway, a provider or containers; `null` for anything else. */
export async function madeIn(request: Request, rest: string, holds: Holds): Promise<Response | null> {
  const { stores, gateways, containers, spaces, made, providers, rollouts } = holds;
  const [, gateway] = /^ai-gateway\/gateways\/([\w-]+)$/.exec(rest) ?? [];
  if (request.method === "GET") {
    if (rest.endsWith("/rollouts")) return gives(rollouts.toReversed());
    // https://developers.cloudflare.com/api/ai-gateway/gateways/methods/get/
    return gateway === undefined ? null : gives({ ...made.get(gateway), id: gateway });
  }
  const asked = setIn(await request.clone().json());
  const [, application, of] = /^containers\/applications\/([^/]+)(\/rollouts)?$/.exec(rest) ?? [];
  if (rest === "r2/buckets") {
    const name = textOf(asked["name"]);
    if (stores.includes(name)) return refuses(409, 10073, "The bucket you tried to create already exists");
    stores.push(name);
    made.set(name, asked);
  } else if (rest === "ai-gateway/gateways") {
    const id = textOf(asked["id"]);
    if (gateways.includes(id)) return refuses(409, 7001, "A gateway of that id already exists");
    gateways.push(id);
    made.set(id, asked);
  } else if (gateway !== undefined) made.set(gateway, updated(made.get(gateway) ?? {}, asked));
  else if (rest === "ai-gateway/custom-providers") providers.push(asked);
  else if (rest === "containers/applications") {
    const [name, space] = [textOf(asked["name"]), textOf(setIn(asked["durable_objects"])["namespace_id"])];
    assert.ok(
      spaces.some(([id]) => id === space),
      "containers are for a class that is there",
    );
    if (containers.some(([one]) => one === name)) return refuses(400, 1000, "An application of that name exists");
    containers.push([name, space]);
    made.set(name, asked);
  } else if (of !== undefined) rollouts.push(asked);
  else if (application !== undefined) made.set(application, { ...made.get(application), ...asked });
  else return null;
  return gives(asked);
}

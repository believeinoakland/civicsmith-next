// The scanner as a case meets it: the contract's client over the Worker's own handler, with the runtime's real file
// store, a clock the case moves, and stand-ins for the containers and the network. A stand-in for a container speaks
// the wire the real image's server speaks; `test/*-image.test.ts` runs the same Worker code over the real servers.

import { createHash } from "node:crypto";
import type { FilesVerified, RunDone, Updated } from "../../container/wire.mts";
import { type FileScanner, fileScanner, type Target } from "../../contract.ts";
import type { ContainerFetch, Deps } from "../../src/deps.ts";
import { handle } from "../../src/handler.ts";
import { mirrorTick } from "../../src/mirror.ts";
import { catalog } from "../../src/tools/catalog.ts";

export const NOW = Date.parse("2026-10-07T12:00:00Z");
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export const sha256 = (b: string | Uint8Array): string => createHash("sha256").update(b).digest("hex");
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const textOf = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

/** The EICAR test file, put together here so that no source holds it whole. */
export const EICAR = bytesOf(["X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR", "-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*"].join(""));
export const holds = (bytes: Uint8Array, needle: string | Uint8Array): boolean => Buffer.from(bytes).includes(needle);

export const json = (body: object, status = 200): Response => new Response(JSON.stringify(body), { status });

/** Puts a file in the store, whole or cut in two, and answers it as a target. */
export async function stored(store: R2Bucket, bytes: Uint8Array, cut?: number): Promise<Target> {
  const parts = cut === undefined ? [bytes] : [bytes.subarray(0, cut), bytes.subarray(cut)];
  const objects = parts.map((p) => ({ key: `files/${sha256(p)}`, bytes: p.length, digest: sha256(p) }));
  for (const [i, object] of objects.entries()) await store.put(object.key, parts[i] as Uint8Array);
  return { digest: sha256(bytes), objects };
}

/** The store with every write and delete noted, and with `over` in place of what it names. */
export function watched(store: R2Bucket, over: Partial<R2Bucket> = {}): { store: R2Bucket; changed: string[] } {
  const changed: string[] = [];
  const bound = {
    head: (key: string) => store.head(key),
    get: (key: string) => store.get(key),
    list: (options?: R2ListOptions) => store.list(options),
    async put(key: string, value: ReadableStream | string, options?: R2PutOptions) {
      changed.push(key);
      return store.put(key, value, options);
    },
    async delete(key: string) {
      changed.push(key);
      return store.delete(key);
    },
    ...over,
  };
  return { store: bound as unknown as R2Bucket, changed };
}

export async function emptied(store: R2Bucket): Promise<R2Bucket> {
  const { objects } = await store.list();
  await store.delete(objects.map((o) => o.key));
  return store;
}

const read = async (body: ReadableStream<Uint8Array> | undefined): Promise<Uint8Array> =>
  new Uint8Array(await new Response(body ?? null).arrayBuffer());

/** The scanning container: it holds a set, finds EICAR, and says of a signature file what the file itself says, as
 *  `signed|<version>|<build time>`. */
export function scanningImage(): { fetch: ContainerFetch; asked: string[]; runs: URLSearchParams[] } {
  const asked: string[] = [];
  const runs: URLSearchParams[] = [];
  const files = new Map<string, Uint8Array>();
  let set: string | null = null;
  const fetch: ContainerFetch = async (path, init = { method: "GET" }) => {
    asked.push(`${init.method} ${path.split("?")[0]}`);
    const url = new URL(path, "http://image");
    const [kind, id, part, file] = url.pathname.split("/").slice(1);
    const under = (folder: string): [string, Uint8Array][] =>
      [...files].filter(([k]) => k.startsWith(folder)).map(([k, v]) => [k.slice(folder.length), v]);
    if (init.method === "PUT") {
      files.set(url.pathname, await read(init.body));
      return json({ ok: true });
    }
    if (init.method === "DELETE") {
      for (const k of files.keys()) if (k.startsWith(url.pathname)) files.delete(k);
      return json({ ok: true });
    }
    if (kind === "sigs" && id === undefined) return json({ ok: true, set, engineVersion: "1.4.3" });
    if (kind === "sigs" && file === "load") {
      const here = under(`/sigs/${id}/${part}/`).map(([name]) => name);
      if (here.sort().join() !== url.searchParams.get("files")?.split(",").sort().join())
        return json({ ok: false }, 409);
      set = id ?? null;
      return json({ ok: true });
    }
    if (kind === "verify") {
      const said = under(`/verify/${id}/`).map(([name, bytes]) => {
        const [word, version, buildTime] = textOf(bytes).split("|");
        return [name, { verified: word === "signed", version, buildTime }];
      });
      return json({ ok: true, files: Object.fromEntries(said) } satisfies FilesVerified);
    }
    if (kind === "job" && part === "scan" && url.searchParams.get("set") === set) {
      runs.push(url.searchParams);
      const results = under(`/job/${id}/`).map(([n, bytes]) => [
        n,
        holds(bytes, EICAR) ? { result: "found", findings: ["Eicar-Test-Signature"] } : { result: "clean" },
      ]);
      return json({ ok: true, engineVersion: "1.4.3", results: Object.fromEntries(results) } satisfies RunDone);
    }
    return json({ ok: false, code: "unknown" }, 404);
  };
  return { fetch, asked, runs };
}

/** The updater's container, doing what `freshclam` does in the folder it is handed: a file that is current is left, one
 *  that is older is patched, one that is missing is fetched whole. */
export function updaterImage(official: Record<string, string>): {
  fetch: ContainerFetch;
  whole: string[];
  patched: string[];
  brought: string[];
} {
  const whole: string[] = [];
  const patched: string[] = [];
  const brought: string[] = [];
  const folders = new Map<string, Map<string, string>>();
  const fetch: ContainerFetch = async (path, init = { method: "GET" }) => {
    const [, , run = "", name] = path.split("/");
    const folder = folders.get(run) ?? new Map<string, string>();
    folders.set(run, folder);
    if (name !== undefined && init.method === "PUT") {
      folder.set(name, textOf(await read(init.body)));
      return json({ ok: true });
    }
    if (init.method === "POST") {
      const changed = Object.keys(official).filter((n) => folder.get(n) !== official[n]);
      for (const n of changed) {
        (folder.has(n) ? patched : whole).push(n);
        folder.set(n, official[n] as string);
      }
      return json({ ok: true, files: Object.keys(official), changed } satisfies Updated);
    }
    if (init.method === "DELETE") {
      folders.delete(run);
      return json({ ok: true });
    }
    const held = folder.get(name ?? "");
    if (held === undefined) return json({ ok: false, code: "unknown" }, 404);
    brought.push(name as string);
    return new Response(held, { headers: { "content-length": String(held.length) } });
  };
  return { fetch, whole, patched, brought };
}

/** The databases as ClamAV publishes them. */
export const DATABASES: Record<string, string> = {
  "bytecode.cvd": "signed|336|15 Jun 2025 09:00 -0400",
  "daily.cvd": "signed|27788|06 Oct 2026 04:21 -0400",
  "main.cvd": "signed|62|16 Sep 2021 08:32 -0400",
};
/** The versions they are, as the contract states them. */
export const VERSIONS = { main: 62, daily: 27788, bytecode: 336, published: "2026-10-06T08:21:00.000Z" };

const unreached: ContainerFetch = async () => {
  throw new Error("not reached");
};

export interface World {
  readonly scanner: FileScanner;
  readonly deps: Deps;
  readonly clock: { at: number };
  /** Everything the Worker asked to outlast its answers. */
  readonly later: Promise<unknown>[];
  tick(): Promise<void>;
}

/** The scanner with `over` in place of what it is handed. Waiting moves the clock and takes no time; a limit is reached
 *  when the clock passes it, whoever moved it. */
export function world(store: R2Bucket | null, over: Partial<Deps> = {}): World {
  let now = NOW;
  let limits: { readonly at: number; readonly reached: () => void }[] = [];
  const clock = {
    get at(): number {
      return now;
    },
    set at(ms: number) {
      now = ms;
      for (const limit of limits) if (limit.at <= now) limit.reached();
      limits = limits.filter((limit) => limit.at > now);
    },
  };
  const later: Promise<unknown>[] = [];
  const deps: Deps = {
    catalog,
    store,
    scanner: scanningImage().fetch,
    updater: updaterImage(DATABASES).fetch,
    renderer: unreached,
    fetch: () => Promise.reject(new Error("nothing outside is called")),
    connect: () => {
      throw new Error("no socket is opened");
    },
    tunnel: null,
    now: () => clock.at,
    async wait(ms) {
      clock.at += ms;
      await new Promise((resolve) => setTimeout(resolve, 0));
    },
    limit: (ms) => new Promise((reached) => limits.push({ at: now + ms, reached })),
    id: () => crypto.randomUUID(),
    build: "1.2.3",
    later: (work) => later.push(work),
    ...over,
  };
  return {
    scanner: fileScanner({ fetch: (request) => handle(deps, request) }),
    deps,
    clock,
    later,
    tick: () => mirrorTick(deps),
  };
}

/** Moves the clock past `ms` once `ready` says the work has come to where it hangs. */
export async function passing(w: World, ms: number, ready: () => boolean): Promise<void> {
  while (!ready()) await new Promise((resolve) => setTimeout(resolve, 1));
  w.clock.at += ms + 1;
}

/** The store with every read, write and list of the keys `keys` matches failing, as a file store in trouble does. */
export function failing(store: R2Bucket, keys: RegExp): R2Bucket {
  const only =
    <Args extends [string, ...unknown[]], T>(act: (...args: Args) => Promise<T>) =>
    async (...args: Args): Promise<T> => {
      if (keys.test(args[0])) throw new Error("internal error");
      return act(...args);
    };
  const { store: over } = watched(store);
  return {
    head: only((key: string) => over.head(key)),
    get: only((key: string) => over.get(key)),
    put: only((key: string, value: string, options?: R2PutOptions) => over.put(key, value, options)),
    delete: only((key: string) => over.delete(key)),
    async list(options: R2ListOptions = {}) {
      if (keys.test(options.prefix ?? "")) throw new Error("internal error");
      return over.list(options);
    },
  } as unknown as R2Bucket;
}

/** A world whose signatures are mirrored. */
export async function mirrored(store: R2Bucket, over: Partial<Deps> = {}): Promise<World> {
  const w = world(await emptied(store), over);
  await w.tick();
  return w;
}

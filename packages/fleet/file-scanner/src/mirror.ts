// The signature mirror. ClamAV's own updater runs in the container with internet access, in a folder first given the
// set already mirrored, so it fetches only what changed; each new file is stored, its digital signature is checked by
// ClamAV's own tool, and only then does the new set replace the last good one.
//
// The mirror lives under `clamav/`: `current.json` names the set in use, `state.json` the last run and, while one is
// under way, its stage, and `request.json` a run asked for and not ended. The platform may cut an invocation short once
// its answer is sent, so a run leaves its stage behind at each step, and the schedule finishes what was left.

import type { FilesVerified, Updated } from "../container/wire.mts";
import type {
  MirrorError,
  MirrorErrorCode,
  MirrorStage,
  MirrorState,
  Refused,
  SignatureVersions,
  StoreCode,
} from "../contract.ts";
import { askContainer } from "./containers.ts";
import type { Deps } from "./deps.ts";
import { deleteOwn, type OwnKey, readOwn, sized, writeOwn } from "./store.ts";
import { isFields, isTexts } from "./wire.ts";

/** A file of the set: where it is stored, and what ClamAV's tool said of it when it was checked. */
interface SetFile {
  readonly key: OwnKey;
  readonly version: string | null;
  readonly buildTime: string | null;
}

/** The set in use. */
export interface CurrentSet {
  readonly set: string;
  readonly files: Readonly<Record<string, SetFile>>;
  readonly published: string;
  readonly mirroredAt: string;
}

/** A run asked for and not ended, and whether the schedule has taken it over. */
interface Request {
  readonly at: string;
  readonly taken: boolean;
}

/** The last run: when it began, how it ended, and its stage while it is under way. */
interface Run {
  readonly attempt: string;
  readonly error: MirrorError | null;
  readonly running: { readonly stage: MirrorStage; readonly since: string } | null;
}

export const CURRENT: OwnKey = "clamav/current.json";
const STATE: OwnKey = "clamav/state.json";
const REQUEST: OwnKey = "clamav/request.json";

const MINUTE = 60_000;
/** A run whose stage is older than this has stopped. It is past the longest step, the updater's own budget. */
const DEAD_MS = 20 * MINUTE;
/** The moment a run asked for is left to end in the invocation that began it before the schedule takes it over. */
const ASKED_MS = 1.5 * MINUTE;
/** Under a day, so that a schedule that fires every few minutes still mirrors every day. */
const EVERY_MS = 23 * 60 * MINUTE;

const instant = (ms: number): string => new Date(ms).toISOString();

export function versionsOf(current: CurrentSet | null): SignatureVersions | null {
  if (current === null) return null;
  const version = (database: string): number | null => {
    const file = Object.entries(current.files).find(([name]) => name.split(".")[0] === database)?.[1];
    const n = Number(file?.version ?? Number.NaN);
    return Number.isFinite(n) ? n : null;
  };
  return {
    main: version("main"),
    daily: version("daily"),
    bytecode: version("bytecode"),
    published: current.published,
  };
}

/** A run's own failure: thrown inside the run, and stated as the run's error. */
class RunFailed extends Error {
  readonly why: MirrorError;
  constructor(code: MirrorErrorCode, more: Omit<MirrorError, "code"> = {}) {
    super(code);
    this.why = { code, ...more };
  }
}

/** What the updater did, or that it could not be reached; its refusal keeps its own report. */
async function runUpdater(deps: Deps, folder: string): Promise<Extract<Updated, { ok: true }>> {
  let answer: unknown;
  try {
    answer = await (await deps.updater(folder, { method: "POST" })).json();
  } catch {
    throw new RunFailed("updater-unavailable");
  }
  if (isFields(answer)) {
    if (answer.ok === true && isTexts(answer.files) && isTexts(answer.changed)) {
      return { ok: true, files: answer.files, changed: answer.changed };
    }
    if (answer.code === "mirror-refused") throw new RunFailed("mirror-refused", { said: String(answer.said) });
  }
  throw new RunFailed("updater-unavailable");
}

/** Hands the updater the set in use. False when it does not take a file: the run then fetches every database whole. */
async function seed(deps: Deps, store: R2Bucket, folder: string, current: CurrentSet): Promise<boolean> {
  for (const [name, file] of Object.entries(current.files)) {
    const object = await store.get(file.key);
    if (object === null) return false;
    const put = { method: "PUT", body: object.body as ReadableStream<Uint8Array> };
    if ((await askContainer(deps.updater, `${folder}/${name}`, put)) === null) return false;
  }
  return true;
}

/** Brings one fetched file from the updater to the file store. */
async function bring(deps: Deps, store: R2Bucket, from: string, name: string, key: OwnKey): Promise<void> {
  let response: Response;
  try {
    response = await deps.updater(from);
  } catch {
    throw new RunFailed("updater-unavailable", { file: name });
  }
  const bytes = Number(response.headers.get("content-length"));
  if (response.status !== 200 || response.body === null || !Number.isSafeInteger(bytes) || bytes <= 0) {
    throw new RunFailed("updater-unavailable", { file: name });
  }
  await writeOwn(store, key, sized(response.body as ReadableStream<Uint8Array>, bytes));
}

/** Has ClamAV's own tool check each stored file's digital signature. */
async function verify(
  deps: Deps,
  store: R2Bucket,
  id: string,
  keys: ReadonlyMap<string, OwnKey>,
): Promise<Map<string, SetFile>> {
  for (const [name, key] of keys) {
    const object = await store.get(key);
    const put = object && { method: "PUT", body: object.body as ReadableStream<Uint8Array> };
    if (put === null || (await askContainer(deps.scanner, `/verify/${id}/${name}`, put)) === null) {
      throw new RunFailed("verifier-unavailable", { file: name });
    }
  }
  const said = await askContainer<FilesVerified>(deps.scanner, `/verify/${id}`, { method: "POST" });
  if (said === null) throw new RunFailed("verifier-unavailable");
  const files = new Map<string, SetFile>();
  for (const [name, key] of keys) {
    const file = said.files[name];
    if (file?.verified !== true) throw new RunFailed("signature-invalid", { file: name });
    files.set(name, { key, version: file.version, buildTime: file.buildTime });
  }
  return files;
}

/** One run's steps, each stage told to `at` before it begins; `stored` names every object written, for the caller to
 *  remove when the run fails. */
async function steps(
  deps: Deps,
  store: R2Bucket,
  previous: CurrentSet | null,
  at: (stage: MirrorStage) => Promise<void>,
  stored: OwnKey[],
): Promise<CurrentSet> {
  const id = deps.id();
  const folder = `/update/${id}`;
  const files = new Map<string, SetFile>();
  const fresh = new Map<string, OwnKey>();
  await at("seed");
  try {
    if (previous !== null && !(await seed(deps, store, folder, previous))) {
      await askContainer(deps.updater, folder, { method: "DELETE" });
    }
    await at("download");
    const updated = await runUpdater(deps, folder);
    await at("store");
    for (const name of updated.files) {
      const held = previous?.files[name];
      if (held !== undefined && !updated.changed.includes(name)) {
        files.set(name, held);
        continue;
      }
      const key: OwnKey = `clamav/sets/${id}/${name}`;
      stored.push(key);
      await bring(deps, store, `${folder}/${name}`, name, key);
      fresh.set(name, key);
    }
  } finally {
    await askContainer(deps.updater, folder, { method: "DELETE" });
  }
  if (fresh.size > 0) {
    await at("verify");
    for (const [name, file] of await verify(deps, store, id, fresh)) files.set(name, file);
  }
  const built = [...files.values()].map((f) => Date.parse(f.buildTime ?? "")).filter(Number.isFinite);
  if (built.length === 0) throw new RunFailed("build-time-missing");
  const unchanged = fresh.size === 0 && previous !== null && files.size === Object.keys(previous.files).length;
  return {
    set: unchanged ? previous.set : id,
    files: Object.fromEntries(files),
    published: instant(Math.max(...built)),
    mirroredAt: instant(deps.now()),
  };
}

/** One mirror run, from its first stage to its end. A failed one leaves the last good set in use. */
export async function runMirror(deps: Deps, store: R2Bucket): Promise<MirrorError | null> {
  const attempt = instant(deps.now());
  const write = (run: Omit<Run, "attempt">): Promise<void> =>
    writeOwn(store, STATE, JSON.stringify({ attempt, ...run } satisfies Run));
  const at = (stage: MirrorStage): Promise<void> =>
    write({ error: null, running: { stage, since: instant(deps.now()) } });
  const stored: OwnKey[] = [];
  let error: MirrorError | null = null;
  const previous = await readOwn<CurrentSet>(store, CURRENT);
  try {
    const current = await steps(deps, store, previous, at, stored);
    await writeOwn(store, CURRENT, JSON.stringify(current));
    stored.length = 0;
    const kept = new Set(Object.values(current.files).map((f) => f.key));
    for (const file of Object.values(previous?.files ?? {})) if (!kept.has(file.key)) await deleteOwn(store, file.key);
  } catch (e) {
    error = e instanceof RunFailed ? e.why : { code: "run-failed" };
    for (const key of stored) await deleteOwn(store, key);
  }
  await write({ error, running: null });
  await deleteOwn(store, REQUEST);
  return error;
}

/** Keeps the request and the run's start, then begins the run; if the platform cuts it, the schedule finishes it. */
export async function startMirror(deps: Deps): Promise<{ readonly ok: true } | Refused<StoreCode>> {
  const { store } = deps;
  if (store === null) return { ok: false, code: "store-not-bound" };
  const now = instant(deps.now());
  await writeOwn(store, REQUEST, JSON.stringify({ at: now, taken: false } satisfies Request));
  await writeOwn(
    store,
    STATE,
    JSON.stringify({ attempt: now, error: null, running: { stage: "seed", since: now } } satisfies Run),
  );
  deps.later(runMirror(deps, store));
  return { ok: true };
}

// canon:yb6yrq — The built-in scanner, the renderer and the catalog
/** The schedule's act, every few minutes: it finishes a run asked for, takes up one that stopped, and otherwise mirrors
 *  once a day. */
export async function mirrorTick(deps: Deps): Promise<void> {
  const { store } = deps;
  if (store === null) return;
  const last = await readOwn<Run>(store, STATE);
  const request = await readOwn<Request>(store, REQUEST);
  const since = (at: string): number => deps.now() - Date.parse(at);
  if (last?.running) {
    if (since(last.running.since) < (request?.taken === false ? ASKED_MS : DEAD_MS)) return;
  } else if (request === null && last !== null && since(last.attempt) < EVERY_MS) {
    return;
  }
  // Taken over once, a request is not taken again while its run is alive: the invocation that runs it lasts.
  if (request !== null) await writeOwn(store, REQUEST, JSON.stringify({ ...request, taken: true } satisfies Request));
  await runMirror(deps, store);
}

export async function mirrorState(store: R2Bucket | null): Promise<MirrorState> {
  const current = store && (await readOwn<CurrentSet>(store, CURRENT));
  const last = store && (await readOwn<Run>(store, STATE));
  const request = store && (await readOwn<Request>(store, REQUEST));
  return {
    versions: versionsOf(current),
    mirroredAt: current?.mirroredAt ?? null,
    lastAttempt: last?.attempt ?? null,
    lastError: last?.error ?? null,
    running: last?.running ?? null,
    requestedAt: request?.at ?? null,
  };
}

// The ClamAV image's server. The Worker reads every byte from the file store and hands this image copies: the mirrored
// signature set, once, and each run's files, which are removed when the run ends. The same image runs a second time as
// the signature updater, the one instance with internet access, where ClamAV's own `freshclam` fetches the databases.
//
//   GET    /sigs                              the set held and ClamAV's version
//   PUT    /sigs/<set>/<receipt>/<file>       one file of a set being handed over
//   POST   /sigs/<set>/<receipt>/load?files=  the set becomes the one used, when every file named has arrived
//   PUT    /job/<job>/<n>                     one file's copy
//   DELETE /job/<job>/<n>, /job/<job>         a copy, or a whole job, given up
//   POST   /job/<job>/scan?set=&limits=       one ClamAV run over the job's files, which are then removed
//   PUT    /verify/<run>/<file>               a signature file to be checked
//   POST   /verify/<run>                      what `sigtool` says of each, which are then removed
//   PUT    /update/<run>/<file>               a file of the set already mirrored, for `freshclam` to bring up to date
//   POST   /update/<run>                      `freshclam` run in that folder
//   GET    /update/<run>/<file>               one file it left there
//   DELETE /update/<run>                      the folder removed

import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { type FileHandle, mkdir, open, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { createGunzip, createInflateRaw } from "node:zlib";
import {
  dataStart,
  ENCRYPTED_PACKAGE,
  fileHolds,
  freshFolder,
  isEncrypted,
  json,
  NAME,
  OLE2,
  receive,
  removeFolder,
  run,
  seeker,
  serve,
  type ZipEntry,
  zipDirectory,
} from "./common.mts";
import { type EngineResult, type FileVerified, LIMIT_NAMES, type RunLimits, type Updated } from "./wire.mts";

const program = (name: "CLAMSCAN" | "SIGTOOL" | "FRESHCLAM", fallback: string): string => process.env[name] ?? fallback;

/** ClamAV stops itself at the scan time it is told and reports what it reached; this much later it is killed. */
const killGraceMs = (): number => Number(process.env.KILL_GRACE_MS ?? 30_000);
const UPDATE_MS = 900_000;
const DATABASE = /^(main|daily|bytecode)\.(cvd|cld)$/;

const FIXED_FLAGS = [
  "--no-summary",
  "--stdout",
  "--allmatch=yes",
  "--scan-archive=yes",
  "--scan-ole2=yes",
  "--scan-pdf=yes",
  "--scan-html=yes",
  "--bytecode=yes",
  // Without these two ClamAV prints OK for a file past its limits, and for one it cannot decrypt.
  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "--alert-exceeds-max=yes",
  "--alert-encrypted=yes",
];

const LIMIT_FLAGS: Readonly<Partial<Record<keyof RunLimits, string>>> = {
  fileBytes: "max-filesize",
  totalBytes: "max-scansize",
  files: "max-files",
  depth: "max-recursion",
  scanMs: "max-scantime",
  embeddedPeBytes: "max-embeddedpe",
  htmlBytes: "max-htmlnormalize",
  scriptBytes: "max-scriptnormalize",
  zipTypeBytes: "max-ziptypercg",
  partitions: "max-partitions",
  icons: "max-iconspe",
};

/** The limits a run states, or null when one is left out or is not a positive whole number. */
function limitsOf(text: string | null): RunLimits | null {
  let given: unknown;
  try {
    given = JSON.parse(text ?? "");
  } catch {
    return null;
  }
  if (typeof given !== "object" || given === null) return null;
  const limits = given as Readonly<Record<string, unknown>>;
  return LIMIT_NAMES.every((n) => Number.isSafeInteger(limits[n]) && (limits[n] as number) > 0)
    ? (limits as RunLimits)
    : null;
}

async function engineVersion(): Promise<string | null> {
  const { out } = await run(program("CLAMSCAN", "clamscan"), ["--version"], 30_000);
  return /ClamAV\s+([0-9][0-9A-Za-z.+~-]*)/.exec(out)?.[1] ?? null;
}

type Seen = {
  ok: boolean;
  named: boolean;
  readonly found: Set<string>;
  limit: string | null;
  encrypted: string | null;
};

/** Each file's result from what `clamscan` printed, one line per finding: a match, a limit it reached
 *  (`Heuristics.Limits.Exceeded.<name>`) or an encryption it met (`Heuristics.Encrypted.<type>`). A file no line
 *  names was not scanned to its end. ClamAV takes the files in order: in a run stopped at its time only the first can
 *  have had the whole of it, and any other that is not named had its time taken by those before it. */
function readRun(
  out: string,
  files: readonly (readonly [number: string, path: string])[],
  stopped: boolean,
): Map<string, EngineResult> {
  const byPath = new Map(
    files.map(([, path]) => [
      path,
      { ok: false, named: false, found: new Set(), limit: null, encrypted: null } as Seen,
    ]),
  );
  for (const line of out.split("\n")) {
    const m = /^(.*): (.+?)(?: (FOUND|ERROR))?$/.exec(line);
    const seen = byPath.get(m?.[1] ?? "");
    const name = m?.[2];
    if (seen === undefined || name === undefined) continue;
    seen.named = true;
    if (m?.[3] === undefined) {
      // ClamAV says this, and not OK, of a file of no bytes.
      if (name === "OK" || name === "Empty file") seen.ok = true;
      continue;
    }
    if (m[3] !== "FOUND") continue;
    const limit = /^Heuristics\.(?:Limits\.Exceeded|Exceeds\.Max)(?:\.([A-Za-z]+))?$/.exec(name);
    const encrypted = /^Heuristics\.(?:[A-Za-z0-9]+\.)*Encrypted(?:\.([A-Za-z0-9]+))?/.exec(name);
    if (limit !== null) seen.limit ??= limit[1] ?? "unnamed";
    else if (encrypted !== null) seen.encrypted ??= (encrypted[1] ?? "unnamed").toLowerCase();
    else seen.found.add(name);
  }
  return new Map(
    files.map(([number, path], i): [string, EngineResult] => {
      const seen = byPath.get(path) as Seen;
      if (seen.found.size > 0) return [number, { result: "found", findings: [...seen.found] }];
      if (seen.encrypted !== null) return [number, { result: "encrypted", type: seen.encrypted }];
      if (seen.limit !== null) return [number, limited(seen.limit)];
      if (seen.ok) return [number, { result: "clean" }];
      if (stopped && !seen.named) return [number, i === 0 ? limited("ScanTime") : { result: "not-run" }];
      return [number, engineError];
    }),
  );
}

const limited = (limit: string): EngineResult => ({ result: "unknown", cause: { code: "limit-reached", limit } });

const unopenable: EngineResult = { result: "unknown", cause: { code: "unopenable", type: "rar" } };
const engineError: EngineResult = { result: "unknown", cause: { code: "engine-error" } };

/** How a RAR begins, in each of its two forms. */
const RAR = [Buffer.from("Rar!\x1a\x07\x00", "latin1"), Buffer.from("Rar!\x1a\x07\x01\x00", "latin1")];

/** Whether compressed bytes of the file, from `start` and before `end`, hold a RAR once expanded: null when they come to
 *  more than `most` bytes, else that and how many bytes they came to. Bytes that do not expand are ClamAV's to judge. */
async function expandedHolds(
  path: string,
  start: number,
  end: number,
  how: "deflate" | "gzip",
  most: number,
): Promise<{ readonly rar: boolean; readonly bytes: number } | null> {
  if (end <= start) return { rar: false, bytes: 0 };
  const source = createReadStream(path, { start, end: end - 1 });
  const expanded = how === "gzip" ? createGunzip() : createInflateRaw();
  const holds = seeker(RAR);
  let bytes = 0;
  try {
    source.on("error", (e) => expanded.destroy(e));
    for await (const piece of source.pipe(expanded)) {
      bytes += (piece as Buffer).length;
      if (holds(piece as Buffer)) return { rar: true, bytes };
      if (bytes > most) return null;
    }
  } catch {
    // What had expanded has been looked through.
  } finally {
    source.destroy();
    expanded.destroy();
  }
  return { rar: false, bytes };
}

/** A RAR among a ZIP's compressed members, looked for within the bytes ClamAV is told it may expand. */
async function rarInMembers(
  path: string,
  file: FileHandle,
  size: number,
  entries: readonly ZipEntry[],
  limits: RunLimits,
): Promise<EngineResult | null> {
  let left = limits.totalBytes;
  for (const e of entries) {
    if (e.method !== 8) continue;
    const data = await dataStart(file, e);
    if (data === null) continue;
    const looked = await expandedHolds(path, data.at, Math.min(size, data.at + e.compressed), "deflate", left);
    if (looked === null) return limited("ExpandedBytes");
    if (looked.rar) return unopenable;
    left -= looked.bytes;
  }
  return null;
}

/** What the image can tell of a file beside ClamAV's word: a ZIP with an encrypted member, an encrypted Office document,
 *  a RAR, which this ClamAV cannot unpack, wherever it stands in the file or in what a ZIP or gzip file expands to, or a
 *  ZIP too large to look through. Null when there is nothing. A RAR inside another kind of compressed archive is not
 *  seen here. */
async function lookedAt(path: string, limits: RunLimits): Promise<EngineResult | null> {
  try {
    const file = await open(path, "r");
    try {
      return await lookedIn(path, file, limits);
    } finally {
      await file.close();
    }
  } catch {
    // A file that cannot be looked at is not known to be clean, and its trouble is its own, not the run's.
    return engineError;
  }
}

async function lookedIn(path: string, file: FileHandle, limits: RunLimits): Promise<EngineResult | null> {
  const { size } = await file.stat();
  const head = Buffer.alloc(Math.min(size, 8));
  await file.read(head, 0, head.length, 0);
  let entries: readonly ZipEntry[] = [];
  if (head[0] === 0x50 && head[1] === 0x4b) {
    const directory = await zipDirectory(file, size, limits.files, limits.directoryBytes);
    if (directory.over) return limited("ZipDirectory");
    entries = directory.entries;
    if (entries.some(isEncrypted)) return { result: "encrypted", type: "zip" };
  }
  if (head.equals(OLE2) && (await fileHolds(file, size, ENCRYPTED_PACKAGE))) {
    return { result: "encrypted", type: "office" };
  }
  if (await fileHolds(file, size, ...RAR)) return unopenable;
  if (head[0] === 0x1f && head[1] === 0x8b) {
    const looked = await expandedHolds(path, 0, size, "gzip", limits.totalBytes);
    if (looked === null) return limited("ExpandedBytes");
    return looked.rar ? unopenable : null;
  }
  return rarInMembers(path, file, size, entries, limits);
}

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
/** One file's result from the two: a finding stands, and otherwise what the image saw replaces a clean or an undecided
 *  word, though a look that itself came to nothing never hides what ClamAV did say. */
function settled(engine: EngineResult, seen: EngineResult | null): EngineResult {
  if (seen === null || engine.result === "found" || engine.result === "encrypted") return engine;
  const lookEnded = seen.result === "unknown" && seen.cause.code !== "unopenable";
  return lookEnded && engine.result !== "clean" ? engine : seen;
}

async function scanFiles(folder: string, set: string, limits: RunLimits): Promise<Record<string, EngineResult>> {
  const numbers = (await readdir(folder)).filter((n) => /^\d+$/.test(n)).sort((a, b) => Number(a) - Number(b));
  if (numbers.length === 0) return {};
  const files = numbers.map((n) => [n, join(folder, n)] as const);
  const flags = LIMIT_NAMES.flatMap((n) => (LIMIT_FLAGS[n] === undefined ? [] : [`--${LIMIT_FLAGS[n]}=${limits[n]}`]));
  const ran = await run(
    program("CLAMSCAN", "clamscan"),
    [...FIXED_FLAGS, ...flags, `--database=${set}`, ...files.map(([, path]) => path)],
    limits.scanMs + killGraceMs(),
  );
  const results = readRun(ran.out, files, ran.timedOut);
  const out: Record<string, EngineResult> = {};
  for (const [number, path] of files) {
    const engine = results.get(number) as EngineResult;
    out[number] = engine.result === "not-run" ? engine : settled(engine, await lookedAt(path, limits));
  }
  return out;
}

async function verifyFile(path: string): Promise<FileVerified> {
  const { code, out } = await run(program("SIGTOOL", "sigtool"), ["--info", path], 120_000);
  const field = (name: string): string | null => new RegExp(`^${name}:\\s*(.+)$`, "m").exec(out)?.[1]?.trim() ?? null;
  return {
    verified: code === 0 && /^Verification OK/m.test(out),
    version: field("Version"),
    buildTime: field("Build time"),
  };
}

async function digests(folder: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const name of (await readdir(folder)).filter((n) => DATABASE.test(n)).sort()) {
    const hash = createHash("sha256");
    await pipeline(createReadStream(join(folder, name)), hash);
    out.set(name, hash.digest("hex"));
  }
  return out;
}

// canon:yb6yrq — The built-in scanner, the renderer and the catalog
/** ClamAV's own updater, stating its own identity, brings the folder's databases up to date from ClamAV's host: files
 *  handed over before are patched, the rest fetched whole. */
async function update(folder: string): Promise<Updated> {
  await mkdir(folder, { recursive: true });
  const before = await digests(folder);
  const config = join(folder, "freshclam.conf");
  await writeFile(
    config,
    [
      `DatabaseDirectory ${folder}`,
      "DatabaseMirror database.clamav.net",
      "DNSDatabaseInfo current.cvd.clamav.net",
      "CompressLocalDatabase no",
      "Foreground yes",
      "",
    ].join("\n"),
  );
  const ran = await run(
    program("FRESHCLAM", "freshclam"),
    [`--config-file=${config}`, `--datadir=${folder}`, "--stdout", "--no-warnings"],
    UPDATE_MS,
  );
  const after = await digests(folder);
  const files = [...after.keys()];
  const databases = new Set(files.map((n) => n.split(".")[0]));
  if (ran.code === 0 && ["main", "daily", "bytecode"].every((d) => databases.has(d))) {
    return { ok: true, files, changed: files.filter((n) => after.get(n) !== before.get(n)) };
  }
  const lines = `${ran.err}\n${ran.out}`.replaceAll(folder, "").split("\n");
  const telling = lines.map((l) => l.trim()).filter((l) => /error|fail|refus|forbidden|403|429|cool|connect/i.test(l));
  const ended = ran.timedOut ? `stopped after ${UPDATE_MS} ms` : `exit ${ran.code}`;
  return { ok: false, code: "mirror-refused", said: [ended, ...telling.slice(-2)].join(" | ").slice(0, 300) };
}

/** What one running server holds: the set in use, each job's folder, and the runs under way. */
interface Held {
  set: string | null;
  readonly jobs: Map<string, Promise<string>>;
  readonly runs: Set<Promise<unknown>>;
}

const root = (): string => process.env.SCANNER_ROOT ?? "/var/lib/file-scanner";
const setFolder = (set: string): string => join(root(), "sigs", set);
const receiptFolder = (set: string, receipt: string): string => join(root(), "receipts", `${set}.${receipt}`);
const verifyFolder = (id: string): string => join(root(), "verify", id);
const updateFolder = (id: string): string => join(root(), "update", id);

const done = (res: ServerResponse, body: object = { ok: true }, status = 200): true => {
  json(res, status, body);
  return true;
};

async function signatures(
  held: Held,
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
  [set, receipt, file]: readonly string[],
): Promise<boolean> {
  if (set === undefined) {
    if (req.method !== "GET") return false;
    return done(res, { ok: true, set: held.set, engineVersion: await engineVersion() });
  }
  if (receipt === undefined || file === undefined) return false;
  const folder = receiptFolder(set, receipt);
  if (req.method === "PUT") {
    await receive(req, join(folder, file));
    return done(res);
  }
  if (req.method !== "POST" || file !== "load") return false;
  // Two calls may hand the same set over at once, each in a folder of its own, and a set takes its place only whole:
  // a set short of a file would pass what that file's signatures would have found.
  const wanted = (url.searchParams.get("files") ?? "").split(",").sort();
  const here = (await readdir(folder).catch((): string[] => [])).sort();
  if (held.set !== set) {
    if (wanted.join() !== here.join()) return done(res, { ok: false, code: "set-incomplete" }, 409);
    const old = held.set;
    await mkdir(join(root(), "sigs"), { recursive: true });
    await rm(setFolder(set), { recursive: true, force: true });
    await rename(folder, setFolder(set));
    held.set = set;
    // A run that began on the old set may still be reading it, and the new one is not made to wait for that.
    if (old !== null) {
      void Promise.allSettled([...held.runs])
        .then(() => removeFolder(setFolder(old)))
        .catch(() => {});
    }
  }
  await removeFolder(folder);
  return done(res);
}

async function job(
  held: Held,
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
  [id, part]: readonly string[],
): Promise<boolean> {
  if (id === undefined) return false;
  const numbered = part !== undefined && /^\d+$/.test(part);
  if (req.method === "PUT" && numbered) {
    const made = held.jobs.get(id) ?? freshFolder("job-");
    held.jobs.set(id, made);
    await receive(req, join(await made, part));
    return done(res);
  }
  const folder = await held.jobs.get(id);
  if (req.method === "DELETE" && (numbered || part === undefined)) {
    if (folder !== undefined) {
      if (part === undefined) held.jobs.delete(id);
      await rm(part === undefined ? folder : join(folder, part), { recursive: true, force: true });
    }
    return done(res);
  }
  if (req.method !== "POST" || part !== "scan") return false;
  held.jobs.delete(id);
  const [status, body] = await scanJob(held, url, folder).finally(async () => {
    if (folder !== undefined) await removeFolder(folder);
  });
  return done(res, body, status);
}

/** One run over a job's copies: its status and its answer, sent only once the copies are gone. */
async function scanJob(held: Held, url: URL, folder: string | undefined): Promise<readonly [number, object]> {
  const limits = limitsOf(url.searchParams.get("limits"));
  if (limits === null) return [400, { ok: false, code: "limits-missing" }];
  const set = url.searchParams.get("set");
  if (set === null || set !== held.set) return [409, { ok: false, code: "set-not-held" }];
  const scanning: Promise<Record<string, EngineResult>> =
    folder === undefined ? Promise.resolve({}) : scanFiles(folder, setFolder(set), limits);
  held.runs.add(scanning);
  try {
    return [200, { ok: true, engineVersion: await engineVersion(), results: await scanning }];
  } finally {
    held.runs.delete(scanning);
  }
}

async function verify(req: IncomingMessage, res: ServerResponse, [id, file]: readonly string[]): Promise<boolean> {
  if (id === undefined) return false;
  const folder = verifyFolder(id);
  if (req.method === "PUT" && file !== undefined) {
    await receive(req, join(folder, file));
    return done(res);
  }
  if (req.method !== "POST" || file !== undefined) return false;
  try {
    const files: Record<string, FileVerified> = {};
    for (const name of await readdir(folder).catch((): string[] => [])) {
      files[name] = await verifyFile(join(folder, name));
    }
    return done(res, { ok: true, files });
  } finally {
    await removeFolder(folder);
  }
}

async function updating(req: IncomingMessage, res: ServerResponse, [id, file]: readonly string[]): Promise<boolean> {
  if (id === undefined || (file !== undefined && !DATABASE.test(file))) return false;
  const folder = updateFolder(id);
  if (file === undefined) {
    if (req.method === "DELETE") {
      await removeFolder(folder);
      return done(res);
    }
    if (req.method !== "POST") return false;
    const updated = await update(folder);
    if (!updated.ok) await removeFolder(folder);
    return done(res, updated);
  }
  if (req.method === "PUT") {
    await receive(req, join(folder, file));
    return done(res);
  }
  if (req.method !== "GET") return false;
  const held = await stat(join(folder, file)).catch(() => null);
  if (held === null) return false;
  res.writeHead(200, { "content-type": "application/octet-stream", "content-length": String(held.size) });
  await pipeline(createReadStream(join(folder, file)), res);
  return true;
}

/** Starts the server; each keeps its own state, so nothing is carried from one container's life to the next. */
export function start(port: number, host?: string): Promise<Server> {
  const held: Held = { set: null, jobs: new Map(), runs: new Set() };
  return serve(
    port,
    async (req, res, url) => {
      const [first, ...rest] = url.pathname.split("/").filter((p) => p !== "");
      if (!rest.every((p) => NAME.test(p)) || rest.length > 3) return false;
      if (first === "sigs") return signatures(held, req, res, url, rest);
      if (first === "job") return job(held, req, res, url, rest);
      if (first === "verify") return verify(req, res, rest);
      if (first === "update") return updating(req, res, rest);
      return false;
    },
    host,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) await start(Number(process.env.PORT ?? 8080));

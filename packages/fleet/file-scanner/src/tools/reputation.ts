// Web reputation. Two lookups exist: Cloudflare's, which is told the address in the team's own account, and Google Web
// Risk's, which keeps lists of hash prefixes in the team's file store, looks the address up in them there, and sends
// the maker a matching prefix, never the address, to confirm it.

import { createHash } from "node:crypto";
import type { ListError, ListRefreshed, ListState } from "../../contract.ts";
import { scannerLimits } from "../limits.ts";
import { deleteOwn, foldersIn, type OwnKey, readOwn, writeOwn } from "../store.ts";
import { isFields } from "../wire.ts";
import type { Call, ReputationAdapter } from "./adapter.ts";
import {
  base64,
  fieldsOf,
  firstOf,
  type Json,
  jsonOf,
  NoAnswer,
  noAnswer,
  serviceRefused,
  textOf,
  textsOf,
  under,
} from "./net.ts";

/** The names in one of Cloudflare's lists, an entry without one by its number; none when the list is left out. */
function namesOf(v: unknown): string[] {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) throw serviceRefused(200);
  return v.map((x) => {
    const name = textOf(x) ?? textOf(fieldsOf(x).name) ?? textOf(fieldsOf(x).id);
    if (name === null) throw serviceRefused(200);
    return name;
  });
}

const cloudflare: ReputationAdapter = {
  privacy: "own-cloudflare-account",
  async look({ tool, net }, _store, address) {
    const url = new URL(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(tool.setting("account_id"))}/intel/url`,
    );
    url.searchParams.set("url", address);
    const authorization = `Bearer ${tool.credential("api_token")}`;
    const answer = await jsonOf(await net.http(url.href, { headers: { authorization } }));
    // An answer that is not the maker's success says nothing of the address, which is not that it has no risk.
    const { success, result } = answer;
    if (success !== true || !(Array.isArray(result) || isFields(result))) throw serviceRefused(200);
    const about = Array.isArray(result) ? firstOf(answer, "result") : result;
    return { categories: namesOf(about.content_categories), risks: namesOf(about.risk_types) };
  },
};

// Google Web Risk, by its Update API.

const API = "https://webrisk.googleapis.com/v1";
const THREATS = ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"] as const;
type Threat = (typeof THREATS)[number];

/** One threat's list as it is stored: sorted hash prefixes in hexadecimal, and the maker's token for the next update. */
interface List {
  readonly token: string | null;
  readonly prefixes: readonly string[];
}

/** What is kept of a tool's lists: the ones in use, and the last failure since. */
interface Kept {
  readonly keys: Readonly<Record<Threat, OwnKey>> | null;
  readonly version: string | null;
  readonly fetchedAt: string | null;
  readonly lastError: ListError | null;
}

const keptKey = (id: string): OwnKey => `reputation/${id}/state.json`;

const unreadable = (): NoAnswer => noAnswer("list-unreadable");

function bytesOf(text: string): Buffer {
  const bytes = Buffer.from(text, "base64");
  if (bytes.toString("base64").replace(/=+$/, "") !== text.replace(/=+$/, "")) throw unreadable();
  return bytes;
}

/** The prefixes an update adds: runs of prefixes, each run of one size. */
function addedBy(update: Json): string[] {
  const { rawHashes = [] } = under(update, "additions");
  if (!Array.isArray(rawHashes)) throw unreadable();
  return rawHashes.flatMap((run: unknown) => {
    const { prefixSize, rawHashes: raw } = fieldsOf(run);
    const size = Number(prefixSize);
    if (typeof raw !== "string" || !Number.isInteger(size) || size < 4 || size > 32) throw unreadable();
    const bytes = bytesOf(raw);
    if (bytes.length % size !== 0) throw unreadable();
    return Array.from({ length: bytes.length / size }, (_, i) =>
      bytes.subarray(i * size, (i + 1) * size).toString("hex"),
    );
  });
}

/** A list after an update: started afresh on a reset, else less the entries it removes, by their place in the sorted
 *  list; then with the ones it adds, sorted, as the maker's checksum is taken over it. */
function updated(old: List | null, update: Json): string[] {
  const base = update.responseType === "RESET" ? [] : (old?.prefixes ?? []);
  const { indices } = under(under(update, "removals"), "rawIndices");
  const gone = new Set(Array.isArray(indices) ? indices.map(Number) : []);
  const prefixes = [...new Set([...base.filter((_, i) => !gone.has(i)), ...addedBy(update)])].sort();
  const sum = createHash("sha256");
  for (const p of prefixes) sum.update(p, "hex");
  if (textOf(under(update, "checksum").sha256) !== sum.digest("base64")) throw noAnswer("list-checksum-mismatch");
  return prefixes;
}

const auth = ({ tool }: Call): Record<string, string> => ({ "x-goog-api-key": tool.credential("api_key") });

async function refresh(call: Call, store: R2Bucket): Promise<ListRefreshed | (ListError & { readonly ok: false })> {
  const { deps, tool, net } = call;
  const before = await readOwn<Kept>(store, keptKey(tool.id));
  const keep = (kept: Kept): Promise<void> => writeOwn(store, keptKey(tool.id), JSON.stringify(kept));
  const folder = `reputation/${tool.id}/${deps.id()}` as const;
  const stored: OwnKey[] = [];
  try {
    const tokens: (string | null)[] = [];
    for (const threat of THREATS) {
      const old = before?.keys ? await readOwn<List>(store, before.keys[threat]) : null;
      const query = new URLSearchParams({ threatType: threat, "constraints.supportedCompressions": "RAW" });
      if (old?.token) query.set("versionToken", old.token);
      const answer = await jsonOf(await net.http(`${API}/threatLists:computeDiff?${query}`, { headers: auth(call) }));
      const list: List = { token: tool.withhold(textOf(answer.newVersionToken)), prefixes: updated(old, answer) };
      const key: OwnKey = `${folder}/${threat}.json`;
      stored.push(key);
      await writeOwn(store, key, JSON.stringify(list));
      tokens.push(list.token);
    }
    const version = createHash("sha256").update(tokens.join(":")).digest("hex").slice(0, 16);
    const fetchedAt = new Date(deps.now()).toISOString();
    const keys = Object.fromEntries(THREATS.map((t, i) => [t, stored[i]])) as Record<Threat, OwnKey>;
    await keep({ keys, version, fetchedAt, lastError: null });
    for (const key of Object.values(before?.keys ?? {})) await deleteOwn(store, key);
    return { ok: true, version, fetchedAt };
  } catch (e) {
    for (const key of stored) await deleteOwn(store, key);
    if (!(e instanceof NoAnswer)) throw e;
    const { ok, ...lastError } = e.refusal as ListError & { readonly ok: false };
    await keep({ ...(before ?? { keys: null, version: null, fetchedAt: null }), lastError });
    return { ok, ...lastError };
  }
}

/** The forms of an address the lists are made over: its host and up to four of the domains above it, each with its
 *  path, whole and by its folders. The forms, and how an address is first brought to one spelling, are the maker's. */
function formsOf(address: string): string[] {
  const url = new URL(address);
  const rest = plainly(url.pathname + url.search);
  const mark = rest.indexOf("?");
  const path = escaped(resolved(mark < 0 ? rest : rest.slice(0, mark)));
  const query = mark < 0 ? "" : escaped(rest.slice(mark));
  const host = url.hostname.replace(/^\.+|\.+$/g, "").replace(/\.{2,}/g, ".");
  const labels = host.split(".");
  const hosts = [host];
  if (!/^[\d.]+$/.test(host) && !host.startsWith("[")) {
    for (let n = Math.min(5, labels.length - 1); n >= 2; n--) hosts.push(labels.slice(-n).join("."));
  }
  const folders = path.split("/").slice(1, -1);
  const paths = [path + query, path, "/"];
  for (let i = 1; i <= Math.min(3, folders.length); i++) paths.push(`/${folders.slice(0, i).join("/")}/`);
  return [...new Set(hosts.flatMap((h) => paths.map((p) => h + p)))];
}

/** The text with its percent-escapes undone until none is left, one character a byte. */
function plainly(text: string): string {
  const once = text.replace(/%([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
  return once === text ? text : plainly(once);
}

const escaped = (text: string): string =>
  text.replace(/[^\x21-\x7e]|[%#]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);

/** A path with its `.` and `..` steps taken and its runs of slashes made one. */
function resolved(path: string): string {
  const steps: string[] = [];
  const parts = path.split("/").slice(1);
  for (const [i, part] of parts.entries()) {
    const last = i === parts.length - 1;
    if (part === "..") steps.pop();
    if (part === "." || part === "..") {
      if (last) steps.push("");
    } else if (part !== "" || last) steps.push(part);
  }
  return `/${steps.join("/")}`;
}

const webRisk: ReputationAdapter = {
  privacy: "hash-prefix",
  refresh,
  async look(call, store, address) {
    const kept = store && (await readOwn<Kept>(store, keptKey(call.tool.id)));
    if (!store || !kept?.keys || kept.fetchedAt === null) throw noAnswer("list-absent");
    if (!(Date.parse(kept.fetchedAt) >= call.deps.now() - scannerLimits.listMaxAgeMs)) throw noAnswer("list-stale");
    const hashes = formsOf(address).map((f) => createHash("sha256").update(f, "latin1").digest("hex"));
    const matched = new Set<string>();
    for (const threat of THREATS) {
      const list = await readOwn<List>(store, kept.keys[threat]);
      if (list === null) throw noAnswer("list-absent");
      const prefixes = new Set(list.prefixes);
      const sizes = new Set(list.prefixes.map((p) => p.length));
      for (const hash of hashes) {
        for (const size of sizes) if (prefixes.has(hash.slice(0, size))) matched.add(hash.slice(0, size));
      }
    }
    const risks = new Set<string>();
    for (const prefix of matched) {
      const query = new URLSearchParams({ hashPrefix: base64(Buffer.from(prefix, "hex")) });
      for (const threat of THREATS) query.append("threatTypes", threat);
      const answer = await jsonOf(await call.net.http(`${API}/hashes:search?${query}`, { headers: auth(call) }));
      for (const threat of Array.isArray(answer.threats) ? answer.threats : []) {
        const { hash, threatTypes } = fieldsOf(threat);
        if (typeof hash !== "string" || !hashes.includes(Buffer.from(hash, "base64").toString("hex"))) continue;
        for (const name of textsOf(threatTypes)) risks.add(name);
      }
    }
    return { categories: [], risks: [...risks].sort() };
  },
};

// canon:nnpd3w — Web reputation is looked up without the address leaving the team
export const reputations = {
  "cloudflare-intel": cloudflare,
  "google-web-risk": webRisk,
} satisfies Readonly<Record<string, ReputationAdapter>>;

/** The state of every list the file store holds. */
export async function listStates(store: R2Bucket | null): Promise<ListState[]> {
  if (store === null) return [];
  const states: ListState[] = [];
  for (const id of await foldersIn(store, "reputation/")) {
    const kept = await readOwn<Kept>(store, keptKey(id));
    if (kept === null) continue;
    states.push({ id, version: kept.version, fetchedAt: kept.fetchedAt, lastError: kept.lastError });
  }
  return states;
}

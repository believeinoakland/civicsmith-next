// Stand-ins for the outside tools, one per catalog entry, each written from its maker's documented interface as its
// adapter is. Each checks the call's own authentication, answers as the maker would, and keeps what it was sent for a
// case to look through. No test calls the real ones.

import { createHash } from "node:crypto";
import {
  fileScanner,
  type OfferedToolId,
  type SharingStatement,
  type ToolCall,
  type ToolEntry,
  type ToolStatement,
} from "../../contract.ts";
import type { Connect, Deps } from "../../src/deps.ts";
import { handle } from "../../src/handler.ts";
import { catalogOf, entries } from "../../src/tools/catalog.ts";
import { bytesOf, EICAR, holds, json, textOf, type World, watched, world } from "./world.ts";

/** One request as it was received. */
export interface Received {
  readonly url: URL;
  readonly method: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly bytes: Uint8Array;
  readonly text: string;
}

/** How the makers behave: what they say of their private mode, and whether a sandbox has finished. */
export interface Mood {
  mode: "private" | "unconfirmed" | "contradicted";
  running: boolean;
  /** What the reputation list's maker sends wrongly, if anything. */
  list: "sound" | "bad-checksum" | "unreadable";
  /** Answers given in place of a host's own. */
  readonly instead: Map<string, (r: Received) => Response>;
}

/** A credential that names itself, so that a leaked one is found by looking for `SECRET`. */
const secret = (tool: string, ...names: string[]): Record<string, string> =>
  Object.fromEntries(names.map((n) => [n, `SECRET-${tool}-${n}`]));

export const STATEMENT: ToolStatement = {
  recipient: "the organization",
  region: "its own servers",
  fileRetention: "not kept",
  resultRetention: "not kept",
  ownServers: true,
  sharing: "none",
};

/** An entry with its maker's sample sharing given, in words made up for the tests. */
export const sharingAs = (entry: ToolEntry, sharing: SharingStatement): ToolEntry => ({
  ...entry,
  handling: { ...entry.handling, sharing },
});

const KEEPS: readonly OfferedToolId[] = ["sophos-intelix", "wildfire"];

/** The catalog as it would be had every maker of a tool sent samples stated its sharing, so that each adapter can be
 *  called. */
export const everyMakerStated = catalogOf(
  entries.map((e) =>
    e.generic || e.handling.sharing.value === "no-sample-sent"
      ? e
      : sharingAs(e, {
          value: KEEPS.includes(e.tool) ? "maker-research" : "none",
          said: { page: "https://maker.example/", readOn: "2026-10-07", words: "made up for the tests" },
        }),
  ),
);

const pem = async (): Promise<string> => {
  const algorithm = {
    name: "RSASSA-PKCS1-v1_5",
    hash: "SHA-256",
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
  };
  const pair = (await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"])) as CryptoKeyPair;
  const key = (await crypto.subtle.exportKey("pkcs8", pair.privateKey)) as ArrayBuffer;
  return `-----BEGIN PRIVATE KEY-----\n${Buffer.from(key).toString("base64")}\n-----END PRIVATE KEY-----\n`;
};

/** A call naming each tool, as the main program would make it. */
export async function calls(): Promise<Record<OfferedToolId, ToolCall>> {
  const account = { client_email: "counts@project.example", private_key: await pem(), note: "SECRET-secops" };
  const given: Record<OfferedToolId, Omit<ToolCall, "tool" | "id">> = {
    scanii: { region: "eu1", credentials: secret("scanii", "api_key", "api_secret") },
    "metadefender-cloud": { credentials: secret("cloud", "api_key") },
    "metadefender-core": { host: "core.example.org", credentials: secret("core", "api_key") },
    icap: { host: "icap.example.org", settings: { engines: ["c-icap with ClamAV"], handling: STATEMENT } },
    "defender-storage": {
      credentials: secret("azure", "client_id", "client_secret"),
      settings: { tenant_id: "tenant-1", storage_account: "orgscans", container: "scans" },
    },
    "sophos-intelix": {
      region: "de",
      credentials: secret("intelix", "client_id", "client_secret"),
      handlingConfirmed: true,
    },
    "opswat-deep-cdr": { region: "cloud", credentials: secret("cdr", "api_key") },
    "glasswall-halo": { host: "halo.example.org", credentials: secret("halo", "api_token") },
    "joe-sandbox": { credentials: secret("joe", "api_key") },
    vmray: { region: "de", credentials: secret("vmray", "api_key") },
    "falcon-sandbox": { region: "eu-1", credentials: secret("falcon", "client_id", "client_secret") },
    wildfire: { region: "eu", credentials: secret("wildfire", "api_key"), handlingConfirmed: true },
    "cloudflare-intel": {
      credentials: secret("cloudflare", "api_token"),
      settings: { account_id: "0123456789abcdef0123456789abcdef" },
    },
    "google-web-risk": { credentials: secret("webrisk", "api_key") },
    "splunk-hec": { host: "splunk.example.org", credentials: secret("splunk", "hec_token") },
    sentinel: {
      credentials: secret("azure", "client_id", "client_secret"),
      settings: {
        tenant_id: "tenant-1",
        endpoint: "dce-1.region-1.ingest.monitor.azure.com",
        dcr_id: "dcr-1",
        stream: "Custom-Counts",
      },
    },
    "google-secops": {
      region: "europe",
      credentials: { service_account_key: JSON.stringify(account) },
      settings: { project: "p1", location: "eu", instance: "i1", log_type: "COUNTS" },
    },
    elastic: { host: "elastic.example.org:9200", credentials: secret("elastic", "api_key") },
    "syslog-tls": { host: "syslog.example.org", settings: { handling: STATEMENT } },
    "https-webhook": {
      host: "hook.example.org",
      credentials: secret("hook", "token"),
      settings: { path: "/intake", handling: STATEMENT },
    },
  };
  return Object.fromEntries(
    Object.entries(given).map(([tool, call]) => [tool, { tool, id: `team-${tool}`, ...call }]),
  ) as Record<OfferedToolId, ToolCall>;
}

/** A document the rebuilding tools take, with a macro for them to remove. */
export const MACRO_DOCUMENT = bytesOf("PK a document with word/vbaProject.bin in it");
const MACRO = "vbaProject.bin";

export const LISTED = "http://testsafebrowsing.appspot.com/s/malware.html";
const sha256 = (s: string): Buffer => createHash("sha256").update(s).digest();
const listedHash = sha256("testsafebrowsing.appspot.com/s/malware.html");
const PREFIXES = [listedHash.subarray(0, 4), sha256("decoy.example/").subarray(0, 4)];
const checksum = (prefixes: readonly Buffer[]): string =>
  createHash("sha256")
    .update(Buffer.concat([...prefixes].sort(Buffer.compare)))
    .digest("base64");

const xml = (text: string): Response => new Response(text, { headers: { "content-type": "application/xml" } });
const denied = (): Response => json({ error: "unauthorized" }, 401);
const formOf = (r: Received): Record<string, string> => Object.fromEntries(new URLSearchParams(r.text));

export function makers(mood: Mood): { readonly seen: Received[]; readonly fetch: Deps["fetch"] } {
  const seen: Received[] = [];
  const held = new Map<string, Uint8Array>();
  const infected = (id: string): boolean => holds(held.get(id) ?? new Uint8Array(), EICAR);
  const bearer = (r: Received, token: string): boolean => r.headers.authorization === `Bearer ${token}`;

  const metadefender =
    (base: string, key: readonly string[]) =>
    (r: Received): Response => {
      const path = r.url.pathname.replace(base, "");
      if (!key.includes(r.headers.apikey ?? "")) return denied();
      if (path === "/apikey/") return json({ paid_mode: mood.mode !== "unconfirmed", private_scanning: true });
      if (path === "/file" && r.method === "POST") {
        held.set("md", r.bytes);
        return json({ data_id: "md", ...(mood.mode === "contradicted" ? { sample_sharing: 1 } : {}) });
      }
      if (path === "/file/converted/md") {
        return new Response("rebuilt document", { headers: { "content-type": "application/msword" } });
      }
      const bad = infected("md");
      const file = held.get("md") ?? new Uint8Array();
      const engine = (threat: string) => ({ scan_result_i: bad ? 1 : 0, threat_found: bad ? threat : "" });
      const takes = holds(file, "PK");
      return json({
        scan_results: {
          progress_percentage: 100,
          scan_details: {
            ClamAV: { ...engine("Eicar-Test-Signature"), def_time: "2026-10-06T00:00:00Z", eng_version: "1.4.3" },
            Bitdefender: engine("EICAR-Test-File"),
            "Some New Engine": { scan_result_i: 0, threat_found: "" },
          },
        },
        sanitized: takes
          ? {
              result: "Allowed",
              progress_percentage: 100,
              details: holds(file, MACRO) ? [{ action: "removed", object_name: "Macro" }] : [],
            }
          : { result: "Error", reason: "Unsupported file type", progress_percentage: 100 },
      });
    };

  const routes: Record<string, (r: Received) => Response> = {
    "api-eu1.scanii.com": (r) =>
      r.headers.authorization === `Basic ${btoa("SECRET-scanii-api_key:SECRET-scanii-api_secret")}`
        ? json({ id: "s-1", findings: holds(r.bytes, EICAR) ? ["content.malicious.eicar"] : ["content.image"] }, 201)
        : denied(),
    "api.metadefender.com": metadefender("/v4", ["SECRET-cloud-api_key", "SECRET-cdr-api_key"]),
    "core.example.org": metadefender("", ["SECRET-core-api_key"]),
    "login.microsoftonline.com": (r) =>
      formOf(r).client_secret === "SECRET-azure-client_secret" ? json({ access_token: "azure-token" }) : denied(),
    "orgscans.blob.core.windows.net": (r) => {
      if (!bearer(r, "azure-token")) return denied();
      if (r.method === "PUT") {
        held.set(r.url.pathname, r.bytes);
        return new Response(null, { status: 201 });
      }
      if (r.method === "DELETE") {
        held.delete(r.url.pathname);
        return new Response(null, { status: 202 });
      }
      const value = infected(r.url.pathname) ? "Malicious" : "No threats found";
      return xml(
        `<Tags><TagSet><Tag><Key>Malware Scanning scan result</Key><Value>${value}</Value></Tag></TagSet></Tags>`,
      );
    },
    "api.labs.sophos.com": (r) =>
      r.headers.authorization === `Basic ${btoa("SECRET-intelix-client_id:SECRET-intelix-client_secret")}`
        ? json({ access_token: "intelix-token" })
        : denied(),
    "de.api.labs.sophos.com": (r) => {
      if (r.headers.authorization !== "intelix-token") return denied();
      if (r.url.pathname === "/analysis/file/static/v1") {
        held.set("static", r.bytes);
        return json({ jobId: "static", jobStatus: "IN_PROGRESS" }, 202);
      }
      if (r.url.pathname === "/analysis/file/dynamic/v1") {
        held.set("dynamic", r.bytes);
        return json({ jobId: "dynamic", jobStatus: "IN_PROGRESS" }, 202);
      }
      const job = r.url.pathname.split("/").pop() ?? "";
      if (job === "dynamic" && mood.running) return json({ jobStatus: "IN_PROGRESS" });
      const report = infected(job)
        ? { score: 5, malwareName: "EICAR-AV-Test" }
        : { score: job === "static" ? 100 : 25, sha256: "ab".repeat(32) };
      return json({ jobId: job, jobStatus: "SUCCESS", report });
    },
    "halo.example.org": (r) => {
      if (!bearer(r, "SECRET-halo-api_token")) return denied();
      if (!holds(r.bytes, "PK")) return json({ error: "unsupported" }, 415);
      const removed = holds(r.bytes, MACRO) ? ["Macro"] : [];
      return new Response("rebuilt by halo", {
        headers: { "content-type": "application/msword", "x-sanitisation-items": JSON.stringify(removed) },
      });
    },
    "jbxcloud.joesecurity.org": (r) => {
      if (!r.text.includes("SECRET-joe-api_key")) return denied();
      const path = r.url.pathname.replace("/api/v2/", "");
      if (path === "account/info") return json({ data: { type: mood.mode === "unconfirmed" ? "basic" : "light" } });
      if (path === "submission/new") {
        held.set("joe", r.bytes);
        return json({ data: { submission_id: "joe-1", public: mood.mode === "contradicted" } });
      }
      if (mood.running) return json({ data: { status: "running" } });
      const analysis = infected("joe")
        ? { detection: "malicious", classification: "EICAR test file" }
        : { detection: "clean", classification: "" };
      return json({
        data: { status: "finished", most_relevant_analysis: analysis, analyses: [{ sha256: "cd".repeat(32) }] },
      });
    },
    "eu.cloud.vmray.com": (r) => {
      if (r.headers.authorization !== "api_key SECRET-vmray-api_key") return denied();
      if (r.url.pathname === "/rest/sample/submit") {
        held.set("vmray", r.bytes);
        return json({ data: { submissions: [{ submission_id: 11 }], samples: [{ sample_id: 22 }] } });
      }
      if (r.url.pathname === "/rest/submission/11") return json({ data: { submission_finished: !mood.running } });
      const names = infected("vmray") ? ["EICAR"] : [];
      const verdict = infected("vmray") ? "malicious" : "clean";
      return json({
        data: { sample_verdict: verdict, sample_threat_names: names, sample_sha256hash: "ef".repeat(32) },
      });
    },
    "api.eu-1.crowdstrike.com": (r) => {
      const { pathname } = r.url;
      if (pathname === "/oauth2/token") {
        return formOf(r).client_secret === "SECRET-falcon-client_secret"
          ? json({ access_token: "falcon-token" })
          : denied();
      }
      if (!bearer(r, "falcon-token")) return denied();
      if (pathname === "/falconx/entities/settings/v1") {
        return json({ resources: [{ community_access: mood.mode === "unconfirmed" }] });
      }
      if (pathname === "/samples/entities/samples/v2") {
        held.set("falcon", r.bytes);
        return json({ resources: [{ sha256: "12".repeat(32), is_confidential: mood.mode !== "contradicted" }] });
      }
      if (pathname === "/falconx/entities/submissions/v1") {
        return json({
          resources: [r.method === "POST" ? { id: "fx-1" } : { state: mood.running ? "running" : "success" }],
        });
      }
      const run = { classification: infected("falcon") ? ["EICAR"] : [], sha256: "12".repeat(32) };
      return json({
        resources: [{ verdict: infected("falcon") ? "malicious" : "no specific threat", sandbox: [run] }],
      });
    },
    "eu.wildfire.paloaltonetworks.com": (r) => {
      if (!r.text.includes("SECRET-wildfire-api_key")) return denied();
      if (r.url.pathname === "/publicapi/submit/file") {
        held.set("wildfire", r.bytes);
        return xml(`<wildfire><upload-file-info><sha256>${"34".repeat(32)}</sha256></upload-file-info></wildfire>`);
      }
      const verdict = mood.running ? -100 : infected("wildfire") ? 1 : 0;
      return xml(`<wildfire><get-verdict-info><verdict>${verdict}</verdict></get-verdict-info></wildfire>`);
    },
    "api.cloudflare.com": (r) => {
      if (!bearer(r, "SECRET-cloudflare-api_token")) return denied();
      const bad = (r.url.searchParams.get("url") ?? "").includes("testcategory.com");
      return json({
        success: true,
        result: [
          {
            content_categories: [{ id: 1, name: bad ? "Security threats" : "Technology" }],
            risk_types: bad ? [{ id: 117, name: "Malware" }] : [],
          },
        ],
      });
    },
    "webrisk.googleapis.com": (r) => {
      if (r.headers["x-goog-api-key"] !== "SECRET-webrisk-api_key") return denied();
      if (r.url.pathname === "/v1/threatLists:computeDiff") {
        const threat = r.url.searchParams.get("threatType");
        const prefixes = threat === "MALWARE" ? PREFIXES : [];
        const token = Buffer.from(`${threat}-1`).toString("base64");
        if (r.url.searchParams.get("versionToken") === token && mood.list === "sound") {
          return json({ responseType: "DIFF", newVersionToken: token, checksum: { sha256: checksum(prefixes) } });
        }
        const raw = Buffer.concat([...prefixes, Buffer.alloc(mood.list === "unreadable" ? 1 : 0)]);
        return json({
          responseType: "RESET",
          additions: raw.length > 0 ? { rawHashes: [{ prefixSize: 4, rawHashes: raw.toString("base64") }] } : {},
          newVersionToken: token,
          checksum: { sha256: mood.list === "bad-checksum" ? "AAAA" : checksum(prefixes) },
        });
      }
      const asked = Buffer.from(r.url.searchParams.get("hashPrefix") ?? "", "base64");
      const threats = [{ threatTypes: ["MALWARE"], hash: listedHash.toString("base64") }];
      return json({ threats: listedHash.subarray(0, 4).equals(asked) ? threats : [] });
    },
    "splunk.example.org": (r) =>
      r.headers.authorization === "Splunk SECRET-splunk-hec_token" ? json({ text: "Success", code: 0 }) : denied(),
    "dce-1.region-1.ingest.monitor.azure.com": (r) =>
      bearer(r, "azure-token") ? new Response(null, { status: 204 }) : denied(),
    "oauth2.googleapis.com": (r) => {
      const [head = "", claims = "", signature = ""] = (formOf(r).assertion ?? "").split(".");
      const { iss, exp, iat } = JSON.parse(Buffer.from(claims, "base64url").toString() || "{}");
      const sound = head !== "" && signature !== "" && iss === "counts@project.example" && exp > iat;
      return sound ? json({ access_token: "google-token" }) : denied();
    },
    "europe-chronicle.googleapis.com": (r) => (bearer(r, "google-token") ? json({}) : denied()),
    "elastic.example.org": (r) =>
      r.headers.authorization === "ApiKey SECRET-elastic-api_key" ? json({ errors: false, items: [] }) : denied(),
    "hook.example.org": (r) => (bearer(r, "SECRET-hook-token") ? new Response(null, { status: 204 }) : denied()),
  };

  const fetch = async (request: Request): Promise<Response> => {
    const bytes = new Uint8Array(await request.arrayBuffer());
    const received: Received = {
      url: new URL(request.url),
      method: request.method,
      headers: Object.fromEntries(request.headers),
      bytes,
      text: textOf(bytes),
    };
    seen.push(received);
    const route = mood.instead.get(received.url.hostname) ?? routes[received.url.hostname];
    if (route === undefined) throw new Error(`no maker at ${received.url.hostname}`);
    return route(received);
  };
  return { seen, fetch };
}

/** One socket as it was opened and what was written to it. */
export interface Opened {
  readonly host: string;
  readonly port: number;
  readonly tls: boolean;
  written(): Uint8Array;
}

/** The far end of a socket: an ICAP server that finds EICAR, or one that gives `answer`, once the request is whole. */
export function sockets(answer?: string): { readonly opened: Opened[]; readonly connect: Connect } {
  const opened: Opened[] = [];
  const connect: Connect = ({ hostname, port }, { secureTransport }) => {
    const pieces: Uint8Array[] = [];
    const written = (): Uint8Array => new Uint8Array(Buffer.concat(pieces));
    opened.push({ host: hostname, port, tls: secureTransport === "on", written });
    let whole: () => void = () => {};
    const received = new Promise<void>((resolve) => {
      whole = resolve;
    });
    return {
      writable: new WritableStream<Uint8Array>({
        write(piece) {
          pieces.push(piece.slice());
          if (Buffer.from(written()).subarray(-5).toString("latin1") === "0\r\n\r\n") whole();
        },
      }),
      readable: new ReadableStream<Uint8Array>({
        async pull(c) {
          await received;
          const found =
            "ICAP/1.0 200 OK\r\nX-Infection-Found: Type=0; Resolution=2; Threat=Eicar-Test-Signature;\r\n\r\n";
          c.enqueue(bytesOf(answer ?? (holds(written(), EICAR) ? found : "ICAP/1.0 204 No Content\r\n\r\n")));
          c.close();
        },
      }),
      close: async () => {},
    };
  };
  return { opened, connect };
}

/** The scanner among its outside tools. */
export interface ToolWorld extends World {
  readonly mood: Mood;
  readonly seen: Received[];
  readonly opened: Opened[];
  /** Every key the scanner wrote or deleted. */
  readonly changed: string[];
  readonly calls: Record<OfferedToolId, ToolCall>;
  /** Every answer the scanner gave, as it left it. */
  readonly answered: string[];
}

export async function toolWorld(store: R2Bucket, over: Partial<Deps> = {}, answer?: string): Promise<ToolWorld> {
  const mood: Mood = { mode: "private", running: false, list: "sound", instead: new Map() };
  const net = makers(mood);
  const wires = sockets(answer);
  const own = watched(store);
  const w = world(own.store, {
    catalog: everyMakerStated,
    fetch: net.fetch,
    connect: wires.connect,
    tunnel: { fetch: net.fetch, connect: wires.connect },
    ...over,
  });
  const answered: string[] = [];
  const scanner = fileScanner({
    async fetch(request) {
      const response = await handle(w.deps, request);
      const copy = response.clone();
      answered.push(`${JSON.stringify(Object.fromEntries(copy.headers))} ${await copy.text()}`);
      return response;
    },
  });
  return {
    ...w,
    scanner,
    mood,
    seen: net.seen,
    opened: wires.opened,
    changed: own.changed,
    calls: await calls(),
    answered,
  };
}

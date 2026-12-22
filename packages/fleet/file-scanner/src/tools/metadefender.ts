// MetaDefender, in the cloud or on the organization's own server: a file is uploaded, then asked after by its id. It is
// both a scanner, with one result per engine, and a rebuilder (Deep CDR). In the cloud every request states the private
// mode, the key's license is asked before a file is sent, and an answer that states sharing contradicts the mode.

import { type Call, type EngineAnswer, named, type RebuildAdapter, type ScanAdapter } from "./adapter.ts";
import {
  accepted,
  baseOf,
  type FileToSend,
  type Json,
  jsonOf,
  noAnswer,
  serviceRefused,
  textOf,
  textsOf,
  under,
  whole,
} from "./net.ts";

const inCloud = ({ tool }: Call): boolean => Object.keys(tool.mode).length > 0;
const base = (call: Call): string => `${baseOf(call.tool)}${inCloud(call) ? "/v4" : ""}`;
const auth = ({ tool }: Call): Record<string, string> => ({ apikey: tool.credential("api_key"), ...tool.mode });

const yes = (v: unknown): boolean => v === 1 || v === "1" || v === true;
const no = (v: unknown): boolean => v === 0 || v === "0" || v === false;

function keepsMode(call: Call, answer: Json): Json {
  if (inCloud(call) && (yes(answer.sample_sharing) || no(answer.private_processing))) {
    throw noAnswer("private-mode-not-honored");
  }
  return answer;
}

async function confirmMode(call: Call): Promise<boolean> {
  const key = await jsonOf(await call.net.http(`${base(call)}/apikey/`, { headers: auth(call) }));
  return key.paid_mode === true && key.private_scanning === true;
}

async function upload(call: Call, file: FileToSend, rule: Record<string, string> = {}): Promise<string> {
  const { body, headers } = whole(call.deps, file);
  const sent = await call.net.http(`${base(call)}/file`, {
    method: "POST",
    headers: { ...headers, ...auth(call), ...rule },
    body,
  });
  const id = textOf(keepsMode(call, await jsonOf(sent)).data_id);
  if (id === null) throw serviceRefused(sent.status);
  return id;
}

/** Asks after the file until the part of its answer under `part` is complete. */
async function finished(call: Call, id: string, part: "scan_results" | "sanitized"): Promise<Json> {
  for (;;) {
    const url = `${base(call)}/file/${encodeURIComponent(id)}`;
    const answer = under(keepsMode(call, await jsonOf(await call.net.http(url, { headers: auth(call) }))), part);
    if (Number(answer.progress_percentage) === 100) return answer;
    await call.net.pause();
  }
}

/** The states of one engine's result, by the code the maker gives each: only 0 and 7, a file skipped as already known
 *  to be good, say that the engine found nothing. */
const CLEAN = [0, 7];
const FOUND = [1, 4, 6, 8];
const SUSPICIOUS = [2];

function engineAnswer(engine: string, said: Json): EngineAnswer {
  const code = said.scan_result_i;
  const threats = textsOf(said.threat_found);
  const about = {
    engine,
    engineVersion: textOf(said.eng_version),
    definitionsAt: textOf(said.def_time),
  };
  const is = (codes: readonly number[]): boolean => typeof code === "number" && codes.includes(code);
  if (is(SUSPICIOUS)) return { ...named("suspicious", threats, "suspicious"), ...about };
  if (threats.length > 0 || is(FOUND)) return { ...named("found", threats, "infected"), ...about };
  if (is(CLEAN)) return { result: "clean", ...about };
  return { result: "unknown", cause: { code: "tool-undecided", said: String(textOf(code) ?? "no result") }, ...about };
}

export const metadefender: ScanAdapter = {
  confirmMode,
  async scan(call, file) {
    const id = await upload(call, file);
    const details = under(await finished(call, id, "scan_results"), "scan_details");
    return Object.keys(details).map((engine) => ({ ...engineAnswer(engine, under(details, engine)), reference: id }));
  },
};

export const deepCdr: RebuildAdapter = {
  confirmMode,
  async rebuild(call, file) {
    const id = await upload(call, file, { rule: "sanitize" });
    const done = await finished(call, id, "sanitized");
    const result = String(done.result);
    // The whole word: a file "not allowed" was not rebuilt.
    if (!/^\s*(allowed|sanitized|success)\s*$/i.test(result)) {
      const declined = /unsupported|not supported|file type/i.test(String(done.reason ?? result));
      throw declined ? noAnswer("rebuild-unsupported") : serviceRefused(422);
    }
    const details = Array.isArray(done.details) ? (done.details as readonly Json[]) : [];
    const removed = details.filter((d) => /remov|sanitiz/i.test(String(d.action))).map((d) => String(d.object_name));
    const url = `${base(call)}/file/converted/${encodeURIComponent(id)}`;
    return { response: await accepted(await call.net.http(url, { headers: auth(call) })), removed };
  },
};

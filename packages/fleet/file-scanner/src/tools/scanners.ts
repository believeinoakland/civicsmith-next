// The outside scanners, but for MetaDefender and ICAP, which are files of their own. Where a maker's page leaves a
// field unconfirmed the field read here is an assumption, held by the test's stand-in for the tool. An answer that does
// not say the file is clean is never read as clean.

import { within } from "../containers.ts";
import { isTexts } from "../wire.ts";
import { type Call, type EngineAnswer, named, type ScanAdapter, undecided } from "./adapter.ts";
import { icap } from "./icap.ts";
import { metadefender } from "./metadefender.ts";
import {
  accepted,
  baseOf,
  basic,
  clientToken,
  type FileToSend,
  form,
  type Json,
  jsonOf,
  serviceRefused,
  textOf,
  textsOf,
  under,
  whole,
} from "./net.ts";

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
/** Scanii: one call, one list of findings. One of malware says so in its name; one of what a picture shows or a text
 *  says is no word on the file's safety; any other is the maker's warning, under its own name. */
const scanii: ScanAdapter = {
  async scan({ deps, tool, net }, file) {
    const { body, headers } = form(deps, {}, "file", file);
    const authorization = basic(tool.credential("api_key"), tool.credential("api_secret"));
    const response = await net.http(`${baseOf(tool)}/v2.1/files`, {
      method: "POST",
      headers: { ...headers, authorization },
      body,
    });
    const answer = await jsonOf(response);
    if (!isTexts(answer.findings)) throw serviceRefused(response.status);
    const { findings, error } = answer;
    const reference = textOf(answer.id);
    const malware = findings.filter((f) => /malicious|malware|virus|trojan|eicar/i.test(f));
    if (malware.length > 0) return [{ ...named("found", malware, "malicious"), reference }];
    if (error !== undefined && error !== null && error !== "") {
      return [{ ...undecided(textOf(error) ?? "error"), reference }];
    }
    const warned = findings.filter((f) => !/^content\.(image|[a-z]{2}\.language)(\.|$)/.test(f));
    if (warned.length > 0) return [{ ...named("suspicious", warned, "suspicious"), reference }];
    return [{ result: "clean", reference }];
  },
};

const DELETE_TRIES = 3;
const DELETE_MS = 10_000;

/** Microsoft Defender for Storage: the file is written under a random name to the organization's own container, the
 *  tag the service leaves on it is read until present, and the file is deleted. */
const defender: ScanAdapter = {
  async scan({ deps, tool, net, leftBehind }, file) {
    const tenant = encodeURIComponent(tool.setting("tenant_id"));
    const token = await clientToken(net, `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, tool, {
      scope: "https://storage.azure.com/.default",
    });
    const server = `https://${tool.setting("storage_account")}.blob.core.windows.net`;
    const copy = deps.id();
    const url = `${server}/${tool.setting("container")}/${copy}`;
    const auth = { authorization: `Bearer ${token}`, "x-ms-version": "2021-08-06" };
    const { body, headers } = whole(deps, file);
    // Whatever becomes of the call, the copy is not left behind, even when the call's own time is spent.
    const deleted = async (): Promise<boolean> => {
      for (let tries = 1; ; tries++) {
        const asked = deps.fetch(new Request(url, { method: "DELETE", headers: auth })).catch(() => null);
        const answer = await within(deps, DELETE_MS, asked);
        await answer?.body?.cancel().catch(() => {});
        if (answer !== null && (answer.ok || answer.status === 404)) return true;
        if (tries === DELETE_TRIES) return false;
        await deps.wait(1000);
      }
    };
    let refused = false;
    try {
      const put = await net.http(url, {
        method: "PUT",
        headers: { ...headers, ...auth, "x-ms-blob-type": "BlockBlob" },
        body,
      });
      refused = !put.ok;
      await accepted(put);
      for (;;) {
        const tags = await (await accepted(await net.http(`${url}?comp=tags`, { headers: auth }))).text();
        const tag = scanTag(tags);
        if (tag === "No threats found") return [{ result: "clean" }];
        if (tag === "Malicious") return [named("found", [], "Malicious")];
        if (tag !== null) return [undecided(tag)];
        await net.pause();
      }
    } finally {
      if (!refused && !(await deleted())) leftBehind(copy);
    }
  },
};

/** The value of the tag the service writes its result under, which is Azure's own name for it. */
function scanTag(xml: string): string | null {
  for (const tag of xml.matchAll(/<Tag>\s*<Key>([^<]*)<\/Key>\s*<Value>([^<]*)<\/Value>\s*<\/Tag>/g)) {
    if (tag[1] === "Malware Scanning scan result") return tag[2] ?? null;
  }
  return null;
}

// SophosLabs Intelix, as a scanner by its static analysis and as a sandbox by its dynamic one.

/** The server named for the region; tokens come from the one all regions share. */
const intelixUrl = ({ tool }: Call, kind: "static" | "dynamic"): string => `${baseOf(tool)}/analysis/file/${kind}/v1`;

export const intelixToken = ({ tool, net }: Call): Promise<string> =>
  clientToken(net, "https://api.labs.sophos.com/oauth2/token", tool, "basic");

export async function intelixSubmit(
  call: Call,
  token: string,
  kind: "static" | "dynamic",
  file: FileToSend,
): Promise<Json> {
  const { body, headers } = form(call.deps, {}, "file", file);
  const url = intelixUrl(call, kind);
  return jsonOf(await call.net.http(url, { method: "POST", headers: { ...headers, authorization: token }, body }));
}

export const intelixReport = async (
  call: Call,
  token: string,
  kind: "static" | "dynamic",
  job: string,
): Promise<Json> =>
  jsonOf(
    await call.net.http(`${intelixUrl(call, kind)}/reports/${encodeURIComponent(job)}`, {
      headers: { authorization: token },
    }),
  );

/** Whether a job ended with no report. */
export const intelixFailed = (answer: Json): boolean => /^(error|failed)$/i.test(String(answer.jobStatus));

/** A report's score runs from 0, the worst, to 100: under 20 is read as malicious, under 30 as suspicious, and from 70 as
 *  clean. Between them the maker has seen too little to say, and an answer outside the scale says nothing. */
export function intelixAnswer(report: Json): EngineAnswer {
  const { score } = report;
  const names = textsOf(report.malwareName ?? under(report, "detection").name);
  if (typeof score !== "number") return undecided("no score");
  if (score < 0 || score > 100) return undecided(`score ${score}`);
  if (score < 20) return named("found", names, "malicious");
  if (score < 30) return named("suspicious", names, "suspicious");
  return score < 70 ? undecided(`score ${score}`) : { result: "clean" };
}

const intelix: ScanAdapter = {
  async scan(call, file) {
    const token = await intelixToken(call);
    let answer = await intelixSubmit(call, token, "static", file);
    const job = textOf(answer.jobId);
    while (answer.jobStatus !== "SUCCESS") {
      if (job === null || intelixFailed(answer)) return [{ ...undecided("job failed"), reference: job }];
      await call.net.pause();
      answer = await intelixReport(call, token, "static", job);
    }
    return [{ ...intelixAnswer(under(answer, "report")), reference: job }];
  },
};

export const scanners = {
  scanii,
  "metadefender-cloud": metadefender,
  "metadefender-core": metadefender,
  icap,
  "defender-storage": defender,
  "sophos-intelix": intelix,
} satisfies Readonly<Record<string, ScanAdapter>>;

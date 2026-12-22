// The sandboxes: a file is submitted in one call and its result asked for in others, by the tool's own reference; the
// scanner keeps nothing between them. Where a maker's page leaves a field unconfirmed the field read here is an
// assumption, held by the test's stand-in for the tool. Only a verdict the maker calls clean is read as clean.

import { type Call, type EngineAnswer, named, type SandboxAdapter, undecided } from "./adapter.ts";
import {
  accepted,
  baseOf,
  clientToken,
  firstOf,
  form,
  type Json,
  jsonOf,
  noAnswer,
  postForm,
  serviceRefused,
  textOf,
  textsOf,
  under,
} from "./net.ts";
import { intelixAnswer, intelixFailed, intelixReport, intelixSubmit, intelixToken } from "./scanners.ts";

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
/** A maker's word for its verdict, read by its own words for each. */
function verdictOf(word: unknown, clean: readonly string[], names: readonly string[]): EngineAnswer {
  const said = textOf(word)?.toLowerCase() ?? "no verdict";
  if (said === "malicious") return named("found", names, said);
  if (said === "suspicious") return named("suspicious", names, said);
  return clean.includes(said) ? { result: "clean" } : undecided(said);
}

/** The reference a submission was given, or the refusal its absence is. */
const referenceOf = (v: unknown): string => {
  const reference = textOf(v);
  if (reference === null) throw serviceRefused(200);
  return reference;
};

const joeAsk = async (call: Call, path: string, fields: Record<string, string> = {}): Promise<Json> =>
  under(
    await jsonOf(
      await call.net.http(
        `${baseOf(call.tool)}/api/v2/${path}`,
        postForm({ apikey: call.tool.credential("api_key"), ...call.tool.mode, ...fields }),
      ),
    ),
    "data",
  );

/** The editions the maker states keep their analyses private. */
const JOE_PRIVATE = ["light", "pro", "enterprise"];

/** Joe Sandbox Cloud, whose key travels in the body. */
const joe: SandboxAdapter = {
  async confirmMode(call) {
    const { type } = await joeAsk(call, "account/info");
    return typeof type === "string" && JOE_PRIVATE.includes(type.trim().toLowerCase());
  },
  async submit(call, file) {
    const { deps, tool, net } = call;
    const sending = form(deps, { apikey: tool.credential("api_key"), ...tool.mode }, "sample", file);
    const data = under(
      await jsonOf(await net.http(`${baseOf(tool)}/api/v2/submission/new`, { method: "POST", ...sending })),
      "data",
    );
    if (data.public === true) throw noAnswer("private-mode-not-honored");
    return referenceOf(data.submission_id ?? textsOf(data.submission_ids)[0]);
  },
  async result(call, reference) {
    const data = await joeAsk(call, "submission/info", { submission_id: reference });
    if (data.public === true) throw noAnswer("private-mode-not-honored");
    if (data.status !== "finished") return null;
    const analysis = under(data, "most_relevant_analysis");
    return {
      ...verdictOf(analysis.detection, ["clean"], textsOf(analysis.classification, analysis.threatname)),
      digest: textOf(firstOf(data, "analyses").sha256),
    };
  },
};

const vmrayAsk = async ({ tool, net }: Call, path: string, init: RequestInit = {}): Promise<Json> => {
  const authorization = `api_key ${tool.credential("api_key")}`;
  const headers = { ...(init.headers as Record<string, string> | undefined), authorization };
  return under(await jsonOf(await net.http(`${baseOf(tool)}/rest/${path}`, { ...init, headers })), "data");
};

/** VMRay, whose reference here is the submission's id and the sample's. */
const vmray: SandboxAdapter = {
  async submit(call, file) {
    const data = await vmrayAsk(call, "sample/submit", {
      method: "POST",
      ...form(call.deps, {}, "sample_file", file),
    });
    const submission = referenceOf(firstOf(data, "submissions").submission_id);
    return `${submission}:${referenceOf(firstOf(data, "samples").sample_id)}`;
  },
  async result(call, reference) {
    const [submission = "", sample = ""] = reference.split(":");
    if ((await vmrayAsk(call, `submission/${encodeURIComponent(submission)}`)).submission_finished !== true)
      return null;
    const data = await vmrayAsk(call, `sample/${encodeURIComponent(sample)}`);
    return {
      ...verdictOf(data.sample_verdict, ["clean"], textsOf(data.sample_threat_names, data.sample_classifications)),
      digest: textOf(data.sample_sha256hash),
    };
  },
};

/** Falcon, asked with a token made for each call. */
async function falconAsk(call: Call): Promise<(path: string, init?: RequestInit) => Promise<Json>> {
  const token = await clientToken(call.net, `${baseOf(call.tool)}/oauth2/token`, call.tool, "body");
  return async (path, init = {}) => {
    const headers = { ...(init.headers as Record<string, string> | undefined), authorization: `Bearer ${token}` };
    return firstOf(
      await jsonOf(await call.net.http(`${baseOf(call.tool)}/${path}`, { ...init, headers })),
      "resources",
    );
  };
}

/** CrowdStrike Falcon Sandbox: the file is uploaded as confidential, then submitted by the digest the maker gives it. */
const falcon: SandboxAdapter = {
  async confirmMode(call) {
    return (await (await falconAsk(call))("falconx/entities/settings/v1")).community_access === false;
  },
  async submit(call, file) {
    const ask = await falconAsk(call);
    const sample = await ask("samples/entities/samples/v2", {
      method: "POST",
      ...form(call.deps, { ...call.tool.mode, file_name: "sample" }, "sample", file),
    });
    if (sample.is_confidential === false) throw noAnswer("private-mode-not-honored");
    const sha256 = referenceOf(sample.sha256);
    const submission = await ask("falconx/entities/submissions/v1", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sandbox: [{ sha256, environment_id: Number(call.tool.setting("environment_id")) }],
        send_email_notification: false,
      }),
    });
    return referenceOf(submission.id);
  },
  async result(call, reference) {
    const ask = await falconAsk(call);
    const ids = `ids=${encodeURIComponent(reference)}`;
    const { state } = await ask(`falconx/entities/submissions/v1?${ids}`);
    if (state === "error") return undecided("error");
    if (state !== "success") return null;
    const report = await ask(`falconx/entities/report-summaries/v1?${ids}`);
    const run = firstOf(report, "sandbox");
    const names = textsOf(run.classification, run.threat_name);
    return { ...verdictOf(report.verdict, ["no specific threat", "whitelisted"], names), digest: textOf(run.sha256) };
  },
};

const element = (xml: string, name: string): string | null =>
  new RegExp(`<${name}>\\s*([^<]*?)\\s*</${name}>`).exec(xml)?.[1] ?? null;

/** Palo Alto WildFire, which answers in XML and gives its verdict as a number. */
const wildfire: SandboxAdapter = {
  async submit({ deps, tool, net }, file) {
    const sending = form(deps, { apikey: tool.credential("api_key") }, "file", file);
    const response = await net.http(`${baseOf(tool)}/publicapi/submit/file`, { method: "POST", ...sending });
    return referenceOf(element(await (await accepted(response)).text(), "sha256"));
  },
  async result({ tool, net }, reference) {
    const asked = postForm({ apikey: tool.credential("api_key"), hash: reference });
    const response = await net.http(`${baseOf(tool)}/publicapi/get/verdict`, asked);
    const verdict = element(await (await accepted(response)).text(), "verdict");
    const digest = reference;
    switch (verdict) {
      case "-100":
        return null;
      case "0":
        return { result: "clean", digest };
      case "1":
        return { ...named("found", ["malware"], "malware"), digest };
      case "2":
        return { ...named("suspicious", ["grayware"], "grayware"), digest };
      case "4":
        return { ...named("found", ["phishing"], "phishing"), digest };
      case "5":
        return { ...named("found", ["command-and-control"], "command-and-control"), digest };
      default:
        return { ...undecided(verdict ?? "no verdict"), digest };
    }
  },
};

const intelix: SandboxAdapter = {
  async submit(call, file) {
    return referenceOf((await intelixSubmit(call, await intelixToken(call), "dynamic", file)).jobId);
  },
  async result(call, reference) {
    const answer = await intelixReport(call, await intelixToken(call), "dynamic", reference);
    if (answer.jobStatus !== "SUCCESS") return intelixFailed(answer) ? undecided("job failed") : null;
    const report = under(answer, "report");
    return { ...intelixAnswer(report), digest: textOf(report.sha256) };
  },
};

export const sandboxes = {
  "joe-sandbox": joe,
  vmray,
  "falcon-sandbox": falcon,
  wildfire,
  "sophos-intelix": intelix,
} satisfies Readonly<Record<string, SandboxAdapter>>;

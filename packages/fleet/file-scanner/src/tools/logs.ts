// The log tools: each is sent the checked counts record in the form it takes, and nothing beside it.

import type { CountsRecord } from "../../contract.ts";
import type { Call, LogAdapter } from "./adapter.ts";
import {
  accepted,
  base64,
  baseOf,
  clientToken,
  fieldsOf,
  jsonOf,
  NoAnswer,
  noAnswer,
  postForm,
  serviceRefused,
  textOf,
} from "./net.ts";

const post = ({ net }: Call, url: string, authorization: string, body: unknown): Promise<Response> =>
  net.http(url, {
    method: "POST",
    headers: { authorization, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const taken = async (response: Response): Promise<void> => {
  await (await accepted(response)).body?.cancel();
};
const part = encodeURIComponent;

const splunk: LogAdapter = {
  async forward(call, record) {
    const url = `${baseOf(call.tool)}${call.tool.server.port === null ? ":8088" : ""}/services/collector/event`;
    const answer = await jsonOf(
      await post(call, url, `Splunk ${call.tool.credential("hec_token")}`, { event: record }),
    );
    if (answer.code !== undefined && answer.code !== 0) throw serviceRefused(400);
  },
};

const sentinel: LogAdapter = {
  async forward(call, record) {
    const { tool, net } = call;
    const token = await clientToken(
      net,
      `https://login.microsoftonline.com/${part(tool.setting("tenant_id"))}/oauth2/v2.0/token`,
      tool,
      { scope: "https://monitor.azure.com//.default" },
    );
    const endpoint = tool
      .setting("endpoint")
      .replace(/^https:\/\//i, "")
      .replace(/\/$/, "");
    const rule = `dataCollectionRules/${part(tool.setting("dcr_id"))}/streams/${part(tool.setting("stream"))}`;
    await taken(await post(call, `https://${endpoint}/${rule}?api-version=2023-01-01`, `Bearer ${token}`, [record]));
  },
};

/** A service account's own signed statement, exchanged for a token. */
async function googleToken({ deps, tool, net }: Call): Promise<string> {
  const urlSafe = (v: string | Uint8Array): string =>
    base64(v).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  const audience = "https://oauth2.googleapis.com/token";
  let signed: string;
  try {
    const account = fieldsOf(JSON.parse(tool.credential("service_account_key")));
    const pem = String(account.private_key).replace(/-----[^-]+-----|\s+/g, "");
    const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const key = await crypto.subtle.importKey("pkcs8", Buffer.from(pem, "base64"), algorithm, false, ["sign"]);
    const iat = Math.floor(deps.now() / 1000);
    const scope = "https://www.googleapis.com/auth/cloud-platform";
    const claims = { iss: account.client_email, scope, aud: audience, iat, exp: iat + 600 };
    const text = `${urlSafe(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${urlSafe(JSON.stringify(claims))}`;
    const signature = await crypto.subtle.sign(algorithm.name, key, new TextEncoder().encode(text));
    signed = `${text}.${urlSafe(new Uint8Array(signature))}`;
  } catch {
    // The key is not one that can sign, which the maker would answer the same way.
    throw serviceRefused(401);
  }
  const grant = { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signed };
  const token = textOf((await jsonOf(await net.http(audience, postForm(grant)))).access_token);
  if (token === null) throw serviceRefused(401);
  return token;
}

const secops: LogAdapter = {
  async forward(call, record) {
    const { tool } = call;
    const token = await googleToken(call);
    const path = [
      ["projects", "project"],
      ["locations", "location"],
      ["instances", "instance"],
      ["logTypes", "log_type"],
    ] as const;
    const url = `${baseOf(tool)}/v1alpha/${path.map(([k, s]) => `${k}/${part(tool.setting(s))}`).join("/")}/logs:import`;
    const at = record.period.to;
    const log = { data: base64(JSON.stringify(record)), log_entry_time: at, collection_time: at };
    await taken(await post(call, url, `Bearer ${token}`, { inline_source: { logs: [log] } }));
  },
};

const elastic: LogAdapter = {
  async forward({ tool, net }, record) {
    const action = { index: { _index: tool.setting("index") } };
    const answer = await jsonOf(
      await net.http(`${baseOf(tool)}/_bulk`, {
        method: "POST",
        headers: { authorization: `ApiKey ${tool.credential("api_key")}`, "content-type": "application/x-ndjson" },
        body: `${JSON.stringify(action)}\n${JSON.stringify(record)}\n`,
      }),
    );
    if (answer.errors === true) throw serviceRefused(400);
  },
};

/** RFC 5424 in RFC 5425's framing: the log-audit facility at informational severity (13 × 8 + 6), no host's name, the
 *  period's end as the time and the record as the message. */
function syslogFrame(record: CountsRecord): string {
  const message = `<110>1 ${record.period.to} - civicsmith - security-counts - ${JSON.stringify(record)}`;
  return `${new TextEncoder().encode(message).length} ${message}`;
}

const syslog: LogAdapter = {
  async forward({ deps, tool, net }, record) {
    const wire = await net.tcp(tool.server.port ?? 6514, true);
    const send = async (): Promise<void> => {
      const writer = wire.writable.getWriter();
      await writer.write(new TextEncoder().encode(syslogFrame(record)));
      await writer.close();
    };
    try {
      await net.within(send());
    } catch (e) {
      throw e instanceof NoAnswer ? e : noAnswer("service-unreachable");
    } finally {
      deps.later(wire.close().catch(() => {}));
    }
  },
};

const webhook: LogAdapter = {
  async forward(call, record) {
    const url = `${baseOf(call.tool)}${call.tool.setting("path")}`;
    await taken(await post(call, url, `Bearer ${call.tool.credential("token")}`, record));
  },
};

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const logs = {
  "splunk-hec": splunk,
  sentinel,
  "google-secops": secops,
  elastic,
  "syslog-tls": syslog,
  "https-webhook": webhook,
} satisfies Readonly<Record<string, LogAdapter>>;

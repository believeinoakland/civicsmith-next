// The tool a call names, checked against the catalog before anything is read or sent.

import type {
  CredentialName,
  SampleSharing,
  SettingName,
  StatedSharing,
  ToolEntry,
  ToolKind,
  ToolRefused,
  ToolStatement,
} from "../../contract.ts";
import type { Deps } from "../deps.ts";
import { normalFamily } from "../verdicts.ts";
import { isFields } from "../wire.ts";
import { PRIVATE_MODES } from "./catalog.ts";
import { isPublicHost } from "./public.ts";

/** A server's address as a team states it. */
export interface Address {
  readonly hostname: string;
  readonly port: number | null;
}

/** A tool cleared to be called: its entry, and what the call may use, each part checked. */
export interface Cleared {
  readonly entry: ToolEntry;
  readonly id: string;
  readonly region: string | null;
  /** The server the adapter calls: the team's own, or the entry's for the region. */
  readonly server: Address;
  /** Every host this call may reach. */
  readonly hosts: readonly string[];
  readonly engines: readonly string[];
  /** The settings the entry names, with their fallbacks; any other was dropped. */
  readonly setting: (name: SettingName) => string;
  readonly credential: (name: CredentialName) => string;
  /** What the tool wrote, with any credential of this call that it repeats taken out. */
  readonly withhold: <Text extends string | null | undefined>(text: Text) => Text;
  /** What the private mode adds to each request; empty when none applies. */
  readonly mode: Readonly<Record<string, string>>;
}

const refuse = <Code extends ToolRefused["code"]>(code: Code): { readonly ok: false; readonly code: Code } => ({
  ok: false,
  code,
});
const refuseField = (
  code: "setting-missing" | "setting-malformed" | "credential-missing" | "handling-not-stated",
  field: string,
): ToolRefused => ({ ok: false, code, field });

const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** Reads `host` or `host:port`, with or without `https://` before it. */
function addressOf(text: string): Address | ToolRefused {
  const bare = text
    .trim()
    .replace(/^https:\/\//i, "")
    .replace(/\/$/, "");
  if (bare.includes("@")) return refuse("host-has-credential");
  const m = /^(\[[0-9a-f:.]+\]|[a-z0-9]([a-z0-9.-]*[a-z0-9])?)(?::(\d{1,5}))?$/i.exec(bare);
  if (m?.[1] === undefined) return refuse("host-malformed");
  const port = m[3] === undefined ? null : Number(m[3]);
  if (port !== null && (port < 1 || port > 65_535)) return refuse("host-malformed");
  // The platform lets no Worker speak to a mail server.
  if (port === 25) return refuse("port-refused");
  return { hostname: m[1].toLowerCase(), port };
}

/** The settings that become part of an address or a number, by the form each has to have. */
const FORMS: Readonly<Partial<Record<SettingName, RegExp>>> = {
  account_id: /^[0-9a-f]{32}$/,
  container: /^[a-z0-9-]{3,63}$/,
  endpoint: /^(https:\/\/)?[a-z0-9.-]+\/?$/i,
  environment_id: /^\d{1,9}$/,
  path: /^\/[^?#\s]*$/,
  storage_account: /^[a-z0-9]{3,24}$/,
  tls: /^(yes|true|on|1|no|false|off|0)$/i,
};

const SHARING: Readonly<Record<StatedSharing, true>> = {
  none: true,
  "maker-research": true,
  "third-parties": true,
  public: true,
};

/** An administrator's statement of a generic tool. Each part must be there: one left out is not taken for a good one.
 * `sampled` is false for a tool that is sent no sample, whose sharing is not asked. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
function statementOf(v: unknown, sampled: boolean): ToolStatement | ToolRefused {
  if (!isFields(v)) return refuseField("setting-malformed", "handling");
  for (const field of ["recipient", "region", "fileRetention", "resultRetention"]) {
    if (!isText(v[field])) return refuseField("handling-not-stated", field);
  }
  if (typeof v.ownServers !== "boolean") return refuseField("handling-not-stated", "ownServers");
  if (sampled && (typeof v.sharing !== "string" || !Object.hasOwn(SHARING, v.sharing))) {
    return refuseField("handling-not-stated", "sharing");
  }
  return v as unknown as ToolStatement;
}

/** Takes the credentials out of a text, as they are, as an address spells them, and as basic authentication does. */
function withholding(credentials: readonly string[]): Cleared["withhold"] {
  const secrets = [credentials.join(":"), ...credentials]
    .filter((s) => s !== "")
    .flatMap((s) => [s, s.trim(), encodeURIComponent(s), Buffer.from(s).toString("base64")])
    .sort((a, b) => b.length - a.length);
  return (text) => {
    if (typeof text !== "string") return text;
    let out: string = text;
    for (const secret of secrets) out = out.replaceAll(secret, "[withheld]");
    return out as typeof text;
  };
}

/** Clears the tool a call names for `kind`, or says why not. `spends` is false for a call that asks nothing new of the
 *  tool, which the team's monthly budget does not stop. */
export function clear(deps: Deps, asked: unknown, kind: ToolKind, spends = true): Cleared | ToolRefused {
  if (!isFields(asked) || typeof asked.tool !== "string") return refuse("tool-unknown");
  const { tool } = asked;
  const { catalog } = deps;
  const refused = catalog.refused.find((t) => t.tool === tool);
  if (refused !== undefined) return { ok: false, code: "tool-refused", reason: refused.reason };
  if (catalog.held.some((t) => t.tool === tool)) return refuse("tool-held");
  const entry = catalog.offered.find((t) => t.tool === tool);
  if (entry === undefined) return refuse("tool-unknown");
  if (!entry.kinds.includes(kind)) return refuse("kind-not-offered");
  const { id } = asked;
  if (typeof id !== "string" || !/^[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}$/.test(id)) return refuse("tool-id-malformed");

  let region: string | null = null;
  if (entry.regions !== null) {
    if (typeof asked.region !== "string" || !Object.hasOwn(entry.regions, asked.region))
      return refuse("region-unknown");
    region = asked.region;
  }

  let server: Address | null = null;
  const settings = new Map<SettingName, string>();
  let engines = entry.engines;
  let sharing: SampleSharing = entry.handling.sharing.value;
  const given = isFields(asked.settings) ? asked.settings : {};
  for (const s of entry.settings) {
    if (s.name === "region" || (s.onlyInRegion !== undefined && s.onlyInRegion !== region)) continue;
    if (s.name === "host") {
      if (!isText(asked.host)) return refuse("host-missing");
      const address = addressOf(asked.host);
      if ("ok" in address) return address;
      // Its one normal spelling is looked at, since an IPv4 address may be written as a single number.
      const plain = `https://${address.hostname}`;
      if (!URL.canParse(plain)) return refuse("host-malformed");
      if (entry.reach === "public" && !isPublicHost(new URL(plain).hostname)) return refuse("host-not-public");
      server = address;
      continue;
    }
    const value = Object.hasOwn(given, s.name) ? given[s.name] : undefined;
    if (value === undefined || value === null || value === "") {
      if (s.required) return refuseField("setting-missing", s.name);
      if (s.fallback !== undefined) settings.set(s.name, s.fallback);
    } else if (s.shape === "handling") {
      const sampled = sharing !== "no-sample-sent";
      const statement = statementOf(value, sampled);
      if ("ok" in statement) return statement;
      if (sampled) sharing = statement.sharing ?? "not-stated";
    } else if (s.shape === "list") {
      if (!Array.isArray(value) || value.length === 0 || !value.every(isText)) {
        return refuseField("setting-malformed", s.name);
      }
      if (s.name === "engines") engines = value;
    } else {
      const text = isText(value) ? value.trim() : null;
      if (text === null || FORMS[s.name]?.test(text) === false) return refuseField("setting-malformed", s.name);
      settings.set(s.name, text);
    }
  }

  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  if (sharing === "not-stated") return refuse("tool-held");
  if (sharing === "third-parties" || sharing === "public") return refuse("shares-samples");
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  if (sharing === "maker-research" && asked.handlingConfirmed !== true) return refuse("handling-not-confirmed");
  const credentials = isFields(asked.credentials) ? asked.credentials : {};
  for (const name of entry.credentials) {
    if (!Object.hasOwn(credentials, name) || !isText(credentials[name])) return refuseField("credential-missing", name);
  }
  if (entry.reach === "tunnel" && deps.tunnel === null) return refuse("tunnel-not-bound");
  if (spends && asked.monthlyLeft !== undefined && !(Number(asked.monthlyLeft) > 0)) {
    return refuse("monthly-limit-reached");
  }

  const regional = region === null ? [] : (entry.regions?.[region] ?? []);
  const onOwnServer = server !== null;
  server ??= { hostname: regional[0] ?? entry.hosts[0] ?? "", port: null };
  return {
    entry,
    id,
    region,
    server,
    hosts: onOwnServer ? [server.hostname] : [...entry.hosts, ...regional],
    engines: normalFamily(engines),
    setting: (name) => settings.get(name) ?? "",
    credential: (name) => String(credentials[name]),
    withhold: withholding(entry.credentials.map((name) => String(credentials[name]))),
    // A tool on the organization's own server is private already.
    mode: entry.privateMode === null || onOwnServer ? {} : PRIVATE_MODES[entry.privateMode],
  };
}

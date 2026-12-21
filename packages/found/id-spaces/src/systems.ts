// The system a capture belongs to, as the profiles read the addresses the record retrieved it from.
import type { Jurisdiction, SystemKnown, SystemReading, SystemUnknown } from "../contract.ts";
import { arr, compile, field, type Obj, objs, str } from "./view.ts";

// The URL parser every runtime this foundation runs in provides; declared here because a foundation compiles with no
// runtime's types.
declare const URL: new (
  address: string,
) => { readonly hostname: string; readonly pathname: string; readonly search: string };

type One = SystemKnown | { readonly origin: null; readonly why: SystemUnknown };

function known(s: Obj, origin: string): SystemKnown {
  return {
    origin,
    name: str(field(s, "name")) ?? origin,
    republication: field(s, "republishes") === true,
    // A system whose profile does not say whether it states its provenance reads as not said, never as stated.
    // canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
    provenanceStated:
      typeof field(s, "provenance_stated") === "boolean" ? (field(s, "provenance_stated") as boolean) : null,
    basis: field(s, "basis") ?? null,
  };
}

// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
// canon:1xctnb — A system is the origin that publishes the identifier, never a host
function systemOfOne(j: Jurisdiction, address: string): One {
  let host: string;
  let path: string;
  try {
    const u = new URL(address);
    // A fully qualified host's one trailing dot names the same host.
    host = u.hostname.toLowerCase().replace(/\.$/, "");
    path = u.pathname + u.search;
  } catch {
    return { origin: null, why: "address_unreadable" };
  }
  const matches = objs(field(j.view, "systems")).filter((s) => {
    const origin = str(field(s, "origin"));
    if (!origin || !arr(field(s, "hosts")).some((h) => typeof h === "string" && h.toLowerCase() === host)) return false;
    if (field(s, "path") === undefined) return true;
    return compile(field(s, "path"), "find")?.test(path) ?? false;
  });
  const origins = [...new Set(matches.map((s) => field(s, "origin") as string))];
  const [first] = matches;
  // The address names a system only when every system it matches has one origin; two origins at one address are
  // never resolved by the order the profiles list them in.
  if (origins.length > 1) return { origin: null, why: "origin_ambiguous" };
  if (first && origins[0]) return known(first, origins[0]);
  const mixed = objs(field(j.view, "mixed_hosts")).some((m) => str(field(m, "host"))?.toLowerCase() === host);
  if (mixed) return { origin: null, why: "mixed_host" };
  return { origin: null, why: withheldAt(j, host, path) ? "system_withheld" : "host_unknown" };
}

// The places the combiner withholds a system at: `systems[host=<host>]`, `systems[host=<host> path=<re>]` when the
// profiles give one host and path different origins, and `mixed_hosts[<host>]` when one marks the host mixed and
// another gives it a system.
const SYSTEM_AT = /^systems\[host=([^\s\]]+)(?: path=(.*))?\]$/;
const MIXED_AT = /^mixed_hosts\[(.+)\]$/;

/** Whether the combiner withheld the system at a host and path. A withheld path whose pattern does not compile here
 *  (its flags are not in the report) withholds the whole host rather than none of it. */
// canon:wwwc20 — A "no" always says which kind it is
function withheldAt(j: Jurisdiction, host: string, path: string): boolean {
  return j.conflicts.some((c) => {
    const mixed = MIXED_AT.exec(c.at);
    if (mixed) return mixed[1]?.toLowerCase() === host;
    const m = SYSTEM_AT.exec(c.at);
    if (!m || m[1]?.toLowerCase() !== host) return false;
    if (m[2] === undefined) return true;
    return compile({ re: m[2], flags: "i" }, "find")?.test(path) ?? true;
  });
}

// canon:a1xjp6 — Each end's system is read from where the record retrieved the capture, never from the caller
// canon:zp2dm6 — Two publications of one source are one system
export function systemOf(j: Jurisdiction, addresses: readonly string[]): SystemReading {
  const list = [...new Set(addresses.filter((a) => typeof a === "string"))];
  if (!list.length) return { origin: null, why: "no_addresses", addresses: [], each: [] };
  const each = list.map((address) => ({ address, ...systemOfOne(j, address) }));
  const origins = [...new Set(each.map((e) => e.origin))];
  const [first] = each;
  if (first && first.origin !== null && origins.length === 1) {
    // One origin through several systems: the origin's own publication over a republication, then the address first
    // in sorted order, so the order the addresses come in never changes the system read.
    const [read] = each
      .filter((e): e is SystemKnown & { readonly address: string } => e.origin !== null)
      .sort((x, y) => Number(x.republication) - Number(y.republication) || (x.address < y.address ? -1 : 1));
    if (read) {
      const { address: _, ...system } = read;
      return { ...system, addresses: list };
    }
  }
  // With no address naming a system, the first address's reason is the answer's; each address keeps its own.
  let why: SystemUnknown = origins.includes(null) ? "some_unknown" : "systems_differ";
  if (first && first.origin === null && origins.length === 1) why = first.why;
  return { origin: null, why, addresses: list, each };
}

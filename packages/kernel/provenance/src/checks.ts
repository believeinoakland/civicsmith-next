// The checks provenance adds to the record's catalog: the register check at the gate (which the audit runs too), the
// audit's check that each registered capture's bytes are held, and the check that a published capture states its
// route and authority. Each reads provenance's own tables through its handle.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AuditCheckSpec, CheckSpec, CheckSubject } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type Kernel, rows } from "./kernel.ts";
import { PARTS, RECEIPTS, REGISTER } from "./tables.ts";

type Judged<C extends string> = {
  readonly code: C;
  readonly severity: "error" | "warning";
  readonly path: string | null;
};

// The home the register names for the digest, or `null` when it names none.
function homeNamed(kernel: Kernel, capture: Sha256Hex): string | null {
  const [row] = rows(kernel, sql`SELECT document FROM ${REGISTER} WHERE capture = ${capture}`);
  return row === undefined ? null : String(row.document);
}

/** The register check: a file whose bytes the register homes at another document is a second home of them, an error
 *  while that document is held and undetermined, as a warning, when it cannot be resolved. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function registerCheck(kernel: Kernel): CheckSpec<"home_held" | "home_unresolved"> {
  return {
    name: "register_one_home",
    invariant: 18,
    appliesTo: "every",
    scopes: ["corpus"],
    readsAcross: [],
    codes: ["home_held", "home_unresolved"],
    judge: (subject, read) => {
      const found: Judged<"home_held" | "home_unresolved">[] = [];
      for (const file of subject.files) {
        const home = homeNamed(kernel, file.sha256);
        if (home === null || home === subject.id) continue;
        found.push(
          read(home as CheckSubject["id"]) === null
            ? { code: "home_unresolved", severity: "warning", path: file.path }
            : { code: "home_held", severity: "error", path: file.path },
        );
      }
      return found;
    },
  };
}

/** The audit's check of each capture the register homes at the bundle: held when the bundle holds it inline; held in
 *  parts when every part's bytes exist; otherwise held when its own bytes exist. A capture whose bytes or some part's
 *  do not exist is an error; one the probe cannot tell of is undetermined, a warning. */
// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export function bytesCheck(kernel: Kernel): AuditCheckSpec<"capture_absent" | "capture_undetermined"> {
  return {
    name: "register_bytes_held",
    invariant: 12,
    appliesTo: "every",
    scopes: ["corpus"],
    readsAcross: [],
    codes: ["capture_absent", "capture_undetermined"],
    judge: async (subject, _read, probe) => {
      const found: Judged<"capture_absent" | "capture_undetermined">[] = [];
      const homed = rows(kernel, sql`SELECT capture FROM ${REGISTER} WHERE document = ${subject.id} ORDER BY capture`);
      for (const row of homed) {
        const capture = String(row.capture) as Sha256Hex;
        const file = subject.files.find((one) => one.sha256 === capture);
        if (file?.held === "inline") continue;
        const parts = rows(kernel, sql`SELECT sha256 FROM ${PARTS} WHERE capture = ${capture} ORDER BY position`);
        const answers =
          parts.length === 0
            ? [await probe(capture)]
            : await Promise.all(parts.map((part) => probe(String(part.sha256) as Sha256Hex)));
        const path = file?.path ?? null;
        if (answers.includes(false)) found.push({ code: "capture_absent", severity: "error", path });
        else if (answers.includes(null)) found.push({ code: "capture_undetermined", severity: "warning", path });
      }
      return found;
    },
  };
}

/** The check of a published bundle: each file whose bytes provenance holds as a capture (registered, or with a
 *  receipt) must have its route recorded in at least one receipt, every hop of every receipt names who attests it, and
 *  each receipt's content authority is stated with its dated basis. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
export function publishedCheck(
  kernel: Kernel,
): CheckSpec<"route_unrecorded" | "hop_unattested" | "authority_unstated"> {
  return {
    name: "published_capture_stated",
    invariant: 18,
    appliesTo: "every",
    scopes: ["published"],
    readsAcross: [],
    codes: ["route_unrecorded", "hop_unattested", "authority_unstated"],
    judge: (subject) => {
      const found: Judged<"route_unrecorded" | "hop_unattested" | "authority_unstated">[] = [];
      for (const file of subject.files) {
        const receipts = rows(kernel, sql`SELECT hops, authority FROM ${RECEIPTS} WHERE capture = ${file.sha256}`);
        if (receipts.length === 0) {
          if (homeNamed(kernel, file.sha256) !== null) {
            found.push({ code: "route_unrecorded", severity: "error", path: file.path });
          }
          continue;
        }
        const chains = receipts.map((row) => stated(row.hops, row.authority));
        if (chains.some((one) => !one.route))
          found.push({ code: "route_unrecorded", severity: "error", path: file.path });
        if (chains.some((one) => !one.attested))
          found.push({ code: "hop_unattested", severity: "error", path: file.path });
        if (chains.some((one) => !one.authority)) {
          found.push({ code: "authority_unstated", severity: "error", path: file.path });
        }
      }
      return found;
    },
  };
}

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const named = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// What one receipt's stored chain and authority state: a route of at least one hop, every hop naming who attests it,
// and an authority, determined or not, with who recorded it and when. A value that cannot be read states nothing.
function stated(
  hops: unknown,
  authority: unknown,
): { readonly route: boolean; readonly attested: boolean; readonly authority: boolean } {
  const chain = parsed(hops);
  const basis = parsed(authority);
  const list = Array.isArray(chain) ? (chain as readonly unknown[]) : [];
  return {
    route: list.length > 0,
    attested: list.every((hop) => isMap(hop) && named(hop.who)),
    authority:
      isMap(basis) &&
      named(basis.by) &&
      named(basis.at) &&
      (basis.status === "determined" ? named(basis.issuer) : basis.status === "undetermined"),
  };
}

function parsed(value: unknown): unknown {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

// The checks provenance adds to the record's catalog: the register check at the gate (which the audit runs too), the
// audit's check that each registered capture's bytes are held, and the check that a published capture states its
// route and authority. Each reads provenance's own tables through its handle.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AuditCheckSpec, CheckSpec, CheckSubject } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { CaptureUnstated, Provenance } from "../contract.ts";
import { Kernel, rows } from "./kernel.ts";
import { lastListing, lastParts } from "./register.ts";
import { text } from "./rows.ts";
import { GIVERS, RECEIPTS, REGISTER } from "./tables.ts";

type Judged<C extends string> = {
  readonly code: C;
  readonly severity: "error" | "warning";
  readonly path: string | null;
};

// The home the register names for the digest, or `null` when it names none.
function homeNamed(kernel: Kernel, capture: Sha256Hex): string | null {
  return homeRow(kernel, capture)?.document ?? null;
}

// The register's row for the digest: the home it names, and whether that home's sight is limited (recorded under a
// project, or restricted to projects); `null` when it names none.
function homeRow(kernel: Kernel, capture: Sha256Hex): { readonly document: string; readonly limited: boolean } | null {
  const [row] = rows(kernel, sql`SELECT document, project, restricted_to FROM ${REGISTER} WHERE capture = ${capture}`);
  if (row === undefined) return null;
  return { document: text(row, "document"), limited: row.project !== null || row.restricted_to !== null };
}

/** The register check: a file whose bytes the register homes at another document is a second home of them, an error
 *  while that document is held, or while its sight is limited, and undetermined, as a warning, when a home seen by
 *  every caller cannot be resolved. A home whose sight is limited is judged held whatever the reader resolves, so the
 *  check is fed the same input at the gate, under the writer's sight, and at the audit, and refuses the second home as
 *  `registerBytes` does, never naming the holder. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:ta5ckm — A check is fed identical input wherever it runs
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
        const home = homeRow(kernel, file.sha256);
        if (home === null || home.document === subject.id) continue;
        found.push(
          !home.limited && read(home.document as CheckSubject["id"]) === null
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
        const capture = text(row, "capture") as Sha256Hex;
        const file = subject.files.find((one) => one.sha256 === capture);
        if (file?.held === "inline") continue;
        const { parts } = lastParts(rows(kernel, lastListing(capture)));
        const answers =
          parts.length === 0 ? [await probe(capture)] : await Promise.all(parts.map((part) => probe(part.sha256)));
        const path = file?.path ?? null;
        if (answers.includes(false)) found.push({ code: "capture_absent", severity: "error", path });
        else if (answers.includes(null)) found.push({ code: "capture_undetermined", severity: "warning", path });
      }
      return found;
    },
  };
}

/** What a capture's publication would leave unstated, or `null` when provenance holds nothing of those bytes: it reads
 *  every receipt of the capture, and the register. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
function unstated(kernel: Kernel, capture: Sha256Hex): readonly CaptureUnstated[] | null {
  const receipts = rows(
    kernel,
    sql`SELECT r.hops AS hops, r.authority AS authority, g.name AS giver FROM ${RECEIPTS} AS r LEFT JOIN ${GIVERS} AS g ON g.seq = r.seq WHERE r.capture = ${capture}`,
  );
  if (receipts.length === 0) return homeNamed(kernel, capture) === null ? null : ["route_unrecorded"];
  const chains = receipts.map((row) => stated(row.hops, row.authority, row.giver));
  const found: CaptureUnstated[] = [];
  if (chains.some((one) => !one.route)) found.push("route_unrecorded");
  if (chains.some((one) => !one.attested)) found.push("hop_unattested");
  if (chains.some((one) => !one.authority)) found.push("authority_unstated");
  return found;
}

export function captureUnstated(provenance: Provenance, capture: Sha256Hex): readonly CaptureUnstated[] | null {
  return unstated(Kernel.of(provenance), capture);
}

/** The check of a published bundle, over each file whose bytes provenance holds as a capture (registered, or with a
 *  receipt): what it reads is in the corpus. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
export function publishedCheck(kernel: Kernel): CheckSpec<CaptureUnstated> {
  return {
    name: "published_capture_stated",
    invariant: 18,
    appliesTo: "every",
    scopes: ["published"],
    readsAcross: ["corpus"],
    codes: ["route_unrecorded", "hop_unattested", "authority_unstated"],
    judge: (subject) =>
      subject.files.flatMap((file) =>
        (unstated(kernel, file.sha256) ?? []).map(
          (code): Judged<CaptureUnstated> => ({ code, severity: "error", path: file.path }),
        ),
      ),
  };
}

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const named = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// A stored value that cannot be read states nothing. A hop that withholds who attests it is the giver's.
function stated(
  hops: unknown,
  authority: unknown,
  giver: unknown,
): { readonly route: boolean; readonly attested: boolean; readonly authority: boolean } {
  const chain = parsed(hops);
  const basis = parsed(authority);
  const list = Array.isArray(chain) ? (chain as readonly unknown[]) : [];
  return {
    route: list.length > 0,
    attested: list.every((hop) => isMap(hop) && named(hop.who === null ? giver : hop.who)),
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

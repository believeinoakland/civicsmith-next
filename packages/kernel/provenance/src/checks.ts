// The checks provenance adds to the record's catalog: the register check at the gate (which the audit runs too), the
// audit's check that each registered capture's bytes are held, and the check that a published capture states its
// route and authority. Each reads provenance's own tables through its handle.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AuditCheckSpec, CheckReader, CheckSpec, CheckSubject } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CaptureUnstated, Provenance } from "../contract.ts";
import { holdsBytes, refusesAnother } from "./holding.ts";
import { Kernel, limitedNow, openNow, rows, seenBy, visible } from "./kernel.ts";
import { lastListing, lastParts } from "./register.ts";
import { projectOf, text } from "./rows.ts";
import { GIVERS, RECEIPTS, REGISTER } from "./tables.ts";

type Judged<C extends string> = {
  readonly code: C;
  readonly severity: "error" | "warning";
  readonly path: string | null;
};

// Whether the bytes have a home open to the team now, given the record as every caller reads it: held; or named by a
// row never limited, whose document cannot be read. One limited to projects now is neither, whether or not the reader
// sees it.
function openHome(kernel: Kernel, homes: readonly Row[], read: CheckReader): "held" | "unresolved" | null {
  let unresolved = false;
  for (const row of homes) {
    if (limitedNow(kernel, row.document) !== null) continue;
    const view = read(text(row, "document") as CheckSubject["id"]);
    if (view !== null && view.project === null && view.restrictedTo === null) return "held";
    if (view === null && row.project === null && row.restricted_to === null) unresolved = true;
  }
  return unresolved ? "unresolved" : null;
}

/** The register check: a bundle the whole team may see, holding a file whose bytes the register homes at another
 *  document open to the team and not at the bundle, is a second home of them, an error; and undetermined, as a warning,
 *  when such a home cannot be resolved. It says nothing of bytes homed only where projects are named, nor of a bundle
 *  limited to projects, whose member it cannot know: `registerBytes` judges those, and a refusal here would tell of
 *  them. What is open is seen by every caller, so the check is fed the same input at the gate, under the writer's
 *  sight, and at the audit. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
      if (subject.limited) return [];
      const found: Judged<"home_held" | "home_unresolved">[] = [];
      for (const file of subject.files) {
        const homes = rows(
          kernel,
          sql`SELECT document, capture, project, restricted_to FROM ${REGISTER} WHERE capture = ${file.sha256}`,
        ).filter((home) => refusesAnother(kernel, home));
        if (homes.some((row) => row.document === subject.id)) continue;
        const open = openHome(kernel, homes, read);
        if (open === "held") found.push({ code: "home_held", severity: "error", path: file.path });
        if (open === "unresolved") found.push({ code: "home_unresolved", severity: "warning", path: file.path });
      }
      return found;
    },
  };
}

/** The audit's check of each capture the register homes at the bundle, but those of a file that gave way, whose bytes are
 *  held no more and asked for no more: held when the bundle holds it inline; held in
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
        if (!holdsBytes(kernel, subject.id, capture)) continue;
        const file = subject.files.find((one) => one.sha256 === capture);
        if (file?.held === "inline") continue;
        const parts = lastParts(rows(kernel, lastListing(capture, subject.id)));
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

/** What a capture's publication would leave unstated, given which of its homes' rows are open to the team now and which
 *  may be read where none is: `null` when there is neither. An open home settles it whatever a limited one holds, so
 *  that no answer tells of one. Of the open ones, as of the limited ones read, those that hold the bytes speak for them,
 *  and one whose file gave way only where no other does. One open home whose record states it all is enough; limited
 *  ones must each state it. Else it is all that theirs leave unstated. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
function unstated(
  kernel: Kernel,
  capture: Sha256Hex,
  isOpen: (row: Row) => boolean,
  mayRead: (row: Row) => boolean,
): readonly CaptureUnstated[] | null {
  const receipts = rows(
    kernel,
    sql`SELECT r.document AS document, r.project AS project, r.restricted_to AS restricted_to, r.hops AS hops, r.authority AS authority, iif(r.source ->> '$.source' IN ('stated', 'unnamed_sender'), coalesce(g.name, r.source ->> '$.source'), NULL) AS giver FROM ${RECEIPTS} AS r LEFT JOIN ${GIVERS} AS g ON g.seq = r.seq WHERE r.capture = ${capture}`,
  );
  const homes = rows(kernel, sql`SELECT document, project, restricted_to FROM ${REGISTER} WHERE capture = ${capture}`);
  const named = [...homes, ...receipts];
  const open = named.filter(isOpen);
  const read = open.length > 0 ? open : named.filter(mayRead);
  if (read.length === 0) return null;
  const holding = read.filter((row) => holdsBytes(kernel, text(row, "document") as CheckSubject["id"], capture));
  const documents = new Set((holding.length > 0 ? holding : read).map((row) => row.document));
  const left = new Set<CaptureUnstated>();
  for (const document of documents) {
    const found = unstatedOf(receipts.filter((row) => row.document === document));
    if (found.length === 0 && open.length > 0) return [];
    for (const code of found) left.add(code);
  }
  return CODES.filter((code) => left.has(code));
}

const CODES = ["route_unrecorded", "hop_unattested", "authority_unstated"] as const;

// What one home's receipts leave unstated.
function unstatedOf(receipts: readonly Row[]): readonly CaptureUnstated[] {
  if (receipts.length === 0) return ["route_unrecorded"];
  const chains = receipts.map((row) => stated(row.hops, row.authority, row.giver));
  const found: CaptureUnstated[] = [];
  if (chains.some((one) => !one.route)) found.push("route_unrecorded");
  if (chains.some((one) => !one.attested)) found.push("hop_unattested");
  if (chains.some((one) => !one.authority)) found.push("authority_unstated");
  return found;
}

export function captureUnstated(
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
): readonly CaptureUnstated[] | null {
  const kernel = Kernel.of(provenance);
  const seen = seenBy(kernel, ctx);
  return unstated(
    kernel,
    capture,
    (row) => openNow(kernel, ctx, row),
    (row) => visible(ctx.sight, projectOf(row)) && seen(row),
  );
}

/** The check of a published bundle, over each file whose bytes provenance holds as a capture (registered, or with a
 *  receipt): what it reads is in the corpus. It knows no caller, so where no home is open it reads every limited one. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
export function publishedCheck(kernel: Kernel): CheckSpec<CaptureUnstated> {
  return {
    name: "published_capture_stated",
    invariant: 18,
    appliesTo: "every",
    scopes: ["published"],
    readsAcross: ["corpus"],
    codes: CODES,
    judge: (subject, read) => {
      const isOpen = (row: Row): boolean =>
        row.project === null &&
        limitedNow(kernel, row.document) === null &&
        (row.restricted_to === null || read(text(row, "document") as CheckSubject["id"])?.restrictedTo === null);
      return subject.files.flatMap((file) =>
        (unstated(kernel, file.sha256, isOpen, () => true) ?? []).map(
          (code): Judged<CaptureUnstated> => ({ code, severity: "error", path: file.path }),
        ),
      );
    },
  };
}

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const named = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// A stored value that cannot be read states nothing. A hop that withholds who attests it is the giver's, who stated it
// though a copy put back does not hold their name.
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

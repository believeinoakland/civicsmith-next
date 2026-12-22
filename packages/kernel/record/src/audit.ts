// The minimal audit pass: every gate check and every audit check that applies, over a page of held bundles, writing
// nothing.
import { type Id, type Outcome, readDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  AuditCheckSpec,
  AuditFinding,
  BytesProbe,
  CheckId,
  CheckMalformed,
  CheckTaken,
  RecordHold,
  RecordKernel,
  ScopesEmpty,
} from "../contract.ts";
import { addCheck, applies, findingOf, runGate } from "./checks.ts";
import { TEAM_WIDE } from "./edges.ts";
import { Kernel } from "./kernel.ts";
import {
  bundleRows,
  DOCUMENT,
  inSight,
  query,
  type Reach,
  restrictionOf,
  shownTo,
  statement,
  versionRow,
  visible,
} from "./rows.ts";
import { BUNDLES } from "./tables.ts";
import { ownContext, readerFor, subjectOf, textReader, writerReader } from "./write.ts";

// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
export function registerAuditCheck<C extends string>(
  hold: RecordHold,
  check: AuditCheckSpec<C>,
): Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> {
  return addCheck(hold, check, { form: "audit", judge: check.judge });
}

// The places the audit reads, in order: each team-wide scope a package is bound in, then each project given.
function placesOf(kernel: Kernel, projects: readonly Id<string>[]): readonly Reach[] {
  const places: Reach[] = [];
  for (const scope of TEAM_WIDE) {
    const store = kernel.handleOn(scope, null);
    if (store !== null) places.push({ store, scope, project: null, tx: null });
  }
  for (const project of projects) {
    const store = kernel.handleOn("project", project);
    if (store !== null) places.push({ store, scope: "project", project, tx: null });
  }
  return places;
}

// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export async function auditPage(
  record: RecordKernel,
  ctx: CallContext,
  probe: BytesProbe,
  projects: readonly Id<string>[],
  after: number,
  limit: number,
): Promise<{ readonly findings: readonly AuditFinding[]; readonly next: number | null }> {
  const kernel = Kernel.of(record);
  kernel.serve();
  let skip = Number.isSafeInteger(after) && after > 0 ? after : 0;
  let left = Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, 200) : 0;
  let position = skip;
  const findings: AuditFinding[] = [];
  let more = false;
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  for (const reach of placesOf(kernel, projects)) {
    if (!visible(ctx.sight, reach.project)) continue;
    const [counted] = query(
      reach,
      statement`SELECT count(*) AS held FROM ${BUNDLES} AS b WHERE b.project IS ${reach.project} AND ${inSight(ctx.sight, "b.id")}`,
    );
    const held = Number(counted?.held ?? 0);
    if (skip >= held) {
      skip -= held;
      continue;
    }
    if (left === 0) {
      more = true;
      break;
    }
    const rows = bundleRows(
      reach,
      statement`SELECT b.* FROM ${BUNDLES} AS b WHERE b.project IS ${reach.project} AND ${inSight(ctx.sight, "b.id")} ORDER BY b.id LIMIT ${left} OFFSET ${skip}`,
    );
    if (skip + rows.length < held) more = true;
    skip = 0;
    for (const row of rows) {
      findings.push(...(await auditOne(kernel, reach, row, probe, ctx)));
      position++;
      left--;
    }
    if (more) break;
  }
  return { findings, next: more ? position : null };
}

// Runs every check that applies over one held bundle, as its live version holds it.
async function auditOne(
  kernel: Kernel,
  reach: Reach,
  row: ReturnType<typeof bundleRows>[number],
  probe: BytesProbe,
  ctx: CallContext,
): Promise<readonly AuditFinding[]> {
  const sight = ctx.sight;
  const version = versionRow(reach, row.id, row.version, writerReader(kernel));
  if (version === null) throw new Error("record: a live bundle's version is held");
  const text = textReader(reach, row.id, version.files, new Map());
  const documentText = text(DOCUMENT) ?? "";
  const restriction = restrictionOf(reach, row.id);
  const subject = subjectOf(
    row.id,
    row.type,
    { type: row.type, version: version.stamp },
    version.writer,
    { by: version.by, class: version.class },
    documentText,
    readDocument(documentText).findings,
    version.files,
    text,
    null,
    restriction !== null,
  );
  const reader = readerFor(kernel, reach, sight);
  const own = ownContext(
    kernel,
    reach,
    row.id,
    version.kind === "replayed" ? null : version.at,
    true,
    false,
    false,
    ctx,
  );
  const found = [...runGate(kernel, reach.scope, subject, reader, own)];
  for (const entry of kernel.catalog) {
    if (entry.judge.form !== "audit" || !applies(entry, subject.stamp, reach.scope)) continue;
    const judged = await entry.judge.judge(subject, reader([reach.scope, ...entry.readsAcross]), probe);
    for (const one of judged) found.push(findingOf(entry, one));
  }
  const restrictedTo = shownTo(sight, restriction);
  return found.map((finding) => Object.freeze({ bundle: row.id, finding, restrictedTo }));
}

// Reading a copy's manifest, beginning its restoration, and taking the manifest's parts, whose last has the pages and
// files listed held to the tables stated and to the counts.
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  abandonFile,
  type CopyNotEmpty,
  type FileUpload,
  isNewCopy,
  type PageOutOfOrder,
  parseFileUpload,
  type Scope,
  sql,
} from "@civicsmith/kernel-store";
import {
  countEntries,
  type ExportCounts,
  type ExportedFiles,
  type ExportId,
  type ExportManifest,
  type FormUnknown,
  type KindUnread,
  type ManifestAltered,
  type ManifestEntry,
  type ManifestMalformed,
  type PartFault,
  type ReasonMalformed,
  readManifest,
  readManifestPart,
  type TableStated,
  type TeamCopyKind,
} from "@civicsmith/slice-export";
import type { CopyMisfits, CopyRead, RestorationUnbegun, RestoreUnready, StepOther } from "../contract.ts";
import { REASON_MAX } from "./constants.ts";
import { fitOf, isStatedAlike, planOf, readOf } from "./fit.ts";
import { accept, refuse } from "./outcome.ts";
import { addFault, addRemark, closeCheck, hasFault, moveTo, openRun, type Run } from "./run.ts";
import { type Query, type RestoreState, unreadyIn } from "./state.ts";
import { FILES, LEFT, NOTES, PAGES, PARTS, RUN } from "./tables.ts";

const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];

type Read = { readonly manifest: ExportManifest; readonly fingerprint: CopyRead["fingerprint"] };

const isComplete = (manifest: unknown): boolean =>
  (manifest as { readonly kind?: unknown } | null)?.kind === ("complete" satisfies TeamCopyKind);

// A manifest's text is canonical, so a text that is not is no manifest's.
function manifestIn(text: string): Outcome<Read, ManifestMalformed | FormUnknown | KindUnread> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return refuse("manifest_malformed");
  }
  const read = readManifest(value);
  // A complete copy is refused whether or not its manifest is whole, since nothing here puts back its parts.
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  if ((read.ok || read.code === "manifest_malformed") && isComplete(value)) return refuse("kind_unread");
  if (!read.ok) return refuse(read.code);
  return sha256(text) === read.value.fingerprint ? read : refuse("manifest_malformed");
}

export function readCopyRun(
  state: RestoreState,
  { manifest }: { readonly manifest: string },
): Outcome<CopyRead, ManifestMalformed | FormUnknown | KindUnread> {
  const read = manifestIn(manifest);
  return read.ok ? accept(readOf(read.value.manifest, read.value.fingerprint, state.tables(), state.inPart)) : read;
}

type BeginArgs = { readonly manifest: string; readonly fingerprint: string | null; readonly reason: string };
type BeginRefusal =
  | ReasonMalformed
  | RestoreUnready
  | CopyNotEmpty
  | ManifestMalformed
  | FormUnknown
  | KindUnread
  | ManifestAltered
  | CopyMisfits;

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export async function beginRestorationRun(
  state: RestoreState,
  ctx: CallContext,
  { manifest: text, fingerprint: expected, reason }: BeginArgs,
): Promise<Outcome<{ readonly export: ExportId; readonly parts: number }, BeginRefusal>> {
  if (reason.trim() === "" || reason.length > REASON_MAX) return refuse("reason_malformed");
  if (unreadyIn(state).length > 0) return refuse("restore_unready");
  const read = manifestIn(text);
  if (!read.ok) return read;
  const { manifest, fingerprint } = read.value;
  if (expected !== null && expected !== fingerprint) return refuse("manifest_altered");
  const own = state.tables();
  if (fitOf(manifest, own, state.inPart).misfits.length > 0) return refuse("copy_misfits");
  if (!isNewCopy(state.start.restorer, planOf(manifest, own))) return refuse("copy_not_empty");
  const uploads = state.query(sql`SELECT files, upload FROM ${FILES} WHERE upload IS NOT NULL`);
  const begun = state.write<{ readonly export: ExportId; readonly parts: number }, never>(ctx, (_tx, query) => {
    // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
    for (const [files, left] of LEFT)
      query(
        sql`INSERT OR IGNORE INTO ${left} (sha256) SELECT sha256 FROM ${FILES} WHERE files = ${files} AND given = 1`,
      );
    for (const table of [RUN, PARTS, ...NOTES]) query(sql`DELETE FROM ${table}`);
    const counted = canonicalJson(countEntries([]));
    query(
      sql`INSERT INTO ${RUN} (only, manifest, fingerprint, known, alike, reason, by_actor, step, had, counted, blind) VALUES (1, ${text}, ${fingerprint}, ${expected === null ? 0 : 1}, ${isStatedAlike(manifest, own) ? 1 : 0}, ${reason}, ${ctx.caller}, 'parts', 0, ${counted}, 0)`,
    );
    layOut(query, manifest, own);
    if (manifest.parts.length === 0) closeParts(query, { ...must(query), had: 0 });
    return accept({ export: manifest.export, parts: manifest.parts.length });
  });
  // What an upload left open holds is of the restoration forgotten; the platform drops what is not abandoned here.
  for (const { files, upload } of uploads) {
    const open = parseFileUpload(JSON.parse(String(upload)));
    if (open.ok) await abandonFile(storeOf(state, files as ExportedFiles), open.value as FileUpload);
  }
  return begun;
}

const must = (query: Query): Run => {
  const run = openRun(query);
  if (!run.ok) throw new TypeError("restore: a restoration just begun is not there");
  return run.value;
};

/** The store a file is of. */
export const storeOf = (state: RestoreState, files: ExportedFiles) => state.start[files];

// Lays out what the copy is to give: each table whose rows it carries, in the order it states them, then the scopes'
// markers.
function layOut(query: Query, manifest: ExportManifest, own: ReturnType<RestoreState["tables"]>): void {
  let n = 0;
  const add = (scope: string, owner: string, name: string, passed: boolean): void => {
    query(
      sql`INSERT INTO ${PARTS} (scope, owner, name, n, pages, checked, written, passed) VALUES (${scope}, ${owner}, ${name}, ${n++}, 0, 0, 0, ${passed ? 1 : 0})`,
    );
  };
  for (const { scope, owner, table } of manifest.unsettled ?? [])
    addRemark(query, "table_unsettled", { scope, owner, table });
  for (const { scope, owner, table, carried } of manifest.tables) {
    const here = own.find((one) => one.scope === scope && one.owner === owner && one.table === table);
    if (carried === "rows") add(scope, owner, table, here !== undefined && here.derivedFrom.length > 0);
    else if (here === undefined) addRemark(query, "table_unexpected", { scope, owner, table });
  }
  for (const scope of SCOPES) add(scope, "", "", false);
}

// ---- the manifest's parts ----

export function givePartRun(
  state: RestoreState,
  ctx: CallContext,
  { part, body }: { readonly part: number; readonly body: string },
): Outcome<{ readonly had: number }, RestorationUnbegun | StepOther | PartFault | PageOutOfOrder> {
  return state.write(ctx, (_tx, query) => {
    const opened = openRun(query);
    if (!opened.ok) return opened;
    const run = opened.value;
    if (part < run.had) return accept({ had: run.had });
    if (run.step !== "parts") return refuse("step_other");
    if (part > run.had) return refuse("page_out_of_order");
    const entries = readManifestPart(run.manifest, part, body);
    if (!entries.ok) return entries;
    keepEntries(query, run.manifest.tables, entries.value, part);
    const counts = countEntries(entries.value);
    const counted = { ...run.counted };
    for (const name of Object.keys(counted) as (keyof typeof counted)[]) counted[name] += counts[name];
    const had = part + 1;
    query(sql`UPDATE ${RUN} SET had = ${had}, counted = ${canonicalJson(counted)}`);
    if (had === run.manifest.parts.length) closeParts(query, { ...run, had, counted });
    return accept({ had });
  });
}

// A page is kept by its place, and a file by its digest, so one listed twice is found as it is kept.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function keepEntries(
  query: Query,
  tables: readonly TableStated[],
  entries: readonly ManifestEntry[],
  part: number,
): void {
  const stated = new Map(tables.map((table) => [`${table.scope} ${table.owner} ${table.table}`, table]));
  for (const entry of entries) {
    if (entry.entry === "file") {
      const { files, sha256: digest, holding, size } = entry;
      const kept = query(
        sql`INSERT INTO ${FILES} (files, sha256, holding, size) VALUES (${files}, ${digest}, ${holding}, ${size}) ON CONFLICT DO NOTHING RETURNING files`,
      );
      if (kept.length === 0) addFault(query, "part_fault", { index: part, files, sha256: digest });
      continue;
    }
    // Every copy taken here is a reduced one, which lists no page of parts.
    if (entry.entry === "source_page") {
      addFault(query, "sources_misstated", { part: entry.part, page: entry.page });
      continue;
    }
    const { scope, index } = entry;
    const { owner, table } = entry.entry === "page" ? entry : { owner: "", table: "" };
    const at = entry.entry === "page" ? { scope, owner, table, index } : { scope, index };
    if (entry.entry === "page") {
      const of = stated.get(`${scope} ${owner} ${table}`);
      if (of?.carried !== "rows") {
        addFault(query, "withheld_carried", at);
        continue;
      }
      if (of.class !== entry.class) addFault(query, "table_misstated", at);
    }
    const kept = query(
      sql`INSERT INTO ${PAGES} (scope, owner, name, page, entry) VALUES (${scope}, ${owner}, ${table}, ${index}, ${canonicalJson(entry as JsonValue)}) ON CONFLICT DO NOTHING RETURNING page`,
    );
    if (kept.length === 0) addFault(query, "page_misplaced", at);
  }
}

// Holds what the whole manifest lists to its counts, and each table and each scope's markers to a sequence of pages
// from 0 with none missing.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
function closeParts(query: Query, run: Run): void {
  query(
    sql`UPDATE ${PARTS} AS p SET pages = (SELECT count(*) FROM ${PAGES} AS g WHERE g.scope = p.scope AND g.owner = p.owner AND g.name = p.name)`,
  );
  const gaps = query(
    sql`WITH g AS (SELECT scope, owner, name, page, lag(page, 1, -1) OVER (PARTITION BY scope, owner, name ORDER BY page) + 1 AS lacks FROM ${PAGES}) SELECT p.scope, p.owner, p.name, coalesce(g.lacks, 0) AS lacks FROM ${PARTS} AS p LEFT JOIN g ON g.scope = p.scope AND g.owner = p.owner AND g.name = p.name WHERE g.page IS NULL OR g.page <> g.lacks ORDER BY p.n, lacks`,
  );
  for (const { scope, owner, name, lacks } of gaps) {
    const of = owner === "" ? {} : { owner: String(owner), table: String(name) };
    addFault(query, "page_missing", { scope: scope as Scope, ...of, index: Number(lacks) });
  }
  const counts: ExportCounts = { tables: run.manifest.tables.length, ...run.counted };
  for (const [item, count] of Object.entries(counts))
    if (run.manifest.counts[item as keyof ExportCounts] !== count) addFault(query, "counts_differ", { item });
  if (!hasFault(query)) return moveTo(query, "copy");
  closeCheck(query, run);
  moveTo(query, "refused");
}

// The pages of a complete copy's parts: listed by the manifest in one order, part by part, and given in that order
// twice, to be checked and to be kept. Of what was given only how many is noted, since the next one follows from it.
import { keepPartPage } from "@civicsmith/intake-source-parts";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PageOutOfOrder, sql } from "@civicsmith/kernel-store";
import {
  type ExportManifest,
  FINDINGS_MAX,
  readSourcePage,
  type SourcePageAltered,
  type SourcePageEntry,
} from "@civicsmith/slice-export";
import type { RestorationUnbegun, SourcePageGiven, StepOther, Unlisted } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { addFault, isPastCheck, openRun, type Run, runAt } from "./run.ts";
import type { Query, RestoreState } from "./state.ts";
import { RUN, SOURCES } from "./tables.ts";

type Place = Pick<SourcePageEntry, "part" | "page">;

/** How many pages the parts of a copy have in all; 0 for a reduced copy. */
export const sourcePagesOf = ({ sources }: ExportManifest): number =>
  sources === undefined ? 0 : sources.pages * sources.locks.length;

/** Whether every page of the parts has come as far as said. */
export const isEverySourcePage = ({ manifest, sources }: Run, as: "checked" | "written"): boolean =>
  sources[as] === sourcePagesOf(manifest);

/** The place of a page among all of the parts, from 0, or `null` where they have no such page. */
function placeOf({ sources }: ExportManifest, { part, page }: Place): number | null {
  if (sources === undefined || part >= sources.locks.length || page >= sources.pages) return null;
  return part * sources.pages + page;
}

// ---- as the manifest lists them ----

/** Whether the manifest's parts had so far list any page of the copy's parts. */
export const isAnyListed = (query: Query): boolean => query(sql`SELECT 1 FROM ${SOURCES} LIMIT 1`).length > 0;

/** Keeps the entry of a page, or notes that it has no place, stands twice, or comes after a later one. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function keepSourceEntry(query: Query, manifest: ExportManifest, entry: SourcePageEntry): void {
  const { part, page, size, fingerprint } = entry;
  const place = placeOf(manifest, entry);
  const [last] = query(sql`SELECT part, page FROM ${SOURCES} ORDER BY part DESC, page DESC LIMIT 1`);
  const before = last === undefined ? null : placeOf(manifest, { part: Number(last.part), page: Number(last.page) });
  const isInOrder = place !== null && (before === null || place > before);
  if (!isInOrder) addFault(query, "sources_misstated", { part, page });
  if (place !== null)
    query(
      sql`INSERT INTO ${SOURCES} (part, page, size, fingerprint, faulted) VALUES (${part}, ${page}, ${size}, ${fingerprint}, ${isInOrder ? 0 : 1}) ON CONFLICT DO NOTHING`,
    );
}

/** Notes that the pages listed so far stand before an entry of another kind, which all come first. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function endListed(query: Query): void {
  const early = query(sql`SELECT part, page FROM ${SOURCES} WHERE faulted = 0 ORDER BY part, page`);
  if (early.length === 0) return;
  for (const { part, page } of early) addFault(query, "sources_misstated", { part: Number(part), page: Number(page) });
  query(sql`UPDATE ${SOURCES} SET faulted = 1 WHERE faulted = 0`);
}

/** Holds the pages listed to how many pages every part is said to have, and the parts to one length. What is said may be
 *  any number, so of those missing the first are noted, and how many more there are. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function closeListed(query: Query, manifest: ExportManifest): void {
  const { sources } = manifest;
  if (sources === undefined) return;
  const parts = new Map(
    query(sql`SELECT part, count(*) AS n, sum(size) AS size FROM ${SOURCES} GROUP BY part ORDER BY part`).map((row) => [
      Number(row.part),
      { listed: Number(row.n), size: Number(row.size) },
    ]),
  );
  const isWhole = (part: number) => parts.get(part)?.listed === sources.pages;
  let left = sourcePagesOf(manifest);
  for (const { listed } of parts.values()) left -= listed;
  let noted = 0;
  for (let part = 0; part < sources.locks.length && left > 0; part += 1) {
    if (isWhole(part)) continue;
    const had = new Set(query(sql`SELECT page FROM ${SOURCES} WHERE part = ${part}`).map((row) => Number(row.page)));
    for (let page = 0; page < sources.pages && left > 0; page += 1) {
      if (had.has(page)) continue;
      noted += 1;
      const times = noted < FINDINGS_MAX ? 1 : left;
      addFault(query, "source_page_missing", { part, page }, times);
      left -= times;
    }
  }
  const whole = [...parts].filter(([part]) => isWhole(part));
  for (const [part, { size }] of whole) if (size !== whole[0]?.[1].size) addFault(query, "sources_misstated", { part });
}

// ---- as they are given ----

type Refusal = RestorationUnbegun | StepOther | Unlisted | PageOutOfOrder | SourcePageAltered;
type Had = { readonly had: number };

/** Reads the page given as the next of the parts, `had` of which came before; or answers one that is had. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
function nextIn(
  query: Query,
  { manifest }: Run,
  had: number,
  given: SourcePageGiven,
): Outcome<Uint8Array | "had", Refusal> {
  const place = placeOf(manifest, given);
  if (place === null) return refuse("unlisted");
  if (place < had) return accept("had");
  if (place > had) return refuse("page_out_of_order");
  const { part, page } = given;
  const [listed] = query(sql`SELECT size, fingerprint FROM ${SOURCES} WHERE part = ${part} AND page = ${page}`);
  if (listed === undefined) return refuse("unlisted");
  const entry = { part, page, size: Number(listed.size), fingerprint: listed.fingerprint as Sha256Hex };
  return readSourcePage({ entry: "source_page", ...entry }, given.body);
}

export function checkSourcePageRun(
  state: RestoreState,
  ctx: CallContext,
  given: SourcePageGiven,
): Outcome<Had, Refusal> {
  return state.write<Had, Refusal>(ctx, (_tx, query) => {
    const opened = openRun(query);
    if (!opened.ok) return opened;
    const run = opened.value;
    if (run.step !== "copy" && !isPastCheck(run.step)) return refuse("step_other");
    const had = run.sources.checked;
    const read = nextIn(query, run, had, given);
    if (!read.ok) return read;
    if (read.value === "had") return accept({ had });
    query(sql`UPDATE ${RUN} SET sources_checked = ${had + 1}`);
    return accept({ had: had + 1 });
  });
}

// The page is kept in a commit of its own, and that it is kept is noted after, so a call broken off between the two has
// it kept again, which changes nothing.
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export function writeSourcePageRun(
  state: RestoreState,
  ctx: CallContext,
  given: SourcePageGiven,
): Outcome<Had, Refusal> {
  const opened = runAt(state.query, "written");
  if (!opened.ok) return opened;
  const { manifest, sources } = opened.value;
  const read = nextIn(state.query, opened.value, sources.written, given);
  if (!read.ok) return read;
  if (read.value === "had" || manifest.sources === undefined) return accept({ had: sources.written });
  const { part, page } = given;
  keepPartPage(state.start.sourceParts, manifest.export, manifest.sources, { part, page }, read.value);
  const had = sources.written + 1;
  return state.write(ctx, (_tx, query) => {
    query(sql`UPDATE ${RUN} SET sources_written = ${had}`);
    return accept({ had });
  });
}

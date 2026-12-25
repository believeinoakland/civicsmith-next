// The versions of a draft's words kept while a litigation hold covers its case: each part as it stood, kept as it is
// written over; what a call is shown of them; and that they go once no hold covers the case any more.

import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { reach } from "./drafts.ts";
import { DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { PARTS, partsOf } from "./parts.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { Eyes, shownTo } from "./sight.ts";
import { DraftsState, getText, putText, runIn, type Shelf } from "./state.ts";
import { DRAFT, KEPT, KEPT_WORDS, NAMING } from "./tables.ts";
import { json, keyOf, limitOf, textOrNull } from "./values.ts";

/** The case a hold on a draft's case would name: the one it is of, or was last named for; `null` where it has none. */
function caseOf(shelf: Shelf, draft: string): Id<"CASE"> | null {
  const row = shelf.row(
    sql`SELECT coalesce(d.case_id, d.published_case, n.case_id) AS of_case FROM ${DRAFT} AS d LEFT JOIN ${NAMING} AS n ON n.project = d.project AND n.draft = d.draft WHERE d.project = ${shelf.project} AND d.draft = ${draft}`,
  );
  return textOrNull<Id<"CASE">>(row?.of_case);
}

/** The cases a version is kept for. */
const casesIn = (kept: Row): readonly (Id<"CASE"> | null)[] => json(kept.of_cases);

/** Whether a version is to be kept: a hold covers the case or the project, or it can't be told that none does. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
const isHeld = (shelf: Shelf, of: Id<"CASE"> | null): boolean =>
  shelf.state.holds === null || shelf.state.holds(shelf.project, of) !== false;
export const keepsVersions = (shelf: Shelf, draft: string): boolean => isHeld(shelf, caseOf(shelf, draft));

/** Keeps the parts given as they stand, in the transaction of the act that is about to write over them or to take the
 *  draft off its case, where a hold covers that case. A part nobody wrote holds nothing to keep. One kept as its draft
 *  left another case is the same version still, and is from now on kept for this case too. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function keep(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  by: Actor,
  parts: Partial<C.DraftParts> = partsOf(shelf, draft),
): void {
  const of = caseOf(shelf, draft);
  if (!isHeld(shelf, of)) return;
  const { project } = shelf;
  for (const part of PARTS) {
    const was = parts[part];
    if (was === undefined || was.words === null) continue;
    const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${KEPT} WHERE project = ${project}`);
    const began = was.began === null ? null : keyOf(was.began);
    const before = keptVersion(shelf, draft, was.stamp);
    const cases = before === null ? [] : casesIn(before);
    const now = keyOf(cases.includes(of) ? cases : [...cases, of]);
    runIn(
      tx,
      sql`INSERT INTO ${KEPT} (project, version, n, draft, part, of_cases, written_by, written_at, began, kept_at, kept_by) VALUES (${project}, ${was.stamp}, ${Number(last?.n ?? 0) + 1}, ${draft}, ${part}, ${now}, ${was.by}, ${was.at}, ${began}, ${shelf.state.instant()}, ${by}) ON CONFLICT (project, version) DO UPDATE SET of_cases = excluded.of_cases`,
    );
    putText(tx, shelf, KEPT_WORDS, was.stamp, keyOf(was.words));
  }
}

/** The kept versions of one part of a draft. */
export const keptOfPart = (shelf: Shelf, draft: string, part: C.DraftPart): readonly string[] =>
  shelf
    .rows(sql`SELECT version FROM ${KEPT} WHERE project = ${shelf.project} AND draft = ${draft} AND part = ${part}`)
    .map(({ version }) => String(version));
/** The kept version of a draft an id names, or `null`. */
export const keptVersion = (shelf: Shelf, draft: string, version: string): Row | null =>
  shelf.row(sql`SELECT * FROM ${KEPT} WHERE project = ${shelf.project} AND draft = ${draft} AND version = ${version}`);

/** The words of every version kept of a draft, for as long as they are held: also where a hold was released and nothing
 *  has removed them yet. */
export const keptWords = (
  shelf: Shelf,
  draft: string,
): readonly { readonly part: C.DraftPart; readonly words: C.DraftWords[C.DraftPart] }[] =>
  shelf
    .rows(sql`SELECT version, part FROM ${KEPT} WHERE project = ${shelf.project} AND draft = ${draft}`)
    .map(({ version, part }) => {
      const text = getText(shelf, KEPT_WORDS, String(version));
      if (text === null) throw new TypeError("case-drafts: a kept version has no words");
      return { part: part as C.DraftPart, words: json(text) };
    });

export function dropKept(tx: Transaction, shelf: Shelf, version: string): void {
  runIn(tx, sql`DELETE FROM ${KEPT} WHERE project = ${shelf.project} AND version = ${version}`);
  putText(tx, shelf, KEPT_WORDS, version, null);
}

/** Each list of cases that versions are kept for, by whether a hold covers any of them still. */
const casesKept = (shelf: Shelf, held: boolean): readonly string[] =>
  shelf
    .rows(sql`SELECT DISTINCT of_cases FROM ${KEPT} WHERE project = ${shelf.project}`)
    .filter((row) => casesIn(row).some((of) => isHeld(shelf, of)) === held)
    .map((row) => String(row.of_cases));
/** Whether anything is kept that no hold covers any more, whoever was told of the release. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const hasFree = (shelf: Shelf): boolean => casesKept(shelf, false).length > 0;

/** Removes the versions kept for a case, or for a project, that no hold covers any more, answering whether any went.
 *  One of which that can't be told stays. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function freeKept(shelf: Shelf): boolean {
  const free = casesKept(shelf, false);
  if (free.length === 0) return false;
  shelf.write(null, (tx) => {
    for (const cases of free)
      for (const { version } of runIn(
        tx,
        sql`SELECT version FROM ${KEPT} WHERE project = ${shelf.project} AND of_cases = ${cases}`,
      ))
        dropKept(tx, shelf, String(version));
  });
  return true;
}

export const draftHoldReleased: typeof C.draftHoldReleased = (drafts, project) => {
  freeKept(DraftsState.of(drafts).shelf(project));
};

export const registerDraftHolds: typeof C.registerDraftHolds = (drafts, reader) => {
  const state = DraftsState.of(drafts);
  if (state.holds !== null) return refuse("draft_holds_registered");
  state.holds = reader;
  return accept(true);
};

/** One kept version as a call may see it, what it may not see said to be unseen in its place. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function shown(shelf: Shelf, eyes: Eyes, now: C.DraftParts, row: Row): C.KeptVersion {
  const part = String(row.part) as C.DraftPart;
  const text = getText(shelf, KEPT_WORDS, String(row.version));
  if (text === null) throw new TypeError("case-drafts: a kept version has no words");
  const empty = Object.fromEntries(PARTS.map((one) => [one, { ...now[one], words: null }]));
  const alone = { ...empty, [part]: { ...now[part], words: json(text) } } as unknown as C.DraftParts;
  return {
    version: String(row.version) as C.PartStamp,
    part,
    words: shownTo(eyes, alone)[part].words,
    by: textOrNull<Actor>(row.written_by),
    at: textOrNull<Instant>(row.written_at),
    began: row.began === null ? null : json(row.began),
    kept: { at: String(row.kept_at) as Instant, by: String(row.kept_by) as Actor },
  } as C.KeptVersion;
}

export const keptRun: RunOf<typeof C.keptVersions> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, []);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const list = ["kept", shelf.project, draft.id];
  const after = afterIn(list, args.after);
  if (!after.ok) return after;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  // One whose hold was released is not shown, though nothing has removed it yet.
  const covered = casesKept(shelf, true);
  const rows = shelf.rows(
    sql`SELECT * FROM ${KEPT} WHERE project = ${shelf.project} AND draft = ${draft.id} AND of_cases IN (SELECT value FROM json_each(${keyOf(covered)})) AND (${after.value} IS NULL OR n < ${after.value}) ORDER BY n DESC LIMIT ${most + 1}`,
  );
  const [eyes, now] = [new Eyes(shelf, ctx), partsOf(shelf, draft.id)];
  const page = rows.slice(0, most);
  const last = rows.length > most ? page.at(-1) : undefined;
  return accept({
    keeping: keepsVersions(shelf, draft.id),
    items: page.map((row) => shown(shelf, eyes, now, row)),
    next: last === undefined ? null : positionIn(list, Number(last.n)),
  });
};

// What members read of imported cases: the cases, their editions, what the check came to, the findings, what each
// lacks, the calculations, what the case rests on, and what was done.
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { FindingCheck } from "@civicsmith/tool-case-checker";
import type * as C from "../contract.ts";
import { acceptanceRead, lastAccepted, saysOf } from "./acceptances.ts";
import { citedAt, seenAs } from "./accepting.ts";
import {
  checkedOf,
  type Edition,
  editionAsked,
  editionRead,
  editionsOf,
  findingRef,
  type Imported,
  importAsked,
  importedOf,
  importsOf,
  isChecking,
  shownOf,
} from "./editions.ts";
import { FilesDown } from "./files.ts";
import { findingHeld, findingRead, markOf, marksOf } from "./findings.ts";
import { Eyes, flagsNow } from "./flags.ts";
import { gapRead, gapsShown } from "./gaps.ts";
import { isMarked } from "./gone.ts";
import { moveAt, publisherStanding } from "./moves.ts";
import { documentOf, manifestOf } from "./opening.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import { ImportState } from "./state.ts";
import {
  ACCEPTED,
  CALCULATION,
  CHECK_ITEM,
  DONE,
  EDITION,
  FILE,
  FILING,
  FINDING,
  FINDING_GAP,
  GAP,
  GONE_EDITION,
  HELD,
  IMPORTED,
  MATERIAL,
  WATCHER,
} from "./tables.ts";
import { goneAs, piecesOf, wordsOfAct } from "./texts.ts";
import { bit, json, jsonOrNull, limitOf, numberOrNull, textOrNull } from "./values.ts";

type Paged = { readonly after: string | null; readonly limit: number };
type OfEdition = Paged & { readonly at: C.ImportedAsked };

// ---- cases and editions ----

export function listed(state: ImportState, edition: Edition, flags: readonly C.Flag[]): C.EditionListed {
  return {
    imported: edition.imported,
    edition: edition.number,
    id: edition.id,
    shown: shownOf(state, edition.id),
    title: edition.title,
    document: edition.document,
    manifest: edition.manifest,
    broughtBy: edition.by,
    broughtAt: edition.at,
    from: edition.from,
    marks: marksOf(state, edition.id),
    accepted: state.has(
      sql`SELECT 1 AS accepted FROM ${ACCEPTED} WHERE edition = ${edition.id} AND withdrawn IS NULL AND suspended IS NULL LIMIT 1`,
    ),
    flagged: flags.some(({ cleared }) => cleared === null),
    publisher: publisherStanding(state, edition),
  };
}

// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
async function caseShown(eyes: Eyes, { id, team, case: ofCase }: Imported): Promise<C.ImportedCase> {
  const { state } = eyes;
  const editions = editionsOf(state, id);
  const [newest] = editions;
  const expunged = state
    .rows(sql`SELECT * FROM ${GONE_EDITION} WHERE imported = ${id} ORDER BY number DESC`)
    .map((row) => ({
      ...goneAs(row),
      id: String(row.edition) as C.ImportedEditionId,
      edition: Number(row.number),
    }));
  return {
    imported: id,
    team,
    displayName: newest?.displayName ?? null,
    case: ofCase,
    newest: newest === undefined ? null : listed(state, newest, await eyes.flags(newest.id)),
    editions: editions.length,
    expunged,
    watched: state.has(sql`SELECT 1 AS watched FROM ${WATCHER} WHERE imported = ${id} LIMIT 1`),
    disagreesWith: importsOf(state, team, ofCase)
      .map((one) => one.id)
      .filter((other) => other !== id),
  };
}

export async function casesRun(
  state: ImportState,
  ctx: CallContext,
  { after, limit }: Paged,
): Answer<C.ImportPage<C.ImportedCase>, C.PositionMalformed> {
  const from = orderAfter(state, "cases", after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT imported, latest AS n FROM ${IMPORTED} WHERE latest < ${before} ORDER BY latest DESC LIMIT 50`,
    ),
  );
  return accept(
    await pageOf(state, "cases", rows, limitOf(limit), (row) => {
      const held = importedOf(state, String(row.imported));
      return held === null ? null : caseShown(eyes, held);
    }),
  );
}
export async function caseRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly imported: string },
): Answer<C.ImportedCase, C.ImportUnknown> {
  const held = importAsked(state, args.imported);
  return held.ok ? accept(await caseShown(new Eyes(state, ctx), held.value)) : held;
}
export async function editionsRun(
  state: ImportState,
  ctx: CallContext,
  { imported, after, limit }: Paged & { readonly imported: string },
): Answer<C.ImportPage<C.EditionListed>, C.ImportUnknown | C.PositionMalformed> {
  const held = importAsked(state, imported);
  if (!held.ok) return held;
  const list = ["editions", imported];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT *, number AS n FROM ${EDITION} WHERE imported = ${imported} AND number < ${before} ORDER BY number DESC LIMIT 50`,
    ),
  );
  return accept(
    await pageOf(state, list, rows, limitOf(limit), async (row) => {
      const edition = editionRead(row);
      return listed(state, edition, await eyes.flags(edition.id));
    }),
  );
}

// canon:renb8p — Recreating is not endorsing
// canon:962bct — An imported finding is shown against the importing team's own bar
export async function editionRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly imported: string; readonly edition: number | null },
): Answer<C.EditionShown, C.EditionRefused> {
  const held = importAsked(state, args.imported);
  if (!held.ok) return held;
  const newest = editionsOf(state, args.imported)[0];
  if (args.edition === null && newest === undefined) return refuse("edition_expunged");
  const at = { imported: args.imported, edition: args.edition ?? newest?.number ?? 0 };
  const isCiting = await citedAt(state, ctx, at);
  const asked = editionAsked(state, at);
  if (!asked.ok) return asked;
  const edition = asked.value;
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  return accept({
    ...listed(state, edition, flags),
    says: saysOf(state, edition.imported),
    check: checkShown(state, edition),
    sourceBar: edition.bar,
    sourceLens: json(piecesOf(state, edition.id, "lens")),
    flags: flags.filter(({ finding }) => finding === null),
    checking: isChecking(state, edition.id),
    limit: "recreating_is_not_endorsing",
    seen: seenAs(state, ctx, edition, isCiting),
  });
}
function checkShown(state: ImportState, { id }: Edition): C.EditionShown["check"] {
  const checked = checkedOf(state, id);
  if (checked === null) return null;
  const { row, at } = checked;
  const counts = new Map(
    state
      .rows(sql`SELECT list, count(*) AS n FROM ${CHECK_ITEM} WHERE edition = ${id} GROUP BY list`)
      .map((one) => [String(one.list), Number(one.n)]),
  );
  const of = (list: C.CheckList): number => counts.get(list) ?? 0;
  return {
    checker: json(row.checker),
    notJudged: json(row.not_judged),
    lists: {
      signatures: of("signatures"),
      differs: of("differs"),
      missing: of("missing"),
      otherCopies: of("otherCopies"),
      restsOn: of("restsOn"),
    },
    at,
    keys: json(row.keys),
  };
}

export async function checkRun(
  state: ImportState,
  _ctx: CallContext,
  { at, list, after, limit }: OfEdition & { readonly list: C.CheckList },
): Answer<C.ImportPage<C.CheckItem>, C.EditionRefused | C.NotYetChecked | C.PositionMalformed> {
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  const { id } = edition.value;
  if (checkedOf(state, id) === null) return refuse("not_yet_checked");
  const named = ["check", id, list];
  const from = orderAfter(state, named, after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (last) =>
    state.rows(
      sql`SELECT n, item FROM ${CHECK_ITEM} WHERE edition = ${id} AND list = ${list} AND n > ${last} ORDER BY n LIMIT 200`,
    ),
  );
  return accept(await pageOf(state, named, rows, limitOf(limit), (row) => json<C.CheckItem>(row.item)));
}

// ---- findings ----

export async function findingsRun(
  state: ImportState,
  ctx: CallContext,
  { at, after, limit }: OfEdition,
): Answer<C.ImportPage<C.ImportedFinding>, C.EditionRefused | C.PositionMalformed> {
  const isCiting = await citedAt(state, ctx, at);
  const asked = editionAsked(state, at);
  if (!asked.ok) return asked;
  const edition = asked.value;
  const list = ["findings", edition.id];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  const shown = shownOf(state, edition.id);
  const rows = batches(from.value, (last) =>
    state.rows(sql`SELECT * FROM ${FINDING} WHERE edition = ${edition.id} AND n > ${last} ORDER BY n LIMIT 50`),
  );
  return accept(
    await pageOf(state, list, rows, limitOf(limit), (row): C.ImportedFinding => {
      const { finding, key, role, claim, published } = findingRead(row);
      const accepted = lastAccepted(state, edition.id, finding);
      return {
        ref: findingRef(edition, finding),
        key,
        role,
        claim,
        published,
        mark: markOf(state, edition.id, finding),
        shown,
        check: jsonOrNull<FindingCheck>(piecesOf(state, edition.id, `finding:${finding}`)),
        gaps: gapsShown(state, edition.id, finding),
        acceptance: accepted === null ? null : acceptanceRead(state, edition, accepted),
        flags: flags.filter((flag) => flag.finding === finding),
      };
    }),
  );
}

export async function gapsRun(
  state: ImportState,
  _ctx: CallContext,
  { at, finding, after, limit }: OfEdition & { readonly finding: string | null },
): Answer<C.ImportPage<C.Gap>, C.EditionRefused | C.NotYetChecked | C.ImportedFindingUnknown | C.PositionMalformed> {
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  const { id } = edition.value;
  if (checkedOf(state, id) === null) return refuse("not_yet_checked");
  if (finding !== null && findingHeld(state, id, finding) === null)
    return refuseOf("imported_finding_unknown", [finding]);
  const list = ["gaps", id, finding];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (last) =>
    state.rows(
      sql`SELECT * FROM ${GAP} g WHERE edition = ${id} AND n > ${last} AND n IN (SELECT n FROM ${FINDING_GAP} WHERE edition = ${id} AND (${finding} IS NULL OR finding = ${finding})) ORDER BY n LIMIT 200`,
    ),
  );
  return accept(await pageOf(state, list, rows, limitOf(limit), gapRead));
}

// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
export async function calculationsRun(
  state: ImportState,
  _ctx: CallContext,
  { at, after, limit }: OfEdition,
): Answer<C.ImportPage<C.ImportedCalculation>, C.EditionRefused | C.PositionMalformed> {
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  const { id } = edition.value;
  const list = ["calculations", id];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (last) =>
    state.rows(sql`SELECT n FROM ${CALCULATION} WHERE edition = ${id} AND n > ${last} ORDER BY n LIMIT 50`),
  );
  return accept(
    await pageOf(
      state,
      list,
      rows,
      limitOf(limit),
      ({ n }): C.ImportedCalculation => ({
        states: json(piecesOf(state, id, `states:${n}`)),
        check: jsonOrNull(piecesOf(state, id, `check:${n}`)),
      }),
    ),
  );
}

// ---- what the case rests on ----

/** Where a document or observation of a case stands here. One that was expunged where it is filed is gone from here
 *  from then on, though its file is removed a moment after. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
function heldAs(state: ImportState, edition: Edition, row: Row): C.ImportedMaterial["held"] {
  const document = textOrNull<Id<string>>(row.document);
  if (document !== null) {
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    return facts === null ? { state: "removed" } : { state: "filed", document: facts.document };
  }
  const path = textOrNull(row.path);
  const sha = String(row.sha);
  if (path === null) {
    const isHeld = state.has(
      sql`SELECT 1 AS held FROM ${HELD} WHERE edition = ${edition.id} AND listed = 0 AND sha = ${sha}`,
    );
    if (bit(row.removed) || (isHeld && isMarked(state, sha, sha))) return { state: "removed" };
    return { state: isHeld ? waitingAs(edition) : "not_carried" };
  }
  const file = state.row(
    sql`SELECT f.sha AS wanted, f.cause, h.sha AS held FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition.id} AND f.path = ${path}`,
  );
  const cause = jsonOrNull<C.NotCome>(file?.cause);
  if (file?.held == null)
    return cause?.why === "removed_here"
      ? { state: "removed" }
      : { state: "not_come", cause: cause ?? { why: "not_sent" } };
  if (file.held !== file.wanted) return { state: "differs" };
  if (isMarked(state, path, String(file.held))) return { state: "removed" };
  const refused = jsonOrNull<C.NotCome>(
    state.row(sql`SELECT cause FROM ${FILING} WHERE edition = ${edition.id} AND n = ${row.n ?? null}`)?.cause,
  );
  return refused === null ? { state: waitingAs(edition) } : { state: "not_come", cause: refused };
}
const waitingAs = ({ filing }: Edition): "waits" | "held_back" => (filing === "held_back" ? "held_back" : "waits");

export async function materialsRun(
  state: ImportState,
  _ctx: CallContext,
  { at, after, limit }: OfEdition,
): Answer<C.ImportPage<C.ImportedMaterial>, C.EditionRefused | C.PositionMalformed> {
  const asked = editionAsked(state, at);
  if (!asked.ok) return asked;
  const edition = asked.value;
  const list = ["materials", edition.id];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (last) =>
    state.rows(sql`SELECT * FROM ${MATERIAL} WHERE edition = ${edition.id} AND n > ${last} ORDER BY n LIMIT 200`),
  );
  return accept(
    await pageOf(
      state,
      list,
      rows,
      limitOf(limit),
      (row): C.ImportedMaterial => ({
        sha256: String(row.sha) as Sha256Hex,
        title: textOrNull(row.title),
        held: heldAs(state, edition, row),
      }),
    ),
  );
}

// ---- for the edge ----

// canon:hps4gm — No case file is "import-only": it always carries the complete edition
export const importedDocument: typeof C.importedDocument = async (importing, _ctx, at) => {
  const state = ImportState.of(importing);
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  const read = await reading(async () => ({
    document: await documentOf(state, edition.value),
    manifest: await manifestOf(state, edition.value.manifest),
  }));
  if (!read.ok) return read;
  const { document, manifest } = read.value;
  return document === null || manifest === null ? refuse("text_lost") : accept({ document, manifest });
};
/** Reads from the file store, a failure of which is told and is no defect here. */
export async function reading<T>(work: () => Promise<T>): Promise<Judged<T, "files_unavailable">> {
  try {
    return accept(await work());
  } catch (error) {
    if (error instanceof FilesDown) return refuse("files_unavailable");
    throw error;
  }
}

// ---- what was done ----

/** An act of a case's history as it is told, `null` for one on a flag the call may not see. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
async function actRead(eyes: Eyes, row: Row): Promise<C.ImportAct | null> {
  const { state, ctx } = eyes;
  const { edition, flag, act } = {
    edition: textOrNull(row.edition),
    flag: textOrNull(row.flag),
    act: textOrNull(row.act),
  };
  const did = String(row.did) as C.ImportAct["did"];
  const base = {
    at: String(row.at) as Instant,
    by: textOrNull<Actor>(row.by_actor),
    edition: numberOrNull(row.number),
  };
  if (flag !== null) {
    const raiser = state.row(
      sql`SELECT by_actor FROM ${DONE} WHERE imported = ${row.imported ?? null} AND flag = ${flag} AND did = 'flagged' LIMIT 1`,
    )?.by_actor;
    if (edition === null || (raiser !== ctx.caller && !(await eyes.citing(edition)))) return null;
  }
  const words = (kind: string): C.Words => wordsOfAct(state, edition ?? "", act ?? flag ?? "", kind);
  switch (did) {
    case "checked":
      return { ...base, did, marks: json(row.said) };
    case "accepted":
    case "acceptance_withdrawn":
      return { ...base, did, findings: json(row.said), reason: words("reason") };
    case "acceptance_kept":
    case "documents_filed":
      return { ...base, did, reason: words("reason") };
    case "flagged":
      return { ...base, did, flag: flag as C.FlagId, words: words("issue") };
    case "flag_cleared":
      return { ...base, did, flag: flag as C.FlagId, words: words("cleared") };
    case "publisher_moved":
      return { ...base, did, move: moveAt(state, Number(row.move)) };
    case "expunged":
      return { ...base, did, ...json<{ what: never; ground: never }>(row.said) };
    default:
      return { ...base, did };
  }
}
export async function historyRun(
  state: ImportState,
  ctx: CallContext,
  { imported, after, limit }: Paged & { readonly imported: string },
): Answer<C.ImportPage<C.ImportAct>, C.ImportUnknown | C.PositionMalformed> {
  const held = importAsked(state, imported);
  if (!held.ok) return held;
  const list = ["history", imported, ctx.caller];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = batches(from.value, (before) =>
    state.rows(sql`SELECT * FROM ${DONE} WHERE imported = ${imported} AND n < ${before} ORDER BY n DESC LIMIT 100`),
  );
  return accept(await pageOf(state, list, rows, limitOf(limit), (row) => actRead(eyes, row)));
}

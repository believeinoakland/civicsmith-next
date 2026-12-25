import type { Instant } from "@civicsmith/kernel-grammar";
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
import { findingRead, markOf, marksOf } from "./findings.ts";
import { Eyes, flagsNow } from "./flags.ts";
import { gapsShown } from "./gaps.ts";
import { moveAt, publisherStanding } from "./moves.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import { ImportState } from "./state.ts";
import { ACCEPTED, CHECK_ITEM, DONE, EDITION, FINDING, GONE_EDITION, IMPORTED, WATCHER } from "./tables.ts";
import { goneAs, piecesOf, wordsOfAct } from "./texts.ts";
import { json, jsonOrNull, limitOf, numberOrNull, textOrNull } from "./values.ts";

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

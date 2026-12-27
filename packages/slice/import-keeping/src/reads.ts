// What members read of an edition here beside what the packages above show: the lists of its check, what its findings
// lack, its calculations, and what it rests on with where this team holds that; and its case document as it is read
// again.
import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { checkedOf, type Edition, editionAsked, editionRead } from "./editions.ts";
import { FilesDown } from "./files.ts";
import { findingHeld } from "./findings.ts";
import { gapRead } from "./gaps.ts";
import { REMOVED, type Removed, removedAt } from "./gone.ts";
import { documentOf, manifestOf } from "./opening.ts";
import { accept, type Items, refuse } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import type { HeldState } from "./state.ts";
import { CALCULATION, CHECK_ITEM, EDITION, FILE, FILED, FILING, FINDING_GAP, GAP, HELD, MATERIAL } from "./tables.ts";
import { piecesOf } from "./texts.ts";
import { idOf, json, jsonOrNull, limitOf, textOrNull } from "./values.ts";

type OfEdition = { readonly at: C.ImportedAsked; readonly after: string | null; readonly limit: number };
type Answer<T, K extends string> = Promise<Outcome<T, K, Items>>;

export async function checkRun(
  state: HeldState,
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

export async function gapsRun(
  state: HeldState,
  { at, finding, after, limit }: OfEdition & { readonly finding: string | null },
): Answer<C.ImportPage<C.Gap>, C.EditionRefused | C.NotYetChecked | C.ImportedFindingUnknown | C.PositionMalformed> {
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  const { id } = edition.value;
  if (checkedOf(state, id) === null) return refuse("not_yet_checked");
  if (finding !== null && findingHeld(state, id, finding) === null)
    return refuse("imported_finding_unknown", { items: [idOf(finding)] });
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
  state: HeldState,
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
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function heldAs(state: HeldState, edition: Edition, row: Row): C.ImportedMaterial["held"] {
  const document = textOrNull<InformationId>(row.document);
  const [facts = null] = document === null ? [] : documentFacts(state.given.capturing, [document]);
  const removed = (expunged: Removed | null): C.ImportedMaterial["held"] => ({
    state: "removed",
    expunged,
    stillFiled: facts?.document ?? null,
  });
  const said = jsonOrNull<Removed>(row.removed);
  if (said !== null) return removed(said);
  const sha = String(row.sha);
  const path = textOrNull(row.path);
  const file = fileOf(state, edition.id, path, sha);
  const held = textOrNull(file.held);
  const goneSince = held === null ? null : removedAt(state, path ?? sha, held);
  if (goneSince !== null) return removed(goneSince);
  if (document !== null) return facts === null ? removed(null) : { state: "filed", document: facts.document };
  if (held === null) {
    if (path === null) return { state: "not_carried" };
    if (file.cause === REMOVED) return removed(removedAt(state, path, sha));
    return { state: "not_come", cause: jsonOrNull<C.NotCome>(file.cause) ?? { why: "not_sent" } };
  }
  if (held !== file.wanted) return { state: "differs" };
  const refused = jsonOrNull<C.NotCome>(
    state.row(sql`SELECT cause FROM ${FILING} WHERE edition = ${edition.id} AND n = ${row.n ?? null}`)?.cause,
  );
  return refused === null ? { state: waitingAs(edition) } : { state: "not_come", cause: refused };
}
/** The file by which an edition carries a document or observation, or the original a member gave of one it only names:
 *  the digest it is listed by, and that of what is held. */
const fileOf = (state: HeldState, edition: string, path: string | null, sha: string): Row =>
  (path === null
    ? state.row(sql`SELECT ${sha} AS wanted, sha AS held FROM ${HELD} WHERE edition = ${edition} AND path = ${sha}`)
    : state.row(
        sql`SELECT f.sha AS wanted, f.cause, h.sha AS held FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition} AND f.path = ${path}`,
      )) ?? {};
const waitingAs = ({ filing }: Edition): "waits" | "held_back" => (filing === "held_back" ? "held_back" : "waits");

const materialRead = (state: HeldState, edition: Edition, row: Row): C.ImportedMaterial => ({
  sha256: String(row.sha) as Sha256Hex,
  title: textOrNull(row.title),
  held: heldAs(state, edition, row),
});

export async function materialsRun(
  state: HeldState,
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
  return accept(await pageOf(state, list, rows, limitOf(limit), (row) => materialRead(state, edition, row)));
}

// ---- what the packages above ask ----

/** Those of what an edition's case rests on that are named, in the case's order. The plus has them looked up by their
 *  fingerprints: SQLite would read every row of the edition instead, for each reason asked of. */
export const materialsNamed = (
  state: HeldState,
  edition: Edition,
  of: readonly string[],
): readonly C.ImportedMaterial[] =>
  state
    .rows(
      sql`SELECT * FROM ${MATERIAL} WHERE +edition = ${edition.id} AND sha IN (SELECT value FROM json_each(${JSON.stringify(of)})) ORDER BY n`,
    )
    .map((row) => materialRead(state, edition, row));
/** The documents that capture filed from an edition, or those filed of one that it states, from whichever edition. */
export const documentsFiled = (state: HeldState, edition: string, material: string | null): readonly InformationId[] =>
  state
    .rows(
      material === null
        ? sql`SELECT DISTINCT document FROM ${MATERIAL} WHERE edition = ${edition} AND document IS NOT NULL ORDER BY n`
        : sql`SELECT document FROM ${MATERIAL} WHERE sha = ${material} AND document IS NOT NULL UNION SELECT document FROM ${FILED} WHERE sha = ${material} AND own = 1`,
    )
    .map((row) => String(row.document) as InformationId);
/** The editions a document is filed of, or that a member completed with it, the latest brought in first. */
export const editionsFiled = (state: HeldState, document: string): readonly Edition[] =>
  state
    .rows(
      sql`SELECT * FROM ${EDITION} WHERE edition IN (SELECT edition FROM ${MATERIAL} WHERE document = ${document} UNION SELECT edition FROM ${HELD} WHERE document = ${document}) ORDER BY n DESC`,
    )
    .map(editionRead);

// canon:hps4gm — No case file is "import-only": it always carries the complete edition
export async function documentRead(
  state: HeldState,
  at: C.ImportedAsked,
): Promise<Awaited<ReturnType<typeof C.documentInHand>>> {
  const edition = editionAsked(state, at);
  if (!edition.ok) return edition;
  try {
    const document = await documentOf(state, edition.value);
    const manifest = await manifestOf(state, edition.value.manifest);
    return document === null || manifest === null ? refuse("text_lost") : accept({ document, manifest });
  } catch (error) {
    if (error instanceof FilesDown) return refuse("files_unavailable");
    throw error;
  }
}

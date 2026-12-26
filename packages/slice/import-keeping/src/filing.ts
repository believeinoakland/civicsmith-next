// Filing a case's documents with capture, one after another, as they came in that case.
import { admitImported } from "@civicsmith/intake-gathering";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ImportedEdition } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { NotCome } from "../contract.ts";
import { type Edition, editionOf, editionRead, shownOf } from "./editions.ts";
import { FilesDown, storedFile, streamed } from "./files.ts";
import { keepFiled } from "./gone.ts";
import { teamOf } from "./keys.ts";
import { DAY_MS, RETRY_MS } from "./limits.ts";
import { type HeldState, runIn } from "./state.ts";
import { EDITION, FILE, FILING, GONE_FILE, HELD, MATERIAL } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

/** A document of an edition that is to be filed: its file came whole, and none was filed of it. */
type ToFile = { readonly edition: Edition; readonly row: Row; readonly due: number };
/** The document of an edition to file next, `null` where none is left. One that was expunged is not filed again. */
const toFile = (state: HeldState, edition: string): Row | null =>
  state.row(
    sql`SELECT m.*, h.sha AS held, h.bytes, h.got, h.act, h.by_actor, coalesce(t.due, 0) AS due, coalesce(t.tries, 0) AS tries
      FROM ${MATERIAL} m
      JOIN ${HELD} h ON h.edition = m.edition AND (h.path = m.path OR (m.path IS NULL AND h.listed = 0 AND h.sha = m.sha))
      LEFT JOIN ${FILE} f ON f.edition = m.edition AND f.path = m.path
      LEFT JOIN ${FILING} t ON t.edition = m.edition AND t.n = m.n
      WHERE m.edition = ${edition} AND m.document IS NULL AND (f.sha IS NULL OR f.sha = h.sha) AND t.cause IS NULL
        AND NOT EXISTS (SELECT 1 FROM ${GONE_FILE} g WHERE g.sha IN (m.sha, h.sha))
      ORDER BY due, m.n LIMIT 1`,
  );
/** The next document to file, of the editions whose filing is under way and whose member is still here. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
function nextToFile(state: HeldState): ToFile | null {
  const editions = state.rows(sql`SELECT * FROM ${EDITION} WHERE filing = 'waits' ORDER BY n`).map(editionRead);
  let first: ToFile | null = null;
  for (const edition of editions) {
    if (!state.given.activeMember(edition.filedBy)) continue;
    const row = toFile(state, edition.id);
    if (row === null) return { edition, row: {}, due: 0 };
    const due = Number(row.due);
    if (first === null || due < first.due) first = { edition, row, due };
    if (due <= state.now()) break;
  }
  return first;
}
/** Says, once an edition is checked, whether what is left of its documents is filed by itself: only while it is shown
 *  to be its team's, or where a member's own act has them filed. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export function settleFiling(state: HeldState, tx: Transaction, id: string, isShown: boolean): void {
  const edition = editionOf(state, id);
  if (edition === null) return;
  const isFiled = isShown || edition.isFiledByAct;
  if (!isFiled && toFile(state, id) === null) return;
  const filing = isFiled ? "waits" : "held_back";
  runIn(tx, sql`UPDATE ${EDITION} SET filing = ${filing} WHERE edition = ${id}`);
}

/** Files one document, or marks the edition as filed where none is left. */
export async function fileNext(state: HeldState, ctx: CallContext): Promise<boolean> {
  const next = nextToFile(state);
  if (next === null || next.due > state.now()) return false;
  const { edition, row } = next;
  if (row.n === undefined) {
    state.write(ctx, (tx) =>
      runIn(tx, sql`UPDATE ${EDITION} SET filing = 'done' WHERE edition = ${edition.id} AND filing = 'waits'`),
    );
    return true;
  }
  const taken = await state.claimed(`file:${edition.id}:${row.n}`, () => fileOne(state, ctx, edition, row));
  if (taken !== null)
    state.write(ctx, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${FILING} (edition, n, tries, due) VALUES (${edition.id}, ${row.n ?? null}, 0, ${taken.heldUntil}) ON CONFLICT (edition, n) DO UPDATE SET due = excluded.due`,
      ),
    );
  return true;
}
/** A file's bytes, or that it can't be had: one that goes while it is read is never filed as what was read of it, and one
 *  whose document is expunged meanwhile (`isStill` no longer) is not filed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
async function* wholeOnly(
  state: HeldState,
  sha: Sha256Hex,
  bytes: number,
  isStill: () => boolean,
): AsyncGenerator<Uint8Array> {
  let came = 0;
  for await (const part of streamed(storedFile(state, sha), bytes)) {
    if (!isStill()) throw new FilesDown();
    came += part.length;
    yield part;
  }
  if (came !== bytes || !isStill()) throw new FilesDown();
}
/** Whether an edition still holds the file of a document that is to be filed, and nothing of it was expunged. */
const isStillToFile = (state: HeldState, edition: string, { sha, held }: Row): boolean =>
  state.has(
    sql`SELECT 1 AS held FROM ${HELD} WHERE edition = ${edition} AND sha = ${held ?? null} AND NOT EXISTS (SELECT 1 FROM ${GONE_FILE} g WHERE g.sha IN (${sha ?? null}, ${held ?? null}))`,
  );
async function fileOne(state: HeldState, ctx: CallContext, edition: Edition, row: Row): Promise<void> {
  const [n, bytes] = [Number(row.n), Number(row.bytes)];
  const again = (cause: NotCome | null, wait: number): void =>
    state.write(ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${FILING} (edition, n, tries, due, cause) SELECT edition, n, 1, ${state.now() + wait}, ${cause === null ? null : written(cause)} FROM ${MATERIAL} WHERE edition = ${edition.id} AND n = ${n} ON CONFLICT (edition, n) DO UPDATE SET tries = tries + 1, due = excluded.due, cause = excluded.cause`,
      );
    });
  const got = textOrNull(row.got);
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  const observed: ImportedEdition = {
    route: "imported",
    locator: { locator: "address", address: got ?? edition.address },
    fetch:
      got === null
        ? null
        : {
            retrievedFrom: got,
            onBehalfOf: String(row.by_actor) as Actor,
            directedBy: { directed: "act", kind: "import", act: String(row.act) as Id<string> },
            signedInAs: null,
          },
    publisher: teamOf(state, edition.imported),
    publisherShown: shownOf(state, edition.id) === "shown",
    edition: edition.document,
  };
  const file = wholeOnly(state, String(row.held) as Sha256Hex, bytes, () => isStillToFile(state, edition.id, row));
  let filed: Awaited<ReturnType<typeof admitImported>>;
  try {
    const letter = textOrNull<"A" | "B" | "C">(row.letter);
    filed = await admitImported(
      state.given.gathering,
      ctx,
      observed,
      file,
      textOrNull(row.title),
      null,
      letter,
      edition.filedBy,
    );
  } catch (error) {
    if (!(error instanceof FilesDown)) throw error;
    return again(null, RETRY_MS);
  }
  if (filed.ok) {
    const { document } = filed.value;
    state.write(ctx, (tx) => {
      // Gone from here as capture was filing it, the document stays capture's own, and what the case rests on says so.
      runIn(tx, sql`UPDATE ${MATERIAL} SET document = ${document} WHERE edition = ${edition.id} AND n = ${n}`);
      keepFiled(state, tx, document, String(row.sha));
      runIn(tx, sql`DELETE FROM ${FILING} WHERE edition = ${edition.id} AND n = ${n}`);
    });
    return;
  }
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  if (filed.code.startsWith("over_limit_")) again({ why: "file_over_limit" }, DAY_MS);
  else again(null, filed.code === "files_unavailable" ? RETRY_MS : DAY_MS);
}

/** Has the documents of an edition filed in a member's name, whether or not it is shown to be its team's, answering
 *  whether that was still to be asked: they waited for a member's word, or for one still here to be filed for. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export function fileFor(state: HeldState, tx: Transaction, edition: Edition, by: Actor): boolean {
  const hasStopped = edition.filing === "waits" && !state.given.activeMember(edition.filedBy);
  if (edition.filing !== "held_back" && !hasStopped) return false;
  runIn(tx, sql`UPDATE ${EDITION} SET filing = 'waits', filed_by = ${by}, filed_act = 1 WHERE edition = ${edition.id}`);
  return true;
}

/** When the next document is filed, in milliseconds since the epoch. */
export const filingDue = (state: HeldState): number | null => nextToFile(state)?.due ?? null;

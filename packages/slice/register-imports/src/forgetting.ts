// What becomes of readings, counts and plans as a document goes or a kept file of a part is removed, in that commit.

import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type FileDate,
  type FileOnceGone,
  type FileReadFrom,
  type FileSaid,
  type FileStanding,
  keptFileOf,
  type RegisterId,
  sourceFileIdOf,
} from "@civicsmith/slice-registers";
import type { PlanHeld } from "./plans.ts";
import { lookAtLeaving } from "./reading.ts";
import {
  begunAnewIn,
  type EndedWhy,
  endedIn,
  fileInHand,
  hasCome,
  KINDS,
  type RunKind,
  underWay,
  workOf,
} from "./runs.ts";
import type { Stated } from "./settled.ts";
import { runIn, type State } from "./state.ts";
import { ASKED, COUNT, COUNT_FILE, PLAN, READING, READING_FILE } from "./tables.ts";
import { orNothing, parsed, written } from "./values.ts";

const EXPUNGED = "document_unknown" as unknown as ForeignCode;
/** A file says nothing any more once its document is gone: its words were that document's. */
const wordless = (said: FileSaid): FileSaid => ({
  covers: null,
  dated: { dated: "undetermined" },
  standing: { ...said.standing, words: null, passage: null },
});
/** Of a standing whose words a member found in the document, the words and the place in it go. */
const isOf = (passage: FileStanding["passage"], document: string): boolean =>
  passage !== null && passage.in === "document" && passage.document === document;
function statedWithout<S extends Pick<Stated, "date" | "standing">>(stated: S | null, document: string): S | null {
  const standing = stated?.standing ?? null;
  if (stated === null || standing === null || standing === "withdrawn" || standing.standing === "undetermined") {
    return stated;
  }
  // Left with no words, it would be a standing that no source said.
  return isOf(standing.passage as FileStanding["passage"], document) ? { ...stated, standing: null } : stated;
}
/** From where a file came that was a document, without the digest it is known by, and with its id instead. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function withoutDigest(
  state: State,
  register: string,
  part: string,
  got: FileReadFrom | FileOnceGone["from"] | null,
): FileOnceGone["from"] | null {
  if (got === null || got.sha256 === null) return got;
  const file = sourceFileIdOf(state.given.registers, register as RegisterId, part, got);
  return { ...got, sha256: null, file };
}
/** Takes the words of a document out of every reading or count that took rows from it, or whose file's standing rests on
 *  it, and the digests of what came from it; what each came to stays. */
function wordsGone(state: State, tx: Transaction, kind: RunKind, document: string): void {
  const [RUN, FILE] = kind === "reading" ? [READING, READING_FILE] : [COUNT, COUNT_FILE];
  const like = `%${document}%`;
  const rows = state.rows(
    sql`SELECT f.*, r.document AS taken_from, r.register, r.cut FROM ${FILE} f JOIN ${RUN} r ON r.run = f.run WHERE r.document = ${document} OR f.stated LIKE ${like} OR f.standing LIKE ${like}`,
  );
  for (const row of rows) {
    const isFrom = row.taken_from === document;
    const said = orNothing<FileSaid>(row.said);
    const dated = orNothing<FileDate>(row.dated);
    const standing = orNothing<FileStanding>(row.standing);
    const stated = statedWithout(orNothing<Stated>(row.stated), document);
    const isWordless = isOf(standing?.passage ?? null, document) || (isFrom && standing?.by === null);
    const left = {
      said: isFrom && said !== null ? wordless(said) : said,
      dated: isFrom && dated?.dated === "stated" ? { ...dated, words: null } : dated,
      standing: standing !== null && isWordless ? { ...standing, words: null, passage: null } : standing,
    };
    runIn(
      tx,
      sql`UPDATE ${FILE} SET said = ${written(left.said)}, dated = ${written(left.dated)}, standing = ${written(left.standing)}, stated = ${written(stated)} WHERE run = ${String(row.run)} AND n = ${Number(row.n)}`,
    );
    if (isFrom) {
      const got = withoutDigest(state, String(row.register), String(row.part), orNothing(row.got));
      runIn(tx, sql`UPDATE ${FILE} SET got = ${written(got)} WHERE run = ${String(row.run)} AND n = ${Number(row.n)}`);
      runIn(tx, sql`DELETE FROM ${ASKED} WHERE reading = ${String(row.run)}`);
    }
    const cut = orNothing<EndedWhy>(row.cut);
    if (isFrom && cut?.why === "period_unconfirmed") {
      const told = { ...cut, said: wordless(cut.said) };
      runIn(tx, sql`UPDATE ${RUN} SET cut = ${JSON.stringify(told)} WHERE run = ${String(row.run)}`);
    }
  }
}
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetter =
  (state: State): DocumentForgetter =>
  (open, document) => {
    const tx = state.joined(open);
    for (const run of underWay(state, (row) => row.document === document)) {
      endedIn(state, tx, run, { why: "source", code: EXPUNGED });
    }
    for (const row of state.rows(sql`SELECT plan, files, document FROM ${PLAN}`)) {
      if (row.document !== document && !String(row.files).includes(document)) continue;
      const files = parsed<readonly PlanHeld["files"][number][]>(row.files).map((file) => ({
        ...file,
        said: row.document === document ? wordless(file.said) : file.said,
        stated: statedWithout(file.stated, document),
      }));
      runIn(tx, sql`UPDATE ${PLAN} SET files = ${JSON.stringify(files)} WHERE plan = ${String(row.plan)}`);
    }
    for (const kind of KINDS) wordsGone(state, tx, kind, document);
    const kept = keptFileOf(state.given.registers, document)?.kept ?? null;
    if (kept !== null) partBegunAnew(state, tx, kept.register, kept.part);
  };
/** Has every run that reads a part begin its file anew, since what it set aside may hold what was removed. */
export function partBegunAnew(state: State, tx: Transaction, register: string, part: string): void {
  for (const run of underWay(state, (row) => row.register === register)) {
    if (fileInHand(run).part !== part) continue;
    const came = hasCome(run, workOf(state, run.run));
    begunAnewIn(state, tx, run, (joined) => lookAtLeaving(state, joined, null, run, came));
  }
}

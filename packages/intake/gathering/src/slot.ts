// What follows a filing: the slot of `intake/capture` that this package fills. A page's plan, or an archive's row, is
// written in the transaction that files the file, whichever route brought it.
import type { FiledFile, FollowsFiling } from "@civicsmith/intake-capture";
import type { FileKept } from "@civicsmith/intake-captured-files";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type ArchiveFormat, archiveFormat, writeArchive } from "./archives.ts";
import { type PageRead, type RenderKept, readPage, wholeness, writeRead } from "./pages.ts";
import { rowsIn, runIn, type State } from "./state.ts";
import { PAGE } from "./tables.ts";

/** What whoever files a file tells of it: the address a page's parts are relative to, and the charset its source
 *  declared, each `null` for none; the request that brings in what is to come of the page, `null` for none; and how it
 *  was rendered. `null` in its whole is nothing told, as `intake/withholding` tells nothing of a redacted copy. */
export type Told = {
  readonly base: string | null;
  readonly charset: string | null;
  readonly request: string | null;
  readonly rendered: RenderKept | null;
} | null;
/** What is told of a file that is read for nothing, as a part of a register's. */
export const NOT_READ = "not_read";

type Ready = {
  readonly told: Told;
  readonly page: PageRead | null;
  readonly archive: ArchiveFormat | null;
};

export const follows = (state: State): FollowsFiling => ({
  async ready(file: FileKept, given: JsonValue) {
    const isRead = given !== NOT_READ;
    const told = isRead ? (given as unknown as Told) : null;
    const none: Ready = { told, page: null, archive: null };
    const answer = (ready: Ready) => ({ ready: ready as unknown as JsonValue });
    if (!isRead) return answer(none);
    if (file.format === "html") {
      const page = await readPage(state, file, told?.base ?? null, told?.charset ?? null);
      return page === null ? null : answer({ ...none, page });
    }
    const archive = await archiveFormat(state, file);
    if (archive === null) return null;
    return answer(archive === "no" ? none : { ...none, archive });
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  follow(open, _ctx, filed: FiledFile, given) {
    const tx = state.join(open);
    const rows = rowsIn(tx);
    const { document, file } = filed;
    const { told, page, archive } = (given ?? { told: null, page: null, archive: null }) as unknown as Ready;
    if (filed.came === "waited") {
      // Its bytes say what it is and nothing more is known: it is read when its turn comes.
      if (file.format === "html") awaitReading(state, open, filed, null);
      else if (file.kind === "archive") writeArchive(state, tx, document, file, null);
    } else if (page !== null) {
      awaitReading(state, open, filed, told);
      const [held] = rows(sql`SELECT state FROM ${PAGE} WHERE document = ${document}`);
      // A page read before has its parts, each settled once for whoever meets it.
      if (held?.state !== "read") {
        const by = told?.rendered ?? null;
        writeRead(state, tx, document, page, by === null ? null : { by, arrival: filed.arrival });
      }
    } else if (archive !== null) writeArchive(state, tx, document, file, archive);
    return wholeness(rows, document, told?.request != null);
  },
});

/** Writes a page as one not read yet, where it isn't held as a page already. */
function awaitReading(
  state: State,
  open: Parameters<FollowsFiling["follow"]>[0],
  { document, file }: FiledFile,
  told: Told,
): void {
  runIn(
    state.join(open),
    sql`INSERT INTO ${PAGE} (document, capture, state, base, charset) VALUES (${document}, ${file.capture}, 'unread', ${told?.base ?? null}, ${told?.charset ?? null}) ON CONFLICT (document) DO NOTHING`,
  );
}

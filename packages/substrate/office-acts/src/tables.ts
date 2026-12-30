// This package's tables, in the meaning scope under no project: what offices' documents state of their acts, with
// members' words that one states none, a withdrawal being told in the row; proposals, held apart; and how the documents
// they were read in are followed once they are expunged. What was read of a document that is gone, or in a file of it that
// gave way, is taken out of its row, which stays with the document's id and is answered to nobody (`src/expunged.ts`).
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, key: readonly string[], statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** What was said of a part of an act: of a use, by its event and the office; of an occurrence, by the obligation, the key
 *  and the event that set it running, where one did. `says` is `stated`, with the words, their passage and what its part
 *  has beside them, or `none`; and `NULL` once what was read is taken out. */
export const SAID = table("said", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, event TEXT, office TEXT, obligation TEXT, occurrence TEXT, part TEXT NOT NULL, says TEXT, document TEXT NOT NULL, words TEXT, cites TEXT, unchecked TEXT, in_text INTEGER, said_by TEXT, decided TEXT, until_day TEXT, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
  sql`CREATE INDEX ${t}_by_event ON ${t} (event)`,
  sql`CREATE INDEX ${t}_by_occurrence ON ${t} (occurrence)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** Proposals, each held apart under its own id: the request it answers (`NULL` for none), what is proposed, the project
 *  its run was over, by whom, whether machine work, and, once decided, as what it was taken up and how, or who set it
 *  aside, when and why; or both, of one taken up after it was set aside. What is proposed is the JSON `null` once the
 *  document that a decided one cites is gone; and its `why` is a text of nothing where an AI gave none, and once that went:
 *  with something that the AI's run had read, or with the document of an edit that had left it as it was. An uptake says
 *  "edited" too of one taken as proposed by a member who wasn't told why it was made (`uptakeKept` of `kernel/work`).
 *  Its key is what an expunging of an AI's words names. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table("proposal", ["id"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, project TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, taken_as TEXT, uptake TEXT, taken_by TEXT, taken_at TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
]);

/** How this package follows the documents that are expunged, and the files that gave way. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SAID,
  PROPOSAL,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);

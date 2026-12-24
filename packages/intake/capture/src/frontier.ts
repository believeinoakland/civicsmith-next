// What the log of looks is told is known to exist: where pages link, and what an archive lists beside a document.
import { archiveFolder, type Order, type OrderCode, readPublicAddress } from "@civicsmith/intake-fetch";
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FrontierSource, KnownHow, KnownSubject } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { markDue } from "./derive.ts";
import { documentsAt } from "./held.ts";
import { RUN_CLAIM, wait, waited } from "./keep.ts";
import { insert, remove, rowOf, runIn, update } from "./rows.ts";
import { docRow, inUse, seenDoc, standsAt } from "./sight.ts";
import { fetchedPublicly } from "./standing.ts";
import { claim, nextNumber, release, State } from "./state.ts";
import { type ArrivalRow, BESIDE, type DocRow, FOLDER, type FolderRow, IN_FOLDER, LINK, SWEEP } from "./tables.ts";
import { accept, limitOf } from "./values.ts";

type Doc = C.InformationId;
type Norm = { readonly norm: string };

// ---- the two channels ----

/** Where a channel's addresses stand: the next of them in order after one, and the documents that an address is known
 *  by, in the order they came in. */
type Channel = {
  readonly addresses: (state: State, after: string, most: number) => readonly Row[];
  readonly documents: (state: State, norm: string, after: number, most: number) => readonly Row[];
  /** Whether the call may be told of it by a document it sees. */
  readonly tells: (state: State, ctx: CallContext, document: Doc) => boolean;
};
const LINKED: Channel = {
  addresses: (state, after, most) =>
    state.rows(
      sql`SELECT DISTINCT address_norm AS norm FROM ${LINK} WHERE address_norm > ${after} ORDER BY address_norm LIMIT ${most}`,
    ),
  documents: (state, norm, after, most) =>
    state.rows(
      sql`SELECT DISTINCT document, page_n AS n FROM ${LINK} WHERE address_norm = ${norm} AND page_n > ${after}
          ORDER BY page_n LIMIT ${most}`,
    ),
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  tells: (state, ctx, document) => inUse(state, ctx, document) === null,
};
const BESIDE_HELD: Channel = {
  addresses: (state, after, most) =>
    state.rows(
      sql`SELECT DISTINCT address_norm AS norm FROM ${BESIDE} WHERE address_norm > ${after} ORDER BY address_norm LIMIT ${most}`,
    ),
  documents: (state, norm, after, most) =>
    state.rows(
      sql`SELECT i.document AS document, i.n AS n FROM ${IN_FOLDER} AS i JOIN ${BESIDE} AS b ON b.folder = i.folder
          WHERE b.address_norm = ${norm} AND i.n > ${after} ORDER BY i.n LIMIT ${most}`,
    ),
  tells: () => true,
};

const BATCH = 100;
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:m3nb22 — A count is a disclosure
function frontier(state: State, channel: Channel): FrontierSource {
  const asked = (ctx: CallContext) => {
    const told = new Map<string, DocRow | null>();
    const tells = (document: Doc): DocRow | null => {
      const known = told.get(document);
      if (known !== undefined) return known;
      const row = seenDoc(state, ctx, document);
      const answer = row !== null && channel.tells(state, ctx, document) ? row : null;
      told.set(document, answer);
      return answer;
    };
    /** The first document to come in, of those the call may be told of, that an address is known by. */
    return (norm: string): DocRow | null => {
      for (let after = 0; ; ) {
        const rows = channel.documents(state, norm, after, BATCH);
        for (const { document } of rows) {
          const row = tells(document as Doc);
          if (row !== null) return row;
        }
        if (rows.length < BATCH) return null;
        after = Number(rows.at(-1)?.n);
      }
    };
  };
  const isHeld = (ctx: CallContext, norm: string): boolean =>
    documentsAt(state as object as C.Capturing, norm).some(
      (one) => (seenDoc(state, ctx, one)?.capture ?? null) !== null,
    );
  return {
    page(ctx, after, limit) {
      const firstOf = asked(ctx);
      const most = limitOf(limit);
      const items: (KnownSubject & Norm)[] = [];
      for (let from = after ?? ""; ; ) {
        const rows = channel.addresses(state, from, BATCH);
        for (const row of rows) {
          const norm = String(row.norm);
          from = norm;
          const found = firstOf(norm);
          if (found === null) continue;
          // The position is the last address answered, never one passed over.
          if (items.length === most) return accept({ items: items.map(asSubject), next: items.at(-1)?.norm ?? null });
          items.push({
            norm,
            subject: { kind: "address", address: norm },
            entered: found.entered,
            // A capture leaves a trace only where it brought something in.
            trace: isHeld(ctx, norm) ? "held" : "positive_only",
            foundIn: found.document,
            throughHunch: false,
          });
        }
        if (rows.length < BATCH) return accept({ items: items.map(asSubject), next: null });
      }
    },
    known(ctx, subjects) {
      const firstOf = asked(ctx);
      return accept(
        subjects.map((subject): KnownHow | null => {
          const norm = subject.kind === "address" ? normOf(subject.address) : null;
          const found = norm === null ? null : firstOf(norm);
          return found === null ? null : { foundIn: found.document, throughHunch: false };
        }),
      );
    },
  };
}
const asSubject = ({ norm: _norm, ...subject }: KnownSubject & Norm): KnownSubject => subject;

export const linkFrontier: typeof C.linkFrontier = (capturing) => frontier(State.of(capturing), LINKED);
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const adjacentFrontier: typeof C.adjacentFrontier = (capturing) => frontier(State.of(capturing), BESIDE_HELD);

// ---- reading the folders ----

const STEP = "folders";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** The most folders asked about in one run, and the most acts tried for one of them. */
const MOST = 10;
const ACTS = 5;
/** How often in a row a folder is read with nothing new, or its reading never ends, before it is left as it is. */
const TRIES = 8;

/** The folder an address stands in, as addresses are compared: all up to the last mark of its path. */
const folderOf = (norm: string): string => {
  const path = norm.replace(/[?#].*$/s, "");
  return path.slice(0, path.lastIndexOf("/") + 1);
};
/** The arrival by whose address a document's folder may be asked about: fetched by the system, signed in by nobody,
 *  from its source or from an archive. */
const askable = (state: State, document: Doc): ArrivalRow | null =>
  standsAt(state, document).whole.find(
    (one) =>
      fetchedPublicly(one) && one.address_norm !== null && (one.route === "publisher" || one.route === "archive"),
  ) ?? null;

/** When a folder that a document came from is next to be read from an archive's index. */
export function nextFolder(state: State, _now: Instant): Instant | null {
  const [row] = state.rows(
    sql`SELECT (SELECT MIN(due) FROM ${SWEEP} WHERE due IS NOT NULL AND what = 'folder') AS placed,
          (SELECT MIN(due) FROM ${FOLDER} WHERE due IS NOT NULL) AS due`,
  );
  const all = [row?.placed, row?.due].filter((one) => one != null) as Instant[];
  return waited(state, STEP, all.length === 0 ? null : all.reduce((a, b) => (compareInstants(b, a) < 0 ? b : a)));
}
/** Reads such folders, each once, under the act that captured a document of it. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function workFolders(state: State, ctx: CallContext, until: number): Promise<boolean> {
  const held = claim(state, "folders-read", RUN_CLAIM);
  if (held === null) {
    wait(state, STEP);
    return false;
  }
  let ended = false;
  try {
    ended = place(state, ctx);
    for (let done = 0; done < MOST && state.now() < until; done += 1) {
      const [found] = state.rows(
        sql`SELECT * FROM ${FOLDER} WHERE due <= ${state.instant()} ORDER BY due, folder LIMIT 1`,
      );
      if (found === undefined) break;
      await readFolder(state, ctx, rowOf(FOLDER, found));
      ended = true;
    }
  } finally {
    release(state, held);
  }
  return ended;
}
/** Puts the documents that came into use in their folders, a folder being new with its first. */
function place(state: State, ctx: CallContext): boolean {
  const rows = state.rows(
    sql`SELECT document FROM ${SWEEP} WHERE what = 'folder' AND due <= ${state.instant()} ORDER BY due LIMIT ${BATCH}`,
  );
  if (rows.length === 0) return false;
  state.transact(ctx, (tx) => {
    for (const { document: asked } of rows) {
      const document = asked as Doc;
      const row = docRow(state, document);
      if (row !== null && inUse(state, ctx, document) !== null) {
        update(tx, SWEEP, { document }, { due: null });
        continue;
      }
      remove(tx, SWEEP, { document, what: "folder" });
      const norm = row === null ? null : (askable(state, document)?.address_norm ?? null);
      if (row === null || norm === null) continue;
      insert(tx, IN_FOLDER, { document, folder: folderFor(tx, state, folderOf(norm)), n: row.n }, "replace");
    }
    return accept(true);
  });
  return true;
}
function folderFor(tx: Transaction, state: State, norm: string): number {
  const [found] = state.rows(sql`SELECT * FROM ${FOLDER} WHERE folder_norm = ${norm}`);
  const now = state.instant();
  if (found === undefined) {
    const folder = nextNumber(tx, "folder");
    insert(tx, FOLDER, { folder, folder_norm: norm, up_to: now, whole: false, due: now, tries: 0 });
    return folder;
  }
  const { folder, whole, due } = rowOf(FOLDER, found);
  // Another document may have been captured under an act that still stands.
  if (!whole && due === null) update(tx, FOLDER, { folder }, { due: now, tries: 0 });
  return folder;
}

/** What a refusal of an order means for a folder: another document's act may do, or all of it waits. */
const WAITS: ReadonlySet<OrderCode> = new Set<OrderCode>(["unattended_paused", "browser_unread"]);
async function readFolder(state: State, ctx: CallContext, { folder, up_to, tries }: FolderRow): Promise<void> {
  const to = (change: Partial<FolderRow>) =>
    void state.transact(null, (tx) => accept(update(tx, FOLDER, { folder }, change)));
  if (tries >= TRIES) return to({ due: null });
  // Counted before anything is asked, so that a reading that never ends is not begun for ever.
  to({ tries: tries + 1, due: state.later(RUN_CLAIM) });
  for (const { document, order } of ordersFor(state, ctx, folder)) {
    const read = await archiveFolder(state.given.fetching, ctx, order, up_to);
    if (!read.ok) {
      if (WAITS.has(read.code)) return to({ tries, due: state.later(HOUR) });
      continue;
    }
    const { rows, whole } = read.value;
    state.transact(null, (tx) => {
      // The document, or its address, may have gone while the archive was asked, and what is beside it with that.
      if (
        state.rows(sql`SELECT 1 AS held FROM ${IN_FOLDER} WHERE folder = ${folder} AND document = ${document}`)
          .length === 0
      )
        return accept(update(tx, FOLDER, { folder }, { tries, due: state.instant() }));
      let added = 0;
      for (const { original } of rows) {
        const norm = normOf(original);
        if (norm === null) continue;
        added += runIn(
          tx,
          sql`INSERT INTO ${BESIDE} (folder, address, address_norm) VALUES (${folder}, ${original}, ${norm})
              ON CONFLICT (folder, address_norm) DO NOTHING RETURNING folder`,
        ).length;
      }
      const idle = added > 0 ? 0 : tries + 1;
      const due = whole ? null : state.later(Math.min(MINUTE * 2 ** idle, DAY));
      return accept(update(tx, FOLDER, { folder }, { whole, due, tries: idle }));
    });
    return;
  }
  to({ due: null });
}
/** The orders a folder may be asked about by: of some of its documents, the last to come in first, each by the act that
 *  directed its own fetch. */
function ordersFor(state: State, ctx: CallContext, folder: number) {
  const orders: { readonly document: Doc; readonly order: Order }[] = [];
  const documents = state.rows(
    sql`SELECT document FROM ${IN_FOLDER} WHERE folder = ${folder} ORDER BY n DESC LIMIT ${ACTS * 4}`,
  );
  for (const { document } of documents) {
    const row = docRow(state, String(document));
    if (row === null || row.capture === null || orders.length === ACTS) continue;
    const arrival = askable(state, row.document);
    const address = readPublicAddress(arrival?.address);
    if (arrival === null || !address.ok) continue;
    const receipt = receiptsOf(state.given.provenance, ctx, row.capture).find(
      (one) => one.document === row.document && one.at === arrival.receipt_at,
    );
    const by = receipt?.fetch?.directedBy;
    if (by?.directed !== "act") continue;
    const { kind, act } = by;
    orders.push({
      document: row.document,
      order: { address: address.value, directedBy: { directed: "act", kind, act }, signIn: null },
    });
  }
  return orders;
}

/** Takes an address that was cut back out of what is known beside it, `null` where another's public copy keeps it; and
 *  its documents out of the folder it placed them in. One that still stands at an address by which a folder is asked
 *  about stays in that one, or is due to be placed there. What is known of a folder goes with its last document. */
export function cutBeside(tx: Transaction, state: State, norm: string | null, documents: readonly Doc[]): void {
  if (norm !== null) remove(tx, BESIDE, { address_norm: norm });
  for (const document of documents) {
    const stands = askable(state, document)?.address_norm ?? null;
    const [found] = state.rows(
      sql`SELECT i.folder, f.folder_norm FROM ${IN_FOLDER} AS i LEFT JOIN ${FOLDER} AS f ON f.folder = i.folder
          WHERE i.document = ${document}`,
    );
    if (stands !== null && found?.folder_norm === folderOf(stands)) continue;
    if (stands !== null) markDue(tx, state, document, ["folder"]);
    if (found === undefined) continue;
    remove(tx, IN_FOLDER, { document });
    const folder = Number(found.folder);
    if (state.rows(sql`SELECT 1 AS held FROM ${IN_FOLDER} WHERE folder = ${folder} LIMIT 1`).length > 0) continue;
    remove(tx, BESIDE, { folder });
    remove(tx, FOLDER, { folder });
  }
}

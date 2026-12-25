// An address cut back: every arrival that it reaches is written anew under the shorter one, and its receipt with it.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { cutReceiptAddress } from "@civicsmith/kernel-provenance";
import { type Actor, expunge, type HoldAnswer, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalColumns, type ArrivalRow, arrivalOf, arrivalRows, insertArrival } from "./arrivals.ts";
import { isPaid } from "./grade.ts";
import { Hold, putChanged, runIn, type State } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { must } from "./values.ts";

/** What is kept of a fetch: the route, the shorter address, the status and the instant. */
function transportCut(transport: C.Transport, kept: string): C.Transport {
  const { through, status, at } = transport;
  const shorter = kept as never;
  const route = (): C.Transport["through"] => {
    if (through.route === "archive") return { ...through, original: kept };
    return through.route === "publisher" ? through : { ...through, address: shorter };
  };
  return {
    through: route(),
    sent: [],
    presented: false,
    redirects: [],
    servedFrom: kept,
    status,
    headers: [],
    at,
  };
}

/** A text as it reads, however it was written in an address. */
function plain(text: string): string {
  const spaced = text.replaceAll("+", " ");
  try {
    return decodeURIComponent(spaced).toLowerCase();
  } catch {
    return spaced.toLowerCase();
  }
}
/** Whether a text stands in another by itself, and not as a piece of a word. */
function standsIn(text: string, whole: string): boolean {
  const isWord = (at: string | undefined): boolean => at !== undefined && /[\p{L}\p{N}]/u.test(at);
  for (let from = whole.indexOf(text); from !== -1; from = whole.indexOf(text, from + 1))
    if (!isWord(whole[from - 1]) && !isWord(whole[from + text.length])) return true;
  return false;
}
/** Whether a name was taken from what is cut off an address: it stands there, with its ending or without. */
function isNameCut(name: string, address: string, kept: string): boolean {
  const written = plain(name).trim();
  return [written, written.replace(/\.[^.]*$/, "")].some(
    (one) => one !== "" && standsIn(one, plain(address)) && !standsIn(one, plain(kept)),
  );
}

/** Whether an arrival is reached by the mark of a member's own: it is theirs, or came signed in, or that can't be
 *  told. */
const isReached = (caller: Actor, { by, signedIn }: Pick<ArrivalRow, "by" | "signedIn">): boolean =>
  by === caller || signedIn !== false;

/** Writes a row anew in the place of the one that held the longer address, which is destroyed. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function replace(tx: Transaction, row: Row, over: Partial<ArrivalColumns>, by: Actor, answer: HoldAnswer): void {
  const anew = { ...row, ...over } as ArrivalColumns;
  if (Object.entries(over).every(([column, value]) => row[column] === value)) return;
  const key = { arrival: row.arrival ?? null };
  must(expunge(tx, ARRIVAL, key, { ground: "confidential" }, by, answer), "the cut of an arrival's address");
  insertArrival(tx, anew);
}

/** Every row that keeps an address, in whatever spelling: as an arrival's own, or as that of the archive a file was cut
 *  from. */
function keeping(state: State, address: string): { readonly own: readonly Row[]; readonly cut: readonly Row[] } {
  const normal = normalizeAddress(address);
  const spellings = (rows: readonly Row[]): readonly string[] =>
    rows.map(({ spelled }) => String(spelled)).filter((spelled) => normalizeAddress(spelled) === normal);
  // The part of a register's file is compared at no address, and keeps its file's.
  const parts = spellings(
    state.rows(sql`SELECT DISTINCT address AS spelled FROM ${ARRIVAL} WHERE normal IS NULL AND address IS NOT NULL`),
  );
  const roots = spellings(
    state.rows(sql`SELECT DISTINCT root_address AS spelled FROM ${ARRIVAL} WHERE root_address IS NOT NULL`),
  );
  return {
    own: [
      ...state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE normal = ${normal} ORDER BY n`),
      ...parts.flatMap((spelled) =>
        state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE normal IS NULL AND address = ${spelled} ORDER BY n`),
      ),
    ],
    cut: roots.flatMap((spelled) =>
      state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE root_address = ${spelled} ORDER BY n`),
    ),
  };
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals: typeof C.cutArrivals = (hold, open, ctx, answer, document, arrived, kept) => {
  const state = Hold.of(hold);
  const tx = state.join(open);
  const marked = arrivalRows(state, document).find(({ at }) => at === arrived);
  if (marked === undefined || marked.address === null)
    throw new TypeError("capture: no arrival of that instant has an address to cut back");
  const { address } = marked;
  // One already kept as short stays at its address, and only what was observed of its fetch is cut.
  const isMoved = normalizeAddress(kept) !== normalizeAddress(address);

  const { own, cut } = keeping(state, address);
  const reached = new Set<string>();
  const documents = new Set<C.InformationId>();
  const receipts: { readonly document: C.InformationId; readonly at: Instant }[] = [];
  let wholeElsewhere = false;
  for (const row of own) {
    const one = arrivalOf(row);
    if (!isReached(ctx.caller, one) && !isPaid(state, one)) {
      wholeElsewhere ||= !one.cut;
      continue;
    }
    reached.add(one.arrival);
    if (one.ownReceipt && one.receiptAt !== null) receipts.push({ document: one.document, at: one.receiptAt });
    if (isMoved) documents.add(one.document);
    // From which address a run made the longer one tells it too.
    const { varied: _, ...directed } = { varied: null, ...one.directedBy };
    replace(
      tx,
      row,
      {
        address: kept,
        normal: one.normal === null ? null : normalizeAddress(kept),
        address_cut: Number(one.cut || isMoved),
        name: one.name !== null && isNameCut(one.name, address, kept) ? null : one.name,
        directed: one.directedBy === null ? null : canonicalJson(directed as JsonValue),
        transport:
          one.transport === null ? null : canonicalJson(transportCut(one.transport, kept) as unknown as JsonValue),
        said: "",
      },
      ctx.caller,
      answer,
    );
    putChanged(tx, one.document);
  }
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // The receipt of a file cut from an archive goes with that archive's. It is given itself, since what lay between them
  // may be held no more.
  for (const row of cut) {
    const one = arrivalOf(row);
    if (one.root === null || !(reached.has(one.root.arrival) || isReached(ctx.caller, one.root))) continue;
    if (one.receiptAt !== null) receipts.push({ document: one.document, at: one.receiptAt });
    runIn(tx, sql`UPDATE ${ARRIVAL} SET root_address = ${kept} WHERE arrival = ${one.arrival}`);
  }
  const given = { arrivals: receipts, kept, hold: answer };
  must(cutReceiptAddress(state.given.provenance, tx, ctx, given), "the cut of a receipt's address");
  return { address, kept, documents: [...documents], wholeElsewhere };
};

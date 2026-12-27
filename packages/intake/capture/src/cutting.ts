// An address cut back: every arrival that it reaches is written anew under the shorter one, and its receipt with it.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
import { canonicalJson, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { cutReceiptAddress, isSameAddress } from "@civicsmith/kernel-provenance";
import { type Actor, expunge, type HoldAnswer, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalColumns, type ArrivalRow, arrivalOf, arrivalRows, insertArrival } from "./arrivals.ts";
import { gaveWay } from "./giving-way.ts";
import { isPaid } from "./grade.ts";
import { documentRow, Hold, notAway, putChanged, runIn, type State } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { must } from "./values.ts";

/** What is kept of a fetch: the route, the shorter address, the status and the instant. One of another address that led
 *  through the longer one keeps where it was served from, unless that was it. */
function transportCut(transport: C.Transport, kept: string, servedFrom = kept): C.Transport {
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
    servedFrom,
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

/** The scheme and host of an address, as it is written once read. */
const siteOf = (address: string): string => /^[^:]*:\/\/[^/?#]*/.exec(normalizeAddress(address))?.[0] ?? address;
/** What of a row at another address keeps the longer one: from which a run made its own (`varied`); what its fetch led
 *  through or was served from (`led`); and any word sent or answered with it (`told`). */
type Mentions = { readonly varied: boolean; readonly led: boolean; readonly told: boolean };
function mentionsOf({ directedBy, transport }: ArrivalRow, normal: string): Mentions {
  const isIt = (text: string): boolean => normalizeAddress(text) === normal;
  const varied = directedBy !== null && "varied" in directedBy && isIt(directedBy.varied.from);
  if (transport === null) return { varied, led: false, told: false };
  const { servedFrom, redirects, through, sent, headers } = transport;
  const led = [servedFrom, ...redirects.flatMap(({ from, to }) => [from, to])].some((one) => isIt(one));
  const routed = Object.values(through).some((one) => typeof one === "string" && isIt(one));
  // A source may name itself by its path alone.
  const told = [...sent, ...headers].some(({ value }) =>
    isIt(/^\/(?!\/)/.test(value) ? `${siteOf(servedFrom)}${value}` : value),
  );
  return { varied, led, told: routed || told };
}
/** Every row of an arrival at another address that keeps the longer one in what was observed of it. */
function mentioning(state: State, address: string): readonly { readonly row: Row; readonly by: Mentions }[] {
  const normal = normalizeAddress(address);
  // What was observed of a fetch names each host as an address is written once read.
  const host = siteOf(address).replace(/^[^:]*:\/\//, "");
  return state
    .rows(
      sql`SELECT * FROM ${ARRIVAL} WHERE address IS NOT NULL AND normal IS NOT ${normal} AND (instr(directed, '"varied"') > 0 OR instr(lower(transport), ${host}) > 0) ORDER BY n`,
    )
    .filter((row) => normalizeAddress(String(row.address)) !== normal)
    .map((row) => ({ row, by: mentionsOf(arrivalOf(row), normal) }))
    .filter(({ by }) => by.varied || by.led || by.told);
}

/** Has a document name its file anew with no name, which the first arrival of it gave: a name given again would change
 *  nothing. */
function unnameFile(state: State, tx: Transaction, first: ArrivalRow): void {
  const { fileHold } = state.given;
  const { document, mediaType, fetched } = first;
  const capture = documentRow(state, document)?.capture;
  // A copy in the file's place never had the name.
  if (capture === null || capture === undefined || gaveWay(state, document)) return;
  letFilesGo(fileHold, tx, { document, as: "document" }, null);
  nameFile(fileHold, tx, String(capture) as Sha256Hex, { as: "document", document, name: null, mediaType, fetched });
}

/** The redacted copies that a cut reaches, each by the row that says what was withheld in it: every one made from a
 *  document cut, or from such a copy; and where the longer address stands whole nowhere, any other one of whose reasons
 *  is that address. */
function copiesReached(
  state: State,
  cut: ReadonlySet<string>,
  isEverywhere: boolean,
  isIt: (words: string) => boolean,
): readonly Row[] {
  const rows = state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE copy_said IS NOT NULL ORDER BY n`);
  const from = new Set(cut);
  // A copy is filed after what it was made from.
  for (const row of rows) if (from.has(String(row.from_document))) from.add(String(row.document));
  return rows.filter(
    (row) =>
      from.has(String(row.from_document)) ||
      (isEverywhere && (arrivalOf(row).copy?.withheld.some(({ reason }) => isIt(reason)) ?? false)),
  );
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals: typeof C.cutArrivals = (hold, open, ctx, answer, document, arrived, kept) => {
  const state = Hold.of(hold);
  notAway(ctx);
  const tx = state.join(open);
  const marked = arrivalRows(state, document).find(({ at }) => at === arrived);
  if (marked === undefined || marked.address === null)
    throw new TypeError("capture: no arrival of that instant has an address to cut back");
  const { address } = marked;
  // One already kept as short stays at its address, and only what was observed of its fetch is cut.
  const isMoved = normalizeAddress(kept) !== normalizeAddress(address);

  const { own, cut } = keeping(state, address);
  const elsewhere = isMoved ? mentioning(state, address) : [];
  const reached = new Set<string>();
  /** Every document of which something was cut, that a copy made from it may tell. */
  const cutAnywhere = new Set<string>();
  const documents = new Set<C.InformationId>();
  /** The receipts to cut, by the address each is kept under. */
  const receipts = new Map<string, { readonly document: C.InformationId; readonly at: Instant }[]>();
  const cutReceipt = (under: string, one: ArrivalRow): void => {
    if (one.receiptAt === null) return;
    receipts.set(under, [...(receipts.get(under) ?? []), { document: one.document, at: one.receiptAt }]);
  };
  const nameLeft = (one: ArrivalRow): string | null => {
    if (one.name === null || !isNameCut(one.name, address, kept)) return one.name;
    if (one.confirmed === "first") unnameFile(state, tx, one);
    return null;
  };
  let wholeElsewhere = false;
  for (const row of own) {
    const one = arrivalOf(row);
    if (!isReached(ctx.caller, one) && !isPaid(state, one)) {
      wholeElsewhere ||= !one.cut;
      continue;
    }
    reached.add(one.arrival);
    cutAnywhere.add(one.document);
    if (one.ownReceipt) cutReceipt(kept, one);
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
        name: nameLeft(one),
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
  // An arrival at another address stays there, and what of its fetch holds the longer one goes, in its receipt too.
  for (const { row, by } of elsewhere) {
    const one = arrivalOf(row);
    if (!isReached(ctx.caller, one) && !isPaid(state, one)) {
      wholeElsewhere = true;
      continue;
    }
    const own = String(one.address);
    if (by.varied || by.led) {
      reached.add(one.arrival);
      cutAnywhere.add(one.document);
      if (one.ownReceipt) cutReceipt(own, one);
    }
    const { varied: _, ...directed } = { varied: null, ...one.directedBy };
    const { transport } = one;
    const from = transport !== null && normalizeAddress(transport.servedFrom) !== normalizeAddress(address);
    const over: Partial<ArrivalColumns> = {
      name: nameLeft(one),
      ...(by.varied ? { directed: canonicalJson(directed as JsonValue) } : {}),
      ...(transport !== null && (by.led || by.told)
        ? {
            transport: canonicalJson(
              transportCut(transport, own, from ? transport.servedFrom : own) as unknown as JsonValue,
            ),
          }
        : {}),
      said: "",
    };
    replace(tx, row, over, ctx.caller, answer);
    putChanged(tx, one.document);
  }
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // The receipt of a file cut from an archive goes with that archive's. It is given itself, since what lay between them
  // may be held no more.
  for (const row of cut) {
    const one = arrivalOf(row);
    if (one.root === null || !(reached.has(one.root.arrival) || isReached(ctx.caller, one.root))) continue;
    cutReceipt(kept, one);
    cutAnywhere.add(one.document);
    putChanged(tx, one.document);
    runIn(tx, sql`UPDATE ${ARRIVAL} SET root_address = ${kept} WHERE arrival = ${one.arrival}`);
  }
  for (const { row } of elsewhere)
    if (reached.has(String(row.arrival)))
      for (const file of state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE root_arrival = ${row.arrival ?? null}`))
        cutReceipt(String(file.root_address), arrivalOf(file));
  // What a copy says was withheld may be the longer address and nothing more, here and in its receipt.
  const isIt = (words: string): boolean => words !== kept && isSameAddress(words, address);
  for (const row of copiesReached(state, cutAnywhere, !wholeElsewhere, isIt)) {
    const one = arrivalOf(row);
    if (one.copy === null) continue;
    if (one.receiptAt !== null) cutReceipt(kept, one);
    const withheld = one.copy.withheld.map((each) => (isIt(each.reason) ? { ...each, reason: kept } : each));
    if (withheld.some((each, at) => each !== one.copy?.withheld[at])) {
      const copy = canonicalJson({ ...one.copy, withheld } as unknown as JsonValue);
      replace(tx, row, { copy_said: copy, said: "" }, ctx.caller, answer);
    }
    putChanged(tx, one.document);
  }
  for (const [under, arrivals] of receipts) {
    const given = { arrivals, kept: under, hold: answer };
    must(cutReceiptAddress(state.given.provenance, tx, ctx, given), "the cut of a receipt's address");
  }
  return { address, kept, documents: [...documents], wholeElsewhere };
};

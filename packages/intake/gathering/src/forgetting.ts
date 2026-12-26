// A document removed, and an address cut back: what goes with each here, in the transaction of the act that calls it.
import { addressServings, type Transport } from "@civicsmith/intake-capture";
import { letFilesGo } from "@civicsmith/intake-captured-files";
import { namesAddress, type PublicAddress } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import { expunge, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { forgetArchive } from "./archives.ts";
import { pageCame } from "./filed.ts";
import { cutNorm, keepPlanNoMore, type ServedWith, settleToCome } from "./pages.ts";
import { come, hostOf, isOpen, type Request, requestOf, requestsOf, write } from "./requests.ts";
import { ended, isBrought, rowsIn, runIn, State } from "./state.ts";
import { PAGE, PART, PLAN, REQUEST } from "./tables.ts";
import { runsSeen } from "./told.ts";
import { end } from "./working.ts";

/** Brings a request that had its document to `captured`: nothing of it is to be done any more. */
function rest(state: State, tx: Transaction, r: Request): void {
  r.toldByItem &&= r.state !== "needs_login";
  come(state, tx, r, isOpen(r) ? "captured" : r.state, r.until);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetGathered: typeof C.forgetGathered = (handle, open, document, ground, by, hold, goes) => {
  const state = State.of(handle);
  const tx = state.join(open);
  for (const r of requestsOf(runIn(tx, sql`SELECT * FROM ${REQUEST} WHERE document = ${document}`))) {
    r.visit = null;
    if (goes === "document") Object.assign(r, { document: null, arrival: null, reason: null });
    rest(state, tx, r);
  }
  for (const table of [PART, PAGE]) {
    const left = expunge(tx, table, { document }, ground, by, hold);
    if (!left.ok && left.code !== "nothing_to_expunge")
      throw new TypeError(`gathering: the expunging of a page was refused (${left.code})`);
  }
  runIn(tx, sql`DELETE FROM ${PLAN} WHERE document = ${document}`);
  letFilesGo(state.given.fileHold, tx, { document, as: "part" }, null);
  if (goes === "document") runIn(tx, sql`UPDATE ${PART} SET made = NULL WHERE made = ${document}`);
  // With it goes all that was begun of the document, whichever it was.
  forgetArchive(state, tx, document, ground, by, hold);
};

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutGathered: typeof C.cutGathered = (handle, open, ctx, { address: longer, kept, documents }) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const address = longer as PublicAddress;
  const isIt = (text: unknown): boolean => typeof text === "string" && namesAddress(text, address);
  const host = hostOf(address);
  const whole = new Set<string>(
    addressServings(state.given.captureHold, { address })
      .filter(({ cut }) => !cut)
      .map(({ document }) => document),
  );
  const memberOf = runsSeen(state, ctx);
  /** Whether a request may be that member's: whose act another package keeps can't be told here, nor whose run is one
   *  that the call may not see. */
  const isTheirs = ({ wasSigned, by, member, firstMember, run }: Request): boolean => {
    if (wasSigned || by === "act") return true;
    if (by === "member") return member === ctx.caller || firstMember === ctx.caller;
    const their = run === null ? null : memberOf(run);
    return their === null || their === ctx.caller;
  };
  const found = requestsOf(
    runIn(
      tx,
      sql`SELECT * FROM ${REQUEST} WHERE instr(lower(address), ${host}) > 0 OR instr(lower(coalesce(served, '')), ${host}) > 0
        OR instr(lower(coalesce(refusal, '')), ${host}) > 0 ORDER BY n`,
    ),
  );
  const pages = new Set<string>();
  for (const one of found) {
    const { address: at, request } = one;
    if (!isTheirs(one) || whole.has(one.document ?? "")) continue;
    if (!isIt(at)) {
      cutLed(tx, one, isIt, kept);
      continue;
    }
    // From here on it is written under the shorter one, the look of what it last tried too.
    runIn(tx, sql`UPDATE ${REQUEST} SET address = ${kept}, address_cut = 1 WHERE request = ${request}`);
    const r = requestOf(rowsIn(tx), request);
    if (r === null) throw new TypeError("gathering: a request is gone within its own transaction");
    r.visit = null;
    // It brings nothing in any more that a reason could stand with.
    r.reason = null;
    if (r.served !== null) r.served = { ...r.served, from: kept };
    if (r.refusal !== null && typeof r.refusal !== "string") r.refusal = { ...r.refusal, target: null };
    if (r.document === null && isOpen(r)) end(state, tx, r.by === "member" ? ctx : null, r, "withdrawn");
    else rest(state, tx, r);
    if (r.document !== null) pages.add(r.document);
  }
  for (const page of pages) {
    if (isBrought(rowsIn(tx), page)) continue;
    settleToCome(tx, page, () => "address_cut_back");
    pageCame(state, tx, page);
  }
  for (const document of documents)
    if (!whole.has(document)) {
      const [page] = runIn(tx, sql`SELECT base FROM ${PAGE} WHERE document = ${document}`);
      if (!isIt(page?.base)) continue;
      const base = baseElsewhere(state, tx, document, (base) => base === kept || isIt(base)) ?? kept;
      runIn(tx, sql`UPDATE ${PAGE} SET base = ${base} WHERE document = ${document}`);
      keepPlanNoMore(tx, document);
    }
  cutParts(state, tx, isIt, host, kept);
};

/** Cuts back in a request of another address where a redirect led it, when that is the very address cut. */
function cutLed(tx: Transaction, r: Request, isIt: (text: unknown) => boolean, kept: string): void {
  const { served, refusal } = r;
  const isServed = isIt(served?.from);
  const isRefused = refusal !== null && typeof refusal !== "string" && isIt(refusal.target);
  if (served !== null && isServed) r.served = { ...served, from: kept };
  if (isRefused) r.refusal = { ...refusal, target: null };
  if (isServed || isRefused) write(tx, r);
}

/** The address that a page's own are relative to where another request still brings in what is to come of it: the one it
 *  has by the first of them that wasn't led to the address cut, an archive's copy by the address it is of. */
function baseElsewhere(
  state: State,
  tx: Transaction,
  document: string,
  isCut: (base: string) => boolean,
): string | null {
  const copies = addressServings(state.given.captureHold, { document: document as Id<string> }).filter(
    ({ by, cut }) => by === "archive" && !cut,
  );
  const bases = requestsOf(
    runIn(
      tx,
      sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND address_cut = 0 AND state NOT IN ('refused', 'expired', 'withdrawn') ORDER BY n`,
    ),
  ).map(({ address, served }) => {
    if (served === null) return address;
    return served.route === "archive"
      ? copies.find(({ at }) => at !== null && Date.parse(at) === Date.parse(served.at))?.address
      : served.from;
  });
  return bases.find((base) => base !== undefined && !isCut(base)) ?? null;
}

/** Cuts back the address of each part, of whatever page, that is the one cut, with what was observed of its fetch. */
function cutParts(state: State, tx: Transaction, isIt: (text: unknown) => boolean, host: string, kept: string): void {
  const found = runIn(
    tx,
    sql`SELECT * FROM ${PART} WHERE instr(lower(address), ${host}) > 0 OR instr(lower(coalesce(served, '')), ${host}) > 0`,
  );
  for (const row of found) {
    const { n, document: page } = row;
    const document = String(page) as Id<string>;
    const served = row.served === null ? null : (JSON.parse(String(row.served)) as ServedWith);
    const isServed = served !== null && servedAt(served).some(isIt);
    const isNamed = isIt(row.address);
    if (!isNamed && !isServed) continue;
    const isToCome = row.capture === null && row.why === null;
    const norm = String(row.norm);
    runIn(
      tx,
      sql`UPDATE ${PART} SET address = ${isNamed ? kept : (row.address ?? null)}, norm = ${isNamed ? cutNorm(norm) : norm},
        why = ${isToCome ? "address_cut_back" : (row.why ?? null)}, served = ${served === null ? null : JSON.stringify(cutServed(served, isIt, kept))}
        WHERE document = ${document} AND n = ${Number(n)}`,
    );
    if (isNamed) keepPlanNoMore(tx, document);
    if (!isToCome) continue;
    ended(tx, document, `part:${Number(n)}`);
    restIfWhole(state, tx, document);
  }
}
const servedAt = ({ retrievedFrom, transport }: ServedWith): readonly string[] => [
  retrievedFrom,
  ...(transport === null
    ? []
    : [transport.servedFrom, ...transport.redirects.flatMap(({ from, to }): string[] => [from, to])]),
];
/** What is kept of a fetch that asked an address that was cut back, or was led by it: the route, where it ended, the
 *  status and the instant, with the shorter address in the place of that very one and of no other. */
function cutServed(served: ServedWith, isIt: (text: unknown) => boolean, kept: string): ServedWith {
  const { transport } = served;
  const cutBack = (address: string): string => (isIt(address) ? kept : address);
  const cut: Transport | null =
    transport === null
      ? null
      : {
          through: JSON.parse(JSON.stringify(transport.through), (_, value) => (isIt(value) ? kept : value)),
          sent: [],
          presented: transport.presented,
          redirects: [],
          servedFrom: cutBack(transport.servedFrom),
          status: transport.status,
          headers: [],
          at: transport.at,
        };
  return { ...served, retrievedFrom: cutBack(served.retrievedFrom), transport: cut };
}
function restIfWhole(state: State, tx: Transaction, document: string): void {
  const [left] = runIn(tx, sql`SELECT 1 FROM ${PART} WHERE document = ${document} AND capture IS NULL AND why IS NULL`);
  if (left === undefined) runIn(tx, sql`UPDATE ${PLAN} SET text = '' WHERE document = ${document}`);
  pageCame(state, tx, document);
}

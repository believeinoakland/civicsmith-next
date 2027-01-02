// Which addresses a run was shown and sent, how one stands to it, and trying one. One judge answers a page read, a capture
// asked for and a fetch directed.
import { addressVaried, type PublicAddress, readPublicAddress } from "@civicsmith/intake-addresses";
import { documentFacts } from "@civicsmith/intake-capture";
import type { FetchPurpose } from "@civicsmith/intake-fetch";
import { restsOf } from "@civicsmith/intake-sources";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { AddressVaried } from "@civicsmith/kernel-provenance";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { addressesIn } from "@civicsmith/slice-answer-check";
import type * as C from "../contract.ts";
import { RUN_WEB_LIMITS } from "./declare.ts";
import { documentsSeen, type OpenAnswer, openAnswer, runIn, State, textOrNull } from "./state.ts";
import { PLACE, SENT, SHOWN, TRIED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** An address without its scheme: the two forms of one address are one here. */
export const alikeOf = (address: string): string => address.replace(/^https?:\/\//, "");
const overHttps = (address: string): PublicAddress =>
  must(readPublicAddress(`https://${alikeOf(address)}`), "an address over https");
const hostOf = (address: string): string => alikeOf(address).split(/[/?#]/, 1)[0] ?? "";

/** What showed an address: a search, a page or a published case; the member; or a document of the record. */
export type ByWhat = { readonly by: "found" | "member" } | { readonly by: "document"; readonly document: string };

/** Keeps addresses as sent by the run. */
export function send(tx: Transaction, run: RunId, addresses: readonly PublicAddress[]): void {
  for (const address of addresses)
    runIn(tx, sql`INSERT OR IGNORE INTO ${SENT} (run, digest) VALUES (${run}, ${sha256(alikeOf(address))})`);
}
/** Keeps addresses as shown to an open run, but for those it had sent before. */
export function show(tx: Transaction, to: OpenAnswer, addresses: readonly PublicAddress[], what: ByWhat): void {
  if (addresses.length === 0) return;
  const { run, answer } = to;
  const document = what.by === "document" ? what.document : null;
  const sent = new Set(runIn(tx, sql`SELECT digest FROM ${SENT} WHERE run = ${run}`).map((row) => String(row.digest)));
  const origins = new Set(
    runIn(tx, sql`SELECT from_alike FROM ${TRIED} WHERE run = ${run} AND answer = ${answer}`).map((row) =>
      String(row.from_alike),
    ),
  );
  for (const address of new Set(addresses)) {
    const alike = alikeOf(address);
    if (sent.has(sha256(alike))) continue;
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${SHOWN} (run, address, alike, host, by_what, document) VALUES (${run}, ${address}, ${alike}, ${hostOf(address)}, ${what.by}, ${document})`,
    );
    // What was made from this address stands on this showing too, and outlasts the earlier ones by it.
    if (origins.has(alike))
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${TRIED} (run, answer, at, address, alike, made_from, from_alike, changed, document, belongs) SELECT run, answer, at, address, alike, made_from, from_alike, changed, ${document}, ${document ?? to.over} FROM ${TRIED} WHERE run = ${run} AND answer = ${answer} AND from_alike = ${alike} GROUP BY alike`,
      );
  }
}

const told = (
  web: C.RunWeb,
  run: RunId,
  words: readonly string[],
  keep: (tx: Transaction, to: OpenAnswer, addresses: readonly PublicAddress[]) => void,
) => {
  const state = State.of(web);
  const to = openAnswer(state, run);
  const addresses = to === null ? [] : words.flatMap(addressesIn);
  if (to === null || addresses.length === 0) return;
  state.transact(null, (tx) => {
    keep(tx, to, addresses);
    return accept(true);
  });
};
export const showMembers: typeof C.showMembers = (web, run, words) =>
  told(web, run, [words], (tx, to, addresses) => show(tx, to, addresses, { by: "member" }));
// A published case is no document of the record: anybody reads it, so nothing that it shows is in confidence.
export const showDocument: typeof C.showDocument = (web, run, document, words) => {
  const what: ByWhat = document.startsWith("CASE-") ? { by: "found" } : { by: "document", document };
  told(web, run, words, (tx, to, addresses) => show(tx, to, addresses, what));
};
export const sentByRun: typeof C.sentByRun = (web, run, words) =>
  told(web, run, [words], (tx, to, addresses) => send(tx, to.run, addresses));

// ---- how an address stands ----

/** How strongly each kind of showing counts, the strongest first. */
export const STANDS = ["found", "member", "in_confidence"] as const;
type Strength = (typeof STANDS)[number];

/** What an address may be used for, by how it stands; `null` where it may. The two made from what the run may not make
 *  one from are refused as that one is, but the member's own may be read. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const MAY = {
  found: { read: null, capture: null },
  varied: { read: null, capture: null },
  varied_spent: { read: "varied_spent", capture: "varied_spent" },
  member: { read: null, capture: "address_undirected" },
  made_from_members: { read: "address_undirected", capture: "address_undirected" },
  in_confidence: { read: "address_in_confidence", capture: "address_in_confidence" },
  composed: { read: "address_composed", capture: "address_composed" },
} as const satisfies Record<
  string,
  Record<FetchPurpose, C.AddressComposed | C.VariedSpent | C.AddressUndirected | C.AddressInConfidence | null>
>;

/** Whether visiting an address that only this document holds could tell its owner who has it. It is judged by every
 *  project the document is limited to, whatever the call may see, and by what may be told to anybody at all of who gave
 *  it, since the address's owner is no member. What can't be read counts as confidential. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function confidential(state: State, ctx: CallContext, document: Id<string>): boolean {
  const [facts] = documentFacts(state.given.capturing, [document]);
  if (facts === null || facts === undefined || facts.limitedTo !== null) return true;
  const rests = restsOf(state.given.sources, ctx, document, "public");
  return !rests.ok || rests.value === "withheld" || rests.value === "undetermined";
}

type Showing = {
  readonly address: string;
  readonly alike: string;
  readonly by: string;
  readonly document: string | null;
};
type Judged = {
  readonly may: keyof typeof MAY;
  readonly made: { readonly from: PublicAddress; readonly varied: AddressVaried } | null;
};

/** The one judge of an address in an open run. It writes nothing. */
function judge(state: State, ctx: CallContext, to: OpenAnswer, address: PublicAddress): Judged {
  const { run, answer } = to;
  const alike = alikeOf(address);
  const known = new Map<string, boolean>();
  const isConfidential = (document: string): boolean => {
    const before = known.get(document);
    const now = before ?? confidential(state, ctx, document as Id<string>);
    known.set(document, now);
    return now;
  };
  const strengthOf = (showings: readonly Showing[]): Strength => {
    if (showings.some(({ by, document }) => by === "found" || (document !== null && !isConfidential(document))))
      return "found";
    return showings.some(({ by }) => by === "member") ? "member" : "in_confidence";
  };
  const onHost = state
    .rows(
      sql`SELECT address, alike, by_what, document FROM ${SHOWN} WHERE run = ${run} AND host = ${hostOf(address)} ORDER BY n`,
    )
    .map(
      (row): Showing => ({
        address: String(row.address),
        alike: String(row.alike),
        by: String(row.by_what),
        document: textOrNull(row.document),
      }),
    );
  const itself = onHost.filter((one) => one.alike === alike);
  if (itself.length > 0) return { may: strengthOf(itself), made: null };

  const asked = overHttps(address);
  const others = new Map<string, Showing[]>();
  for (const one of onHost) others.set(one.alike, [...(others.get(one.alike) ?? []), one]);
  const origins = [...others].flatMap(([other, showings]) => {
    const varied = addressVaried(overHttps(other), asked);
    const first = showings[0]?.address;
    if (varied === null || first === undefined) return [];
    return { alike: other, strength: strengthOf(showings), from: first as PublicAddress, varied };
  });
  if (origins.length === 0) return { may: "composed", made: null };
  const [before] = state.rows(
    sql`SELECT from_alike FROM ${TRIED} WHERE run = ${run} AND answer = ${answer} AND alike = ${alike} LIMIT 1`,
  );
  const found = origins.filter((one) => one.strength === "found");
  const from = found.find((one) => one.alike === before?.from_alike) ?? found[0];
  if (from === undefined)
    return {
      may: origins.some((one) => one.strength === "member") ? "made_from_members" : "in_confidence",
      made: null,
    };
  const tried = state.rows(sql`SELECT digest FROM ${SENT} WHERE run = ${run} AND is_varied = 1`);
  const isAgain = tried.some((row) => row.digest === sha256(alike));
  return {
    may: isAgain || tried.length < RUN_WEB_LIMITS.varied ? "varied" : "varied_spent",
    made: { from: from.from, varied: { ...from.varied, from: from.from } },
  };
}

export const addressStands: typeof C.addressStands = (web, ctx, run, address) => {
  const state = State.of(web);
  const to = openAnswer(state, run);
  if (to === null) return null;
  const { may, made } = judge(state, ctx, to, address);
  if (may === "varied" || may === "varied_spent") {
    if (made === null) throw new TypeError("run-web: an address made from another names it");
    return { is: may, ...made };
  }
  // The member's very address may be read, and one made from it may not, so that one never reads as theirs.
  return { is: may === "made_from_members" ? "composed" : may };
};

/** Tries an address in the open transaction: judges it as it stands there, and keeps that it was tried. */
export const tryAddress: typeof C.tryAddress = (web, ctx, run, address, purpose) => {
  const state = State.of(web);
  return state.transact(ctx, (tx) => {
    const to = openAnswer(state, run);
    if (to === null) return refuse("address_composed");
    const { may, made } = judge(state, ctx, to, address);
    const refused = MAY[may][purpose];
    if (refused !== null) return refuse(refused);
    send(tx, run, [address]);
    const alike = alikeOf(address);
    if (made === null) {
      const showedBy = runIn(
        tx,
        sql`SELECT document FROM ${SHOWN} WHERE run = ${run} AND alike = ${alike} AND document IS NOT NULL`,
      );
      for (const { document } of showedBy)
        runIn(
          tx,
          sql`INSERT OR IGNORE INTO ${PLACE} (mark, run, answer, address, alike, document) VALUES (${state.mark()}, ${run}, ${to.answer}, ${address}, ${alike}, ${String(document)})`,
        );
      return accept(true as const);
    }
    // Tried once it is so for good, whatever becomes of the document that showed what it was made from.
    runIn(tx, sql`UPDATE ${SENT} SET is_varied = 1 WHERE run = ${run} AND digest = ${sha256(alike)}`);
    const isListed =
      runIn(tx, sql`SELECT 1 FROM ${TRIED} WHERE run = ${run} AND answer = ${to.answer} AND alike = ${alike} LIMIT 1`)
        .length > 0;
    if (isListed) return accept(true as const);
    const from = alikeOf(made.from);
    runIn(
      tx,
      sql`INSERT INTO ${TRIED} (run, answer, at, address, alike, made_from, from_alike, changed, document, belongs) SELECT DISTINCT run, ${to.answer}, ${state.instant()}, ${address}, ${alike}, ${made.from}, ${from}, ${JSON.stringify(made.varied.changed)}, document, ifnull(document, ${to.over}) FROM ${SHOWN} WHERE run = ${run} AND alike = ${from}`,
    );
    return accept(true as const);
  });
};

export const addressesTried: typeof C.addressesTried = (web, ctx, run) => {
  const state = State.of(web);
  const rows = state.rows(sql`SELECT * FROM ${TRIED} WHERE run = ${run} ORDER BY n`);
  const seen = documentsSeen(
    state,
    ctx,
    rows.flatMap((row) => textOrNull(row.document) ?? []),
  );
  const tried = new Map<string, C.AddressTried>();
  for (const row of rows) {
    const document = textOrNull(row.document);
    const key = `${row.answer} ${row.alike}`;
    if (tried.has(key) || (document !== null && !seen.has(document))) continue;
    const from = String(row.made_from) as PublicAddress;
    tried.set(key, {
      at: String(row.at) as C.AddressTried["at"],
      address: String(row.address) as PublicAddress,
      from,
      varied: { from, changed: JSON.parse(String(row.changed)) as AddressVaried["changed"] },
    });
  }
  return [...tried.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
};

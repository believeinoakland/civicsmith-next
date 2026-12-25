// The web addresses a file was fetched from: which they are, looking each up with every tool of web reputation, and
// what is known of them.
import type { AddressCode, CallCode } from "@civicsmith/fleet-file-scanner";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { OutsideTool, ThreatReason } from "../contract.ts";
import { sendTo } from "./door.ts";
import { alteredSince, type FileRow, isHeld, rowOf } from "./files.ts";
import { note } from "./notes.ts";
import { count, runIn, type SafetyState } from "./state.ts";
import { ADDRESS, FILE } from "./tables.ts";
import { DAY, HOUR, WEEK } from "./values.ts";

/** What a tool last said of an address: that it lists it, or does not; or why it could not be asked. */
type Says = "listed" | "not_listed" | "unchecked";

/** The receipts of a file the call may see: its document's, and, for a part of a page or a copy that waits, those of
 *  the document it is held with. */
export function receiptsFor(state: SafetyState, ctx: CallContext, row: FileRow): readonly Receipt[] {
  const own = row.own ? row : rowOf(state, row.document, null);
  if (own === null) return [];
  return receiptsOf(state.given.provenance, ctx, own.file).filter(({ document }) => document === row.document);
}

/** Every address one fetch rests on: the document's own, and the one its bytes came from. */
function addressesOf({ fetch, hops }: Receipt): readonly string[] {
  const named = hops.flatMap(({ asserts }) => (asserts.locator.locator === "address" ? [asserts.locator.address] : []));
  return [...new Set([...(fetch === null ? [] : [fetch.retrievedFrom]), ...named])];
}

const keyOf = (address: string): string => sha256(address);

/** What the tools now on say of one address together. */
function saidOf(
  state: SafetyState,
  document: string,
  address: string,
  tools: readonly OutsideTool[],
): Says | "waiting" {
  const said = new Map(
    state
      .rows(sql`SELECT tool, says FROM ${ADDRESS} WHERE document = ${document} AND address = ${keyOf(address)}`)
      .map(({ tool, says }) => [String(tool), String(says) as Says]),
  );
  const each = tools.map(({ tool }) => said.get(tool) ?? "waiting");
  if (each.includes("listed")) return "listed";
  if (each.includes("waiting")) return "waiting";
  return each.includes("unchecked") ? "unchecked" : "not_listed";
}

/** Why the source of a file makes it high risk, by the most favorable of its receipts, or `null` where one fetch by
 *  the team's Civicsmith is from an address known to be unlisted. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:z09fy7 — An upload, or a knock a member pulled, is never low
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function sourceRisk(state: SafetyState, ctx: CallContext, row: FileRow): ThreatReason | null {
  const isCopy = !row.own && !row.fetched;
  const fetched = isCopy ? [] : receiptsFor(state, ctx, row).filter((receipt) => receipt.fetched);
  if (fetched.length === 0) return "not_fetched";
  const tools = state.tools.on("web-reputation");
  const each = fetched.map((receipt) => {
    const said = addressesOf(receipt).map((address) => saidOf(state, row.document, address, tools));
    if (said.includes("listed")) return "listed";
    if (said.includes("waiting")) return "waiting";
    return said.includes("unchecked") ? "unchecked" : "not_listed";
  });
  if (each.includes("not_listed")) return null;
  if (each.every((one) => one === "listed")) return "address_listed";
  return each.includes("waiting") ? "address_waiting" : "address_unchecked";
}

// ---- looking them up ----

export function addressesDue(state: SafetyState): number | null {
  if (state.tools.on("web-reputation").length === 0) return null;
  const due = state.row(sql`SELECT min(look_due) AS due FROM ${FILE} WHERE look_due IS NOT NULL`)?.due;
  return due === null || due === undefined ? null : Number(due);
}

/** Looks up every address of one document's file with every tool of web reputation, under the claim it is due by
 *  meanwhile. */
// canon:nnpd3w — Web reputation is looked up without the address leaving the team
// canon:b9ywkf — An address check never sends the full address to anyone new
export async function lookUp(state: SafetyState, ctx: CallContext, row: FileRow, claim: number): Promise<void> {
  const addresses = [
    ...new Set(
      receiptsFor(state, ctx, row)
        .filter(({ fetched }) => fetched)
        .flatMap(addressesOf),
    ),
  ];
  let missed = false;
  for (const tool of state.tools.on("web-reputation"))
    for (const address of addresses) {
      missed = !(await lookOne(state, ctx, row, tool, address)) || missed;
      // One made due anew since (`lookUpAgain`), or taken up again by then, is left to that look: this one knows nothing
      // of a tool turned on after it began.
      if (!isUnder(state, row, claim)) return;
    }
  state.write(null, (tx) => {
    const due = state.now() + (missed ? HOUR : alteredSince(state, row.document, row.file) !== null ? DAY : WEEK);
    runIn(tx, sql`UPDATE ${FILE} SET look_due = ${due} WHERE document = ${row.document} AND file = ${row.file}`);
    // Told once, however often its addresses are listed and taken off again.
    if (sourceRisk(state, ctx, row) === "address_listed")
      runIn(
        tx,
        sql`UPDATE ${FILE} SET listed_at = ${state.instant()} WHERE document = ${row.document} AND file = ${row.file} AND listed_at IS NULL`,
      );
  });
}

const isUnder = (state: SafetyState, { document, file }: FileRow, claim: number): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${FILE} WHERE document = ${document} AND file = ${file} AND look_due = ${claim}`,
  ) !== null;

/** Looks one address up with one tool, and answers whether it may be left for the week. */
async function lookOne(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  { tool, offered }: OutsideTool,
  address: string,
): Promise<boolean> {
  const asked = state.now();
  const answer = await sendTo(
    state,
    ctx,
    tool,
    row.document,
    false,
    (call) => state.scanner.checkAddress({ address, tool: call }),
    "address",
  );
  // One turned off since is asked nothing; one with no budget left is asked in the next month.
  if (!answer.sent && (answer.why === "no_longer_on" || answer.why === "forgotten")) return true;
  const got = answer.sent ? answer.answer : null;
  const said = { looked: "address", tool: offered, engine: offered, family: [offered], version: null } as const;
  const rest = { ...said, signaturesAt: null, asked, limit: null } as const;
  state.write(null, (tx) => {
    if (!isHeld(state, row.document, row.file)) return;
    if (got?.ok) {
      set(tx, row.document, address, tool, got.listed ? "listed" : "not_listed");
      const findings = got.listed ? [...got.risks, ...got.categories] : [];
      note(state, tx, ctx, row, { ...rest, result: got.listed ? "listed" : "not_listed", findings, why: null });
      if (got.listed) count(state, tx, "reputation_listed");
      return;
    }
    // What was known of it before stands, where it could not be asked again.
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${ADDRESS} (document, address, tool, says) VALUES (${row.document}, ${keyOf(address)}, ${tool}, 'unchecked')`,
    );
    note(state, tx, ctx, row, { ...rest, result: "not_scanned", findings: [], why: whyNot(got?.code ?? null) });
  });
  return got?.ok === true || (!answer.sent && answer.why === "budget_spent");
}

function set(tx: Transaction, document: Id<string>, address: string, tool: string, says: Says): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${ADDRESS} (document, address, tool, says) VALUES (${document}, ${keyOf(address)}, ${tool}, ${says})`,
  );
}

const KEPT: readonly (CallCode | AddressCode)[] = [
  "service-refused",
  "service-unreachable",
  "time-limit",
  "host-not-allowed",
  "private-mode-unconfirmed",
  "private-mode-not-honored",
  "store-not-bound",
  "store-unavailable",
  "bad-address",
  "list-absent",
  "list-stale",
];
const whyNot = (code: string | null): CallCode | AddressCode =>
  KEPT.find((one) => one === code) ?? "service-unreachable";

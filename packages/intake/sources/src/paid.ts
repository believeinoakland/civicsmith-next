// The marks a member puts on their own arrivals that a paid or account-gated service gave.
import {
  type Arrived,
  armCapture,
  arrivalsOf,
  type DocumentUnknown,
  type InformationId,
  type NotTheCapturer,
  type PaidReader,
  type WordsMalformed,
} from "@civicsmith/intake-capture";
import { heldDocument } from "@civicsmith/intake-review";
import { type AddressKept, type AddressNotCut, cutPaidAddress } from "@civicsmith/intake-withholding";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  type SqlValue,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { ArrivalUnknown, PaidMark, Sources } from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { add, idOf, runIn, SourcesState } from "./state.ts";
import { CONSENT_EVIDENCE, DETAIL, ENTRY, GENUINE, GIVER, ITEM, PAID, REMOVED } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { bit, isSet, msOf, within } from "./values.ts";
import { seesHeld } from "./view.ts";

/** The longest name of a service, in characters. */
export const SERVICE_MAX = 200;

/** The latest mark of an arrival, a mark taken back among them. */
const latest = (state: SourcesState, document: string, at: string, by: string): Row | null =>
  state.row(
    sql`SELECT * FROM ${PAID} WHERE document = ${document} AND arrived = ${at} AND by_member = ${by} ORDER BY write_order DESC LIMIT 1`,
  );

const markOf = (row: Row | null): PaidMark | null =>
  row === null || row.service === null
    ? null
    : {
        arrived: String(row.arrived) as Instant,
        by: String(row.by_member) as Actor,
        service: String(row.service),
        at: String(row.at) as Instant,
      };

type Marking = {
  readonly document: string;
  readonly arrived: string;
  readonly service: string | null;
  readonly keep: string | null;
};
type Marked = { readonly document: InformationId; readonly mark: PaidMark | null } & AddressKept;

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
export async function markPaidResult(
  state: SourcesState,
  ctx: CallContext,
  { document, arrived, service, keep }: Marking,
): Promise<
  Outcome<
    Marked,
    DocumentUnknown | ArrivalUnknown | NotTheCapturer | AddressNotCut | HoldInPlace | HoldUnknown | WordsMalformed
  >
> {
  if (!seesHeld(state, ctx, document)) return refuse("document_unknown");
  const at = parseInstant(arrived);
  const then = at.ok
    ? arrivalsOf(state.given.capturing, document as Id<string>).filter((one) => msOf(one.at) === msOf(at.value))
    : [];
  if (then.length === 0) return refuse("arrival_unknown");
  const own = then.find((one) => one.by === ctx.caller);
  if (own === undefined) return refuse("not_the_capturer");
  if (service !== null && !within(service, SERVICE_MAX)) return refuse("words_malformed");
  if (service === null) return keep === null ? takeBack(state, ctx, document, own) : refuse("address_not_cut");

  const address = await addressOf(state, ctx, document);
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const kept = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.commit(ctx.caller, (tx) => {
      const cut = cutPaidAddress(state.given.withholding, tx, hold, ctx, document as Id<string>, own.at, keep);
      if (!cut.ok) return cut;
      mark(state, tx, ctx, document, own, service.trim(), cut.value.wholeElsewhere);
      const { address: left, wholeElsewhere } = cut.value;
      if (address !== null && left !== null && left !== address && !wholeElsewhere)
        cutCited({ state, tx, by: ctx.caller, hold }, address, left);
      return cut;
    }),
  );
  if (!kept.ok) return kept;
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  await armCapture(state.given.capturing);
  return accept({
    document: idOf<"INFO">(document),
    mark: markOf(latest(state, document, own.at, ctx.caller)),
    ...kept.value,
  });
}

function mark(
  state: SourcesState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  arrival: Arrived,
  service: string | null,
  whole: boolean,
): void {
  add(tx, PAID, {
    mark: state.drawn(),
    document,
    arrived: arrival.at,
    by_member: ctx.caller,
    service,
    whole: bit(whole),
    at: state.instant(),
  });
}

/** The address capture keeps of a document the call was found to see. */
async function addressOf(state: SourcesState, ctx: CallContext, document: string): Promise<string | null> {
  const held = await call(state.given.ops, ctx, heldDocument, { document });
  if (!held.ok) throw new TypeError(`sources: a document that is seen was not answered (${held.code})`);
  return held.value.address;
}

type Cutting = {
  readonly state: SourcesState;
  readonly tx: Transaction;
  readonly by: Actor;
  readonly hold: HoldAnswer;
};

/** Cuts the address where a member gave it here, as evidence, a public citation, a reason or what shows a document
 *  genuine, and nothing more. A sentence of theirs that holds it stays. Says of each document whose attribution gave it
 *  that this changed. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutCited(cutting: Cutting, address: string, kept: string): void {
  const { state, tx } = cutting;
  const isIt = (text: unknown): boolean => typeof text === "string" && text.trim() === address;
  const cut = (text: unknown): SqlValue => (isIt(text) ? kept : (text as SqlValue));
  const cutJson = (value: unknown): SqlValue =>
    value === null ? null : JSON.stringify(JSON.parse(String(value)), (_, part: unknown) => (isIt(part) ? kept : part));
  const told = new Set<string>();
  const details = state.rows(
    sql`SELECT d.*, e.source AS of_source FROM ${DETAIL} d JOIN ${ENTRY} e ON e.entry = d.entry ORDER BY d.write_order`,
  );
  rewrite(cutting, DETAIL, details, ({ of_source, ...row }) => {
    const publicAt = cutJson(row.public_at);
    if (publicAt !== row.public_at) for (const each of documentsOf(state, String(of_source))) told.add(each);
    return { ...row, evidence: cutJson(row.evidence), public_at: publicAt };
  });
  rewrite(
    cutting,
    CONSENT_EVIDENCE,
    state.rows(sql`SELECT * FROM ${CONSENT_EVIDENCE} ORDER BY write_order`),
    (row) => ({
      ...row,
      evidence: cutJson(row.evidence),
    }),
  );
  // The latest statement of an arrival governs, so those of a document are written again together, in their order.
  // Rows that hold the address are found by the engine, and judged here, since its `trim` leaves a line break.
  const given = state.rows(sql`SELECT document, reason FROM ${GIVER} WHERE instr(reason, ${address}) > 0`);
  for (const document of new Set(given.filter(({ reason }) => isIt(reason)).map((row) => String(row.document)))) {
    const rows = state.rows(sql`SELECT * FROM ${GIVER} WHERE document = ${document} ORDER BY write_order`);
    rewrite(cutting, GIVER, rows, (row) => ({ ...row, reason: cut(row.reason) }), true);
  }
  for (const row of runIn(tx, sql`SELECT item, act_reason FROM ${ITEM} WHERE instr(act_reason, ${address}) > 0`))
    if (isIt(row.act_reason)) runIn(tx, sql`UPDATE ${ITEM} SET act_reason = ${kept} WHERE item = ${String(row.item)}`);
  for (const row of runIn(
    tx,
    sql`SELECT seq, document, who, how, reason FROM ${GENUINE} WHERE instr(who, ${address}) > 0 OR instr(how, ${address}) > 0 OR instr(reason, ${address}) > 0`,
  )) {
    if (isIt(row.who) || isIt(row.how)) told.add(String(row.document));
    runIn(
      tx,
      sql`UPDATE ${GENUINE} SET who = ${cut(row.who)}, how = ${cut(row.how)}, reason = ${cut(row.reason)} WHERE seq = ${Number(row.seq)}`,
    );
  }
  for (const row of runIn(tx, sql`SELECT position, reason FROM ${REMOVED} WHERE instr(reason, ${address}) > 0`))
    if (isIt(row.reason))
      runIn(tx, sql`UPDATE ${REMOVED} SET reason = ${kept} WHERE position = ${Number(row.position)}`);
  tell(tx, [...told], false);
}

/** Writes rows of a table that is only added to again, changed; what each held before is destroyed. Those the change
 *  leaves alone stay, unless all are to be written again. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function rewrite(
  { tx, by, hold }: Cutting,
  table: TableDeclaration,
  rows: readonly Row[],
  change: (row: Row) => Row,
  all = false,
): void {
  for (const row of rows) {
    const { write_order: _, ...next } = change(row);
    if (!all && Object.entries(next).every(([column, value]) => row[column] === value)) continue;
    const key = Object.fromEntries(table.key.map((column) => [String(column), row[String(column)] as SqlValue]));
    must(expunge(tx, table, key, { ground: "confidential" }, by, hold), `the cut of a row of ${table.name}`);
    add(tx, table, next);
  }
}

/** Takes a mark back. What was cut stays cut, and the address answered is the one capture has kept since. */
async function takeBack(
  state: SourcesState,
  ctx: CallContext,
  document: string,
  arrival: Arrived,
): Promise<Outcome<Marked, never>> {
  const before = latest(state, document, arrival.at, ctx.caller);
  if (markOf(before) !== null)
    state.write(ctx.caller, (tx) => mark(state, tx, ctx, document, arrival, null, isSet(before?.whole)));
  return accept({
    document: idOf<"INFO">(document),
    mark: null,
    address: await addressOf(state, ctx, document),
    wholeElsewhere: isSet(before?.whole),
  });
}

export const paidMarks = (
  state: SourcesState,
  ctx: CallContext,
  document: string,
): Outcome<readonly PaidMark[], DocumentUnknown> =>
  seesHeld(state, ctx, document)
    ? accept(
        state
          .rows(
            sql`SELECT * FROM ${PAID} p WHERE p.document = ${document} AND NOT EXISTS (SELECT 1 FROM ${PAID} l WHERE l.document = p.document AND l.arrived = p.arrived AND l.by_member = p.by_member AND l.write_order > p.write_order) ORDER BY p.write_order`,
          )
          .flatMap((row) => markOf(row) ?? []),
      )
    : refuse("document_unknown");

/** The ways an arrival comes that may be signed in: by a fetch, or in a browser. */
const MAY_SIGN_IN: readonly Arrived["came"][] = ["fetched", "own_browser", "with_page", "imported"];

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export function paidReader(sources: Sources): PaidReader {
  const state = SourcesState.of(sources);
  return (document, { by, at }) => {
    if (markOf(latest(state, document, at, by)) !== null) return true;
    const arrival = arrivalsOf(state.given.capturing, document).find((one) => one.at === at && one.by === by);
    if (arrival === undefined) return null;
    return MAY_SIGN_IN.includes(arrival.came) && arrival.signedIn !== false ? null : false;
  };
}

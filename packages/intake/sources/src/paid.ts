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
import { cutInReasons } from "@civicsmith/intake-inbox";
import { heldDocument } from "@civicsmith/intake-review";
import { type AddressKept, type AddressNotCut, cutPaidAddress } from "@civicsmith/intake-withholding";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { isSameAddress, receiptsOf } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHold,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  type SqlValue,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { ArrivalUnknown, PaidMark, Sources } from "../contract.ts";
import { withAddresses } from "./evidence.ts";
import { accept, refuse } from "./outcome.ts";
import { add, idOf, runIn, SourcesState } from "./state.ts";
import { CONSENT_EVIDENCE, CUT, DETAIL, DOUBT, ENTRY, GENUINE, GENUINE_WORDS, GIVER, PAID, REMOVED } from "./tables.ts";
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

  const address = await addressOf(state, ctx, document, own);
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const kept = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.commit(ctx.caller, (tx) => {
      const cut = cutPaidAddress(state.given.withholding, tx, hold, ctx, document as Id<string>, own.at, keep);
      if (!cut.ok) return cut;
      mark(state, tx, ctx, document, own, service.trim(), cut.value.wholeElsewhere);
      const { address: left, wholeElsewhere } = cut.value;
      if (address !== null && left !== null && left !== address && !wholeElsewhere) cutCited(state, tx, address, left);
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

/** The address kept of one arrival of a document the call was found to see, by its receipt, `null` for one of none: the
 *  same bytes may have come at another address, which is the document's. */
async function addressOf(
  state: SourcesState,
  ctx: CallContext,
  document: string,
  arrival: Arrived,
): Promise<string | null> {
  const held = await call(state.given.ops, ctx, heldDocument, { document });
  if (!held.ok) throw new TypeError(`sources: a document that is seen was not answered (${held.code})`);
  if (held.value.capture === null) return held.value.address;
  const receipt = receiptsOf(state.given.provenance, ctx, held.value.capture).find(
    (one) => one.document === document && one.at === arrival.at,
  );
  const origin = receipt?.hops.at(-1)?.asserts.locator;
  return origin?.locator === "address" ? origin.address : null;
}

/** Cuts the address where a member gave it here, as evidence, a public citation, a reason or what shows a document
 *  genuine, and nothing more. A sentence of theirs that holds it stays. Says of each document whose attribution gave it
 *  that this changed. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutCited(state: SourcesState, tx: Transaction, address: string, kept: string): void {
  cutInReasons(state.given.inbox, tx, address, kept);
  const isIt = (text: unknown): boolean => typeof text === "string" && isSameAddress(text, address);
  const cutJson = (value: unknown): SqlValue =>
    value === null ? null : withAddresses(String(value), (text) => (isIt(text) ? kept : text));
  const told = new Set<string>();
  let times = 0;
  const change = (statement: Statement): void => {
    runIn(tx, statement);
    times += 1;
  };
  for (const row of state.rows(sql`SELECT d.*, e.source FROM ${DETAIL} d JOIN ${ENTRY} e ON e.entry = d.entry`)) {
    const [evidence, publicAt] = [cutJson(row.evidence), cutJson(row.public_at)];
    if (publicAt !== row.public_at) for (const each of documentsOf(state, String(row.source))) told.add(each);
    if (publicAt !== row.public_at || evidence !== row.evidence)
      change(
        sql`UPDATE ${DETAIL} SET evidence = ${evidence}, public_at = ${publicAt} WHERE entry = ${row.entry ?? null}`,
      );
  }
  for (const row of state.rows(sql`SELECT * FROM ${CONSENT_EVIDENCE}`)) {
    const evidence = cutJson(row.evidence);
    if (evidence !== row.evidence)
      change(sql`UPDATE ${CONSENT_EVIDENCE} SET evidence = ${evidence} WHERE consent = ${row.consent ?? null}`);
  }
  for (const row of state.rows(sql`SELECT seq, reason FROM ${GIVER} WHERE reason IS NOT NULL`))
    if (isIt(row.reason)) change(sql`UPDATE ${GIVER} SET reason = ${kept} WHERE seq = ${row.seq ?? null}`);
  for (const row of state.rows(sql`SELECT rowid AS at_row, reason FROM ${DOUBT} WHERE reason IS NOT NULL`))
    if (isIt(row.reason)) change(sql`UPDATE ${DOUBT} SET reason = ${kept} WHERE rowid = ${row.at_row ?? null}`);
  for (const row of state.rows(sql`SELECT position, reason FROM ${REMOVED} WHERE reason IS NOT NULL`))
    if (isIt(row.reason)) change(sql`UPDATE ${REMOVED} SET reason = ${kept} WHERE position = ${row.position ?? null}`);
  for (const column of ["who", "how", "reason"] as const)
    for (const row of state.rows(
      sql`SELECT w.*, g.document FROM ${GENUINE_WORDS} w JOIN ${GENUINE} g ON g.statement = w.statement`,
    )) {
      if (!isIt(row[column])) continue;
      if (column !== "reason") told.add(String(row.document));
      const now = { ...row, [column]: kept };
      change(
        sql`UPDATE ${GENUINE_WORDS} SET who = ${now.who ?? null}, how = ${now.how ?? null}, reason = ${now.reason ?? null} WHERE statement = ${row.statement ?? null}`,
      );
    }
  // One cut again was itself what an earlier cut left: it goes too, and what it counted is counted on.
  for (const row of runIn(tx, sql`DELETE FROM ${CUT} WHERE kept = ${address} RETURNING times`))
    times += Number(row.times);
  runIn(
    tx,
    sql`INSERT INTO ${CUT} (kept, times) VALUES (${kept}, ${times}) ON CONFLICT (kept) DO UPDATE SET times = times + excluded.times`,
  );
  tell(tx, [...told], false);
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
    address: await addressOf(state, ctx, document, arrival),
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

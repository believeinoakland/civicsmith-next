// What was sent, what came back and what never came: what a member states of each, judged and recorded in the transaction
// given, and what is said of an entry once it stands. Recording what happened is refused for no fault of what happened,
// only for what can't be kept as it is given.
//
// How an action then stands, which sending a letter answers where none is named, and whether a document or an answer is
// there already are judged where they are written, by `slice/action-keeping`, whose codes these acts refuse by.

import { decimalText, parseDecimal } from "@civicsmith/found-calc";
import { bounds, isCalendarDate, type When } from "@civicsmith/found-civil-time";
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { parseActor, type Transaction } from "@civicsmith/kernel-store";
import { type EntryKept, entryOf, kindNow } from "@civicsmith/slice-action-keeping";
import { type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { isDocument } from "./basis.ts";
import { actingOnEntry } from "./linking.ts";
import { JOINING_PARSE } from "./parsing.ts";
import { acting, type State, today, writes } from "./state.ts";
import { accept, atField, type Field, lineOf, must, quotedOrNull, refuse, TEXT_MAX, wordingOf } from "./values.ts";

type ActRefused = NotASession | CapabilityMissing | C.ActionUnknown | PositionCode;
type Kept<P extends keyof EntryKept> = Exclude<EntryKept[P], null>;

// ---- the parts of a letter ----

/** When something happened, which no moment still to come is. One whose beginning is open or unknown is taken as it is. */
export function happenedAt(state: State, at: When, field: Field): Outcome<When, C.DayMalformed, OffendingItems> {
  const covers = bounds(at);
  if ("refused" in covers) return refuse("day_malformed", atField(field));
  return covers.earliest !== null && Date.parse(covers.earliest) > state.given.clock.now()
    ? refuse("day_malformed", atField(field))
    : accept(at);
}
function heldAs(
  state: State,
  ctx: CallContext,
  given: C.HeldAsAsked,
): Outcome<Kept<"held">, C.DocumentUnknown | C.TextMalformed, OffendingItems> {
  if ("document" in given)
    return isDocument(state, ctx, given.document)
      ? accept({ document: given.document as never })
      : refuse("document_unknown", atField("held", given.document));
  const account = wordingOf(given.account, "account", TEXT_MAX.long);
  return account.ok ? accept({ account: account.value }) : account;
}
/** The stage of a records request, which only such a request has. Where no profile says which stages its law has, none is
 *  refused. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
function stageRefused(state: State, held: C.ActionHeld, stage: string | null): boolean {
  if (stage === null) return false;
  const kind = kindNow(state.handle, held.kind);
  if (kind?.own !== "records_request") return true;
  return kind.stages !== null && !kind.stages.includes(stage);
}
/** The entry of the action that a letter names, of the kind it can name: one that stands. */
function namedIn(
  state: State,
  ctx: CallContext,
  held: C.ActionHeld,
  named: string,
  { field, may }: { readonly field: Field; readonly may: (entry: C.EntryShown) => boolean },
): Outcome<C.EntryShown, C.EntryUnknown, OffendingItems> {
  const one = entryOf(state.handle, ctx, named);
  return one.ok && one.value.action === held.action && one.value.stands && may(one.value)
    ? one
    : refuse("entry_unknown", atField(field, named));
}
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
function receiptOf(
  state: State,
  ctx: CallContext,
  given: C.ReceiptAsked,
): Outcome<Kept<"receipt">, C.DocumentUnknown | C.TextMalformed | C.DayMalformed, OffendingItems> {
  const at = happenedAt(state, given.at, "receipt");
  if (!at.ok) return at;
  const means = lineOf(given.means, "means", TEXT_MAX.name);
  if (!means.ok) return means;
  const on = quotedOrNull(given.on, "served_on", TEXT_MAX.name);
  if (!on.ok) return on;
  const held = heldAs(state, ctx, given.held);
  return held.ok ? accept({ at: at.value, how: given.how, means: means.value, on: on.value, held: held.value }) : held;
}
/** What a member says of something as pressure. */
// canon:nvz8ed — Pressure
export function pressureOf(
  given: C.PressureAsked | null,
): Outcome<EntryKept["pressure"], C.TextMalformed, OffendingItems> {
  if (given === null) return accept(null);
  const note = wordingOf(given.note, "note", TEXT_MAX.note);
  return note.ok ? accept({ kind: given.kind, note: note.value }) : note;
}
// canon:jz96b0 — Response
// canon:8ghvb1 — Undetermined is a first-class answer
function saidBy(
  state: State,
  ctx: CallContext,
  given: C.SaidByAsked,
): Outcome<Kept<"saidBy">, EntityUnknown | C.TextMalformed, OffendingItems> {
  if (given === "addressee") return accept(given);
  if ("other" in given) {
    const other = entityOf(state.given.entities, ctx, given.other);
    return other.ok ? accept({ other: other.value.id }) : refuse("entity_unknown", atField("said_by", given.other));
  }
  const why = wordingOf(given.undetermined, "why", TEXT_MAX.long);
  return why.ok ? accept({ undetermined: why.value }) : why;
}
/** What the office decided. Its status is a word of a profile, and its own words stand beside. */
function decidedOf(
  state: State,
  held: C.ActionHeld,
  given: C.DecidedAsked | null,
): Outcome<EntryKept["decided"], C.StatusUnknown | C.TextMalformed, OffendingItems> {
  if (given === null) return accept(null);
  const { status } = given;
  if (status !== null && !(kindNow(state.handle, held.kind)?.statuses ?? []).includes(status))
    return refuse("status_unknown", atField("status"));
  const officeSays = quotedOrNull(given.officeSays, "office_says", TEXT_MAX.note);
  if (!officeSays.ok) return officeSays;
  const exemptions = quotedOrNull(given.exemptions, "exemptions", TEXT_MAX.note);
  return exemptions.ok ? accept({ ...given, officeSays: officeSays.value, exemptions: exemptions.value }) : exemptions;
}
/** A fee as it was quoted: the amount in one spelling, and the currency in capitals. */
function feeOf(
  state: State,
  ctx: CallContext,
  held: C.ActionHeld,
  given: C.ReceivedAsked["fee"],
): Outcome<EntryKept["fee"], C.AmountMalformed | C.TextMalformed | C.EntryUnknown, OffendingItems> {
  if (given === null) return accept(null);
  const amount = parseDecimal(given.amount.trim());
  if (amount === null) return refuse("amount_malformed", atField("amount"));
  const currency = given.currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) return refuse("amount_malformed", atField("currency"));
  const basis = quotedOrNull(given.basis, "fee_basis", TEXT_MAX.note);
  if (!basis.ok) return basis;
  const revises =
    given.revises === null
      ? accept(null)
      : namedIn(state, ctx, held, given.revises, { field: "revises", may: (one) => one.fee !== null });
  if (!revises.ok) return revises;
  return accept({
    ...{ amount: decimalText(amount), currency, basis: basis.value },
    revises: revises.value?.entry ?? null,
  });
}

// ---- recording one ----

/** The parts an entry has none of, each of another kind of entry. */
const NONE = Object.freeze({
  ...{ by: null, held: null, note: null, stage: null, answers: null, spokenBy: null, receipt: null },
  ...{ saidBy: null, came: null, decided: null, fee: null, pressure: null },
} satisfies Partial<EntryKept>);
function recorded<K extends C.EntryHeld | C.EntryUnknown | C.NoReplyOwed | C.AnsweredAlready>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: C.ActionHeld,
  entry: EntryKept,
  may: readonly K[],
): Outcome<C.EntryShown, K, OffendingItems> {
  const done = writes(state, tx, ctx, held.action, { write: "entry", entry }, may);
  return done.ok ? accept(entryNow(state, ctx, done.value.entry ?? "")) : done;
}
/** An entry as the member who just wrote to it sees it. */
export const entryNow = (state: State, ctx: CallContext, entry: string): C.EntryShown =>
  must(entryOf(state.handle, ctx, entry), "an entry just written to");

/** Records that a member sent something. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:edrpre — Who does what in Action: the member, the assistant and the system
export function entryIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: C.SentAsked,
): Outcome<C.EntryShown, ArgumentsMalformed | ActRefused | C.TextMalformed | C.LetterRefused, OffendingItems> {
  const args = JOINING_PARSE.entryIn(given);
  if (!args.ok) return args;
  const states = args.value;
  const acted = acting(state, ctx, states.action);
  if (!acted.ok) return acted;
  const action = acted.value;
  const at = happenedAt(state, states.at, "at");
  if (!at.ok) return at;
  const by = lineOf(states.by, "by", TEXT_MAX.name);
  if (!by.ok) return by;
  const held = heldAs(state, ctx, states.held);
  if (!held.ok) return held;
  if (stageRefused(state, action, states.stage)) return refuse("stage_refused", atField("stage"));
  // canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
  const spoke = states.spokenBy === null ? null : parseActor(states.spokenBy);
  if (spoke !== null && !(spoke.ok && state.given.activeMember(spoke.value)))
    return refuse("contact_unknown", atField("spoken_by"));
  const answers =
    states.answers === null
      ? accept(null)
      : namedIn(state, ctx, action, states.answers, { field: "answers", may: (one) => one.is === "received" });
  if (!answers.ok) return answers;
  const receipt = states.receipt === null ? accept(null) : receiptOf(state, ctx, states.receipt);
  if (!receipt.ok) return receipt;
  return recorded(
    state,
    tx,
    ctx,
    action,
    {
      ...{ ...NONE, is: "sent", at: at.value, by: by.value, held: held.value, stage: states.stage },
      ...{ spokenBy: spoke?.value ?? null, answers: answers.value?.entry ?? null, receipt: receipt.value },
    },
    ["entry_held", "entry_unknown"],
  );
}

/** Records what came back. */
// canon:j7jxx2 — A response is recorded wherever it is found
// canon:zs5006 — The body's response is evidence, and the team's own act never is
// canon:mqv3vn — What the team chose changes only by a member's act
export function receivedIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: C.ReceivedAsked,
): Outcome<C.EntryShown, ArgumentsMalformed | ActRefused | C.TextMalformed | C.ReplyRefused, OffendingItems> {
  const args = JOINING_PARSE.receivedIn(given);
  if (!args.ok) return args;
  const states = args.value;
  const acted = acting(state, ctx, states.action);
  if (!acted.ok) return acted;
  const action = acted.value;
  const at = happenedAt(state, states.at, "at");
  if (!at.ok) return at;
  const by = saidBy(state, ctx, states.saidBy);
  if (!by.ok) return by;
  if (states.came === "found_elsewhere" && !("document" in states.held))
    return refuse("document_missing", atField("held"));
  const held = heldAs(state, ctx, states.held);
  if (!held.ok) return held;
  if (stageRefused(state, action, states.stage)) return refuse("stage_refused", atField("stage"));
  const answers =
    states.answers === null
      ? accept(null)
      : namedIn(state, ctx, action, states.answers, { field: "answers", may: (one) => one.is === "sent" });
  if (!answers.ok) return answers;
  const decided = decidedOf(state, action, states.decided);
  if (!decided.ok) return decided;
  const fee = feeOf(state, ctx, action, states.fee);
  if (!fee.ok) return fee;
  const pressure = pressureOf(states.pressure);
  if (!pressure.ok) return pressure;
  return recorded(
    state,
    tx,
    ctx,
    action,
    {
      ...{ ...NONE, is: "received", at: at.value, saidBy: by.value, came: states.came, held: held.value },
      ...{ stage: states.stage, answers: answers.value?.entry ?? null, decided: decided.value },
      ...{ fee: fee.value, pressure: pressure.value },
    },
    ["entry_held", "entry_unknown"],
  );
}

const zoneOf = (at: C.EntryShown["at"]): string | null => (typeof at === "string" ? null : at.zone);
/** Records that a sending got no reply, on a day of the team's. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
// canon:dsrz04 — A slow or unwelcome reply is not by itself an infraction; a missed date a rule sets may be determined noncompliant
export async function recordNoResponseRun(
  state: State,
  ctx: CallContext,
  given: { readonly action: string; readonly on: string; readonly to: string; readonly note: C.Wording | null },
): Promise<
  Outcome<
    { readonly entry: C.EntryShown },
    ActRefused | C.TextMalformed | C.EntryUnknown | C.NoReplyOwed | C.AnsweredAlready | C.DayMalformed,
    OffendingItems
  >
> {
  return state.transact(ctx, (tx) => {
    const held = acting(state, ctx, given.action);
    if (!held.ok) return held;
    const { last, zone } = today(state);
    if (!isCalendarDate(given.on) || given.on > last) return refuse("day_malformed", atField("day"));
    const note = given.note === null ? accept(null) : wordingOf(given.note, "note", TEXT_MAX.note);
    if (!note.ok) return note;
    const sending = namedIn(state, ctx, held.value, given.to, { field: "answers", may: (one) => one.is === "sent" });
    if (!sending.ok) return sending;
    // Where the profiles state no zone, the day is read where the sending's was.
    const at = { value: given.on, precision: "day", zone: zone ?? zoneOf(sending.value.at) ?? "UTC" } as const;
    const done = recorded(
      state,
      tx,
      ctx,
      held.value,
      { ...NONE, is: "no_response", at, note: note.value, answers: sending.value.entry },
      ["entry_unknown", "no_reply_owed", "answered_already"],
    );
    return done.ok ? accept({ entry: done.value }) : done;
  });
}

// ---- of one that stands ----

// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export async function recordReceiptRun(
  state: State,
  ctx: CallContext,
  given: { readonly entry: string; readonly receipt: C.ReceiptAsked },
): Promise<
  Outcome<
    { readonly entry: C.EntryShown },
    ActRefused | C.TextMalformed | C.EntryUnknown | C.DocumentUnknown | C.DayMalformed,
    OffendingItems
  >
> {
  return state.transact(ctx, (tx) => {
    const at = actingOnEntry(state, ctx, given.entry);
    if (!at.ok) return at;
    const { held, entry } = at.value;
    const receipt = receiptOf(state, ctx, given.receipt);
    if (!receipt.ok) return receipt;
    const write = { write: "receipt", entry: entry.entry, receipt: receipt.value } as const;
    const done = writes(state, tx, ctx, held.action, write, ["entry_unknown"]);
    return done.ok ? accept({ entry: entryNow(state, ctx, entry.entry) }) : done;
  });
}

/** Marks an entry as recorded by mistake. What follows for a step it was tied to is the consumer's to do, which is woken. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function takeBackEntryRun(
  state: State,
  ctx: CallContext,
  given: { readonly entry: string; readonly reason: C.Wording },
): Promise<Outcome<{ readonly entry: C.EntryShown }, ActRefused | C.TextMalformed | C.EntryUnknown, OffendingItems>> {
  const done = state.transact(
    ctx,
    (tx): Outcome<{ readonly entry: C.EntryShown }, ActRefused | C.TextMalformed | C.EntryUnknown, OffendingItems> => {
      const at = actingOnEntry(state, ctx, given.entry);
      if (!at.ok) return at;
      const { held, entry } = at.value;
      const why = wordingOf(given.reason, "reason", TEXT_MAX.long);
      if (!why.ok) return why;
      const write = { write: "take_back", entry: entry.entry, why: why.value } as const;
      const written = writes(state, tx, ctx, held.action, write, ["entry_unknown"]);
      return written.ok ? accept({ entry: entryNow(state, ctx, entry.entry) }) : written;
    },
  );
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

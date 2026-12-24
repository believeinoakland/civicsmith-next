// Recording what was sent, what came back and what never came. Nothing is refused for what it was: only for what can't
// be told of it.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type SqlValue, sql, type Transaction } from "@civicsmith/kernel-store";
import { recordProduct } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { ActionActId, EntryId, EntryShown } from "../contract.ts";
import { type ActRefused, act, actedOn, actOn, type Barred } from "./acting.ts";
import type { Action } from "./action.ts";
import { partyJudged } from "./basis.ts";
import { moveBy } from "./changing.ts";
import { clockJudged, keepClock } from "./clocks.ts";
import { type Entry, entriesOf, entryHeld, entrySeen, entryShown, type Fee, type Quoted, quotedOf } from "./entry.ts";
import { responseOf } from "./feeds.ts";
import { ENTRY_ID } from "./ids.ts";
import { hasStage } from "./laws.ts";
import { ACTION_TEXT_MAX } from "./limits.ts";
import { keepMark, pressureJudged } from "./marks.ts";
import { type Answer, accept, type Judged, must, refuse, refuseOf } from "./outcome.ts";
import { isStatus, RECORDS_REQUEST } from "./profile.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, runIn } from "./state.ts";
import { ENTRY, QUOTED, RECEIPT } from "./tables.ts";
import { idOf, lineOf, plain, textOrLeft } from "./values.ts";
import { asDay, edgesOf, figureOf, isDayPast, pastGiven } from "./when.ts";
import { judged, judgedOrNone, keepText, nameOf, type Text } from "./words.ts";
import { actionNow, keepAct, newAct } from "./write.ts";

export type HeldJudged = { readonly document: string | null; readonly account: Text | null };
/** What something is held as, judged: a document the call sees, captured before; or the member's own account. */
// canon:j7jxx2 — A response is recorded wherever it is found
export function heldJudged(eyes: Eyes, held: C.HeldAsAsked): Judged<HeldJudged, C.DocumentUnknown | C.TextMalformed> {
  if ("document" in held)
    return eyes.document(held.document) === null
      ? refuseOf("document_unknown", [held.document])
      : accept({ document: held.document, account: null });
  const account = judged(held.account, ACTION_TEXT_MAX.long);
  return account.ok ? accept({ document: null, account: account.value }) : account;
}
export function keepAccount(tx: Transaction, bundle: string | null, act: ActionActId, { account }: HeldJudged): 0 | 1 {
  if (account === null) return 0;
  keepText(tx, bundle, act, "account", account);
  return 1;
}

/** The entry of an action that holds a document already, which another would double. */
function heldTwice(state: ActionState, action: string, document: string | null): Judged<true, C.EntryHeld> {
  const row =
    document === null
      ? null
      : state.row(
          sql`SELECT entry FROM ${ENTRY} WHERE action = ${action} AND document = ${document} AND taken_at IS NULL LIMIT 1`,
        );
  return row === null ? accept(true) : refuseOf("entry_held", [String(row.entry)]);
}
/** Whether an entry named beside another stands on the same action. */
const standsOn = (state: ActionState, action: string, entry: string): Entry | null => {
  const held = entryHeld(state, entry);
  return held !== null && held.action === action && held.taken === null ? held : null;
};
const lastSent = (state: ActionState, action: string): EntryId | null =>
  entriesOf(state, action)
    .filter(({ is, taken }) => is === "sent" && taken === null)
    .at(-1)?.id ?? null;

// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
const stageRefused = (state: ActionState, action: Action, stage: string | null): C.StageRefused | null =>
  stage !== null && (action.kind !== RECORDS_REQUEST || hasStage(state, action.id, stage) === false)
    ? "stage_refused"
    : null;

type Received = {
  readonly at: string;
  readonly how: "received" | "served";
  readonly quoted: Quoted;
  readonly held: HeldJudged;
};
function receiptJudged(
  eyes: Eyes,
  { at, how, means, on, held }: C.ReceiptAsked,
): Judged<Received, C.DayMalformed | C.TextMalformed | C.DocumentUnknown> {
  const when = pastGiven(eyes.state, at);
  if (when === null) return refuse("day_malformed");
  const by = lineOf(means, ACTION_TEXT_MAX.name);
  const whom = on === null ? null : nameOf(eyes.state, on, ACTION_TEXT_MAX.name);
  if (by === null || (on !== null && whom === null)) return refuse("text_malformed");
  const read = heldJudged(eyes, held);
  if (!read.ok) return read;
  return accept({
    at: canonicalJson(plain(when)),
    how,
    quoted: { receiptMeans: by, receiptOn: whom },
    held: read.value,
  });
}
function keepReceipt(tx: Transaction, action: Action, entry: string, act: ActionActId, { at, how, held }: Received) {
  const account = keepAccount(tx, action.id, act, held);
  runIn(
    tx,
    sql`INSERT INTO ${RECEIPT} (entry, action, act, at, how, document, account) VALUES (${entry}, ${action.id}, ${act}, ${at}, ${how}, ${held.document}, ${account})`,
  );
}
const keepQuoted = (tx: Transaction, { id }: Action, entry: string, quoted: Quoted): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${QUOTED} (entry, action, words) VALUES (${entry}, ${id}, ${canonicalJson(plain(quoted))}) ON CONFLICT (entry) DO UPDATE SET words = excluded.words`,
  );

type NewEntry = {
  readonly is: C.EntryIs;
  readonly at: string;
  readonly atMs: number;
  readonly held: HeldJudged;
  readonly note?: Text | null;
  readonly quoted: Quoted;
  readonly also: Readonly<Record<string, SqlValue>>;
};
/** Writes an entry under an act of its own, and answers both. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
function keepEntry(
  { state, ctx }: Eyes,
  tx: Transaction,
  action: Action,
  { is, at, atMs, held, note = null, quoted, also }: NewEntry,
): { readonly id: EntryId; readonly act: ActionActId; readonly now: Instant } {
  const now = state.instant();
  const id: EntryId = must(allocateId(tx, ENTRY_ID, Number(now.slice(0, 4)), null), "an entry's id");
  const kept = newAct(state);
  const account = keepAccount(tx, action.id, kept, held);
  if (note !== null) keepText(tx, action.id, kept, "note", note);
  const {
    stage = null,
    answers = null,
    spoken_by = null,
    said_by = null,
    said_entity = null,
    came = null,
    outcome = null,
    status = null,
    none_exists = 0,
    fee = null,
    tie = 0,
  } = also;
  runIn(
    tx,
    sql`INSERT INTO ${ENTRY} (entry, action, act, is_what, at, at_ms, document, account, noted, stage, answers, spoken_by, said_by, said_entity, came, outcome, status, none_exists, fee, expunged, tie, by_actor, recorded_at) VALUES (${id}, ${action.id}, ${kept}, ${is}, ${at}, ${atMs}, ${held.document}, ${account}, ${note === null ? 0 : 1}, ${stage}, ${answers}, ${spoken_by}, ${said_by}, ${said_entity}, ${came}, ${outcome}, ${status}, ${none_exists}, ${fee}, 0, ${tie}, ${ctx.caller}, ${now})`,
  );
  if (Object.values(quoted).some((words) => words != null)) keepQuoted(tx, action, id, quoted);
  const part = note !== null ? "note" : account === 1 ? "account" : null;
  keepAct(state, tx, action, { did: "recorded", act: kept, by: ctx.caller, at: now, part, on: id, entry: id });
  return { id, act: kept, now };
}

/** Puts the date the next stage is due by on the entry just written. */
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
function keepNext(
  eyes: Eyes,
  tx: Transaction,
  action: Action,
  entry: EntryId,
  next: C.ClockAsked | null,
): Judged<true, C.ClockRefused | C.TextMalformed> {
  if (next === null) return accept(true);
  // A date the entry itself states can't name it before it is written.
  const { basis } = next;
  const own = (basis as { said?: unknown } | null)?.said === "" ? { ...(basis as object), said: entry } : basis;
  const read = clockJudged(eyes, action, entry, { ...next, basis: own });
  if (!read.ok) return read;
  keepClock(eyes, tx, action, entry, read.value);
  return accept(true);
}

type SentRefused = Exclude<ActRefused, "arguments_malformed"> | C.SentRefused;

// canon:1j8n2m — A records request and its reply are one round trip
// canon:59z3wa — An action's states
export function recordSentIn(eyes: Eyes, tx: Transaction, asked: C.SentAsked): Judged<EntryId, SentRefused> {
  const { state, ctx } = eyes;
  const acted = actedOn(eyes, asked.action);
  if (!acted.ok) return acted;
  const action = acted.value;
  const at = pastGiven(state, asked.at);
  if (at === null) return refuse("day_malformed");
  const means = lineOf(asked.by, ACTION_TEXT_MAX.name);
  if (means === null) return refuse("text_malformed");
  const held = heldJudged(eyes, asked.held);
  if (!held.ok) return held;
  const twice = heldTwice(state, action.id, held.value.document);
  if (!twice.ok) return twice;
  const staged = stageRefused(state, action, asked.stage);
  if (staged !== null) return refuse(staged);
  // canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
  if (asked.spokenBy !== null && !state.given.activeMember(asked.spokenBy as Actor)) return refuse("contact_unknown");
  if (asked.answers !== null && standsOn(state, action.id, asked.answers) === null)
    return refuseOf("entry_unknown", [asked.answers]);
  const receipt = asked.receipt === null ? null : receiptJudged(eyes, asked.receipt);
  if (receipt !== null && !receipt.ok) return receipt;
  const { id } = keepEntry(eyes, tx, action, {
    is: "sent",
    at: canonicalJson(plain(at)),
    atMs: figureOf(at),
    held: held.value,
    quoted: { means, ...receipt?.value.quoted },
    also: { stage: asked.stage, answers: asked.answers, spoken_by: asked.spokenBy },
  });
  if (receipt !== null) {
    const received = newAct(state);
    keepReceipt(tx, action, id, received, receipt.value);
    keepAct(state, tx, action, {
      did: "receipt_recorded",
      act: received,
      by: ctx.caller,
      part: receipt.value.held.account === null ? null : "account",
      on: id,
      entry: id,
    });
  }
  const next = keepNext(eyes, tx, action, id, asked.next);
  if (!next.ok) return next;
  if (action.replyOwed === true && (action.state === "planned" || action.state === "active"))
    moveBy(state, tx, ctx, action, "awaiting");
  else if (action.state === "planned") moveBy(state, tx, ctx, action, "active");
  return accept(id);
}

const entryAnswered = (state: ActionState, ctx: CallContext, id: string): { readonly entry: EntryShown } => {
  const eyes = new Eyes(state, ctx);
  const seen = entrySeen(eyes, id);
  if (seen === null) throw new TypeError("action: an entry just written is not held");
  return { entry: entryShown(new Sight(eyes, seen.action.project), seen.entry) };
};

export async function sentRun(
  state: ActionState,
  ctx: CallContext,
  args: C.SentAsked,
): Answer<{ readonly entry: EntryShown }, SentRefused> {
  const done = await act(state, ctx, (tx, eyes) => recordSentIn(eyes, tx, args));
  return done.ok ? accept(entryAnswered(state, ctx, done.value)) : done;
}

// ---- what came back ----

type ReceivedRefused =
  | Exclude<ActRefused, "arguments_malformed">
  | C.DocumentUnknown
  | C.DocumentMissing
  | C.EntryHeld
  | C.StageRefused
  | C.StatusUnknown
  | C.AmountMalformed
  | C.DayMalformed
  | C.ClockRefused;

/** The office's words for how it decided, judged. */
function decidedJudged(
  state: ActionState,
  action: Action,
  decided: C.DecidedAsked,
): Judged<Quoted, C.TextMalformed | C.StatusUnknown> {
  const officeSays = textOrLeft(decided.officeSays, ACTION_TEXT_MAX.note);
  const exemptions = textOrLeft(decided.exemptions, ACTION_TEXT_MAX.long);
  if (officeSays === undefined || exemptions === undefined) return refuse("text_malformed");
  if (decided.status !== null && !isStatus(state, action.kind, decided.status)) return refuse("status_unknown");
  return accept({ officeSays, exemptions });
}

function feeJudged(
  state: ActionState,
  action: Action,
  fee: NonNullable<C.ReceivedAsked["fee"]>,
): Judged<{ readonly fee: Fee; readonly basis: string | null }, C.AmountMalformed | C.TextMalformed | C.EntryUnknown> {
  const { amount, currency, revises } = fee;
  if (!/^\d{1,20}(?:\.\d{1,10})?$/.test(amount) || !/^[A-Z]{3}$/.test(currency)) return refuse("amount_malformed");
  const basis = textOrLeft(fee.basis, ACTION_TEXT_MAX.note);
  if (basis === undefined) return refuse("text_malformed");
  if (revises !== null && standsOn(state, action.id, revises)?.fee == null) return refuseOf("entry_unknown", [revises]);
  return accept({ fee: { amount, currency, revises: revises as EntryId | null }, basis });
}

// canon:zs5006 — The body's response is evidence, and the team's own act never is
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
function receivedIn(eyes: Eyes, tx: Transaction, asked: C.ReceivedAsked): Judged<EntryId, ReceivedRefused> {
  const { state, ctx } = eyes;
  const acted = actedOn(eyes, asked.action);
  if (!acted.ok) return acted;
  const action = acted.value;
  const at = pastGiven(state, asked.at);
  if (at === null) return refuse("day_malformed");
  if (asked.came === "found_elsewhere" && !("document" in asked.held)) return refuse("document_missing");
  const held = heldJudged(eyes, asked.held);
  if (!held.ok) return held;
  const twice = heldTwice(state, action.id, held.value.document);
  if (!twice.ok) return twice;
  const { saidBy } = asked;
  const other = saidBy !== "addressee" && "other" in saidBy ? saidBy.other : null;
  if (other !== null && !partyKnown(eyes, other)) return refuseOf("entity_unknown", [other]);
  const speaker =
    saidBy !== "addressee" && "undetermined" in saidBy ? judged(saidBy.undetermined, ACTION_TEXT_MAX.note) : null;
  if (speaker !== null && !speaker.ok) return speaker;
  if (asked.answers !== null && standsOn(state, action.id, asked.answers) === null)
    return refuseOf("entry_unknown", [asked.answers]);
  const staged = stageRefused(state, action, asked.stage);
  if (staged !== null) return refuse(staged);
  const decided = asked.decided === null ? null : decidedJudged(state, action, asked.decided);
  if (decided !== null && !decided.ok) return decided;
  const fee = asked.fee === null ? null : feeJudged(state, action, asked.fee);
  if (fee !== null && !fee.ok) return fee;
  const pressure = asked.pressure === null ? null : pressureJudged(asked.pressure);
  if (pressure !== null && !pressure.ok) return pressure;

  const {
    id,
    act: kept,
    now,
  } = keepEntry(eyes, tx, action, {
    is: "received",
    at: canonicalJson(plain(at)),
    atMs: figureOf(at),
    held: held.value,
    quoted: { ...decided?.value, feeBasis: fee?.value.basis ?? null },
    also: {
      stage: asked.stage,
      answers: asked.answers ?? lastSent(state, action.id),
      said_by: saidBy === "addressee" ? saidBy : other === null ? "undetermined" : "other",
      said_entity: other,
      came: asked.came,
      outcome: asked.decided?.outcome ?? null,
      status: asked.decided?.status ?? null,
      none_exists: asked.decided?.noneExists === true ? 1 : 0,
      fee: fee === null ? null : canonicalJson(plain(fee.value.fee)),
      // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
      tie: action.step !== null && held.value.document !== null ? 1 : 0,
    },
  });
  if (speaker !== null) keepText(tx, action.id, kept, "speaker", speaker.value);
  if (asked.pressure !== null && pressure !== null) {
    const marked = newAct(state);
    const mark = { came: id, bundle: action.id, act: marked, by: ctx.caller, at: now };
    keepMark(tx, mark, { kind: asked.pressure.kind, note: pressure.value });
    keepAct(state, tx, action, {
      did: "pressure_marked",
      act: marked,
      by: ctx.caller,
      part: "pressure",
      on: id,
      entry: id,
    });
  }
  const next = keepNext(eyes, tx, action, id, asked.next);
  if (!next.ok) return next;
  if (saidBy === "addressee" && action.state === "awaiting") moveBy(state, tx, ctx, action, "active");
  return accept(id);
}
const partyKnown = (eyes: Eyes, id: string): boolean => {
  const read = partyJudged(eyes, id, false);
  return read.ok || read.code === "addressee_refused";
};

// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export async function receivedRun(
  state: ActionState,
  ctx: CallContext,
  args: C.ReceivedAsked,
): Answer<{ readonly entry: EntryShown }, ReceivedRefused> {
  const done = await act(state, ctx, (tx, eyes) => receivedIn(eyes, tx, args));
  if (!done.ok) return done;
  const entry = entryHeld(state, done.value);
  if (entry !== null) await tieToStep(state, ctx, entry).catch(() => false);
  const reply = responseOf(state, done.value);
  if (reply !== null && state.follower !== null)
    try {
      await state.follower(ctx, reply);
    } catch {
      // The reply stands whatever comes of it, and the follower's own package tells the member.
    }
  return accept(entryAnswered(state, ctx, done.value));
}

/** Ties what came back to the step the request was started for, again until the step's package answers. */
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export async function tieToStep(state: ActionState, ctx: CallContext, entry: Entry): Promise<boolean> {
  const { step } = actionNow(state, entry.action);
  if (step !== null && entry.document !== null && entry.taken === null)
    await recordProduct(state.given.steps, ctx, step as Id<string>, { record: idOf(entry.document) });
  state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${ENTRY} SET tie = 0 WHERE entry = ${entry.id}`));
  return true;
}

// ---- silence, receipts, and what was recorded by mistake ----

// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
// canon:dsrz04 — A slow or unwelcome reply is not by itself an infraction; a missed date a rule sets may be determined noncompliant
export async function noResponseRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly on: string; readonly to: string; readonly note: C.Wording | null },
): Answer<{ readonly entry: EntryShown }, ActRefused | C.EntryUnknown | C.NoReplyOwed | C.DayMalformed> {
  type Codes = C.EntryUnknown | C.NoReplyOwed | C.DayMalformed | C.TextMalformed;
  const done = await actOn(state, ctx, args.action, (tx, action, eyes): Judged<EntryId, Codes> => {
    if (action.replyOwed !== true) return refuse("no_reply_owed");
    if (standsOn(state, action.id, args.to)?.is !== "sent") return refuseOf("entry_unknown", [args.to]);
    if (!isDayPast(state, args.on)) return refuse("day_malformed");
    const note = judgedOrNone(args.note, ACTION_TEXT_MAX.note);
    if (!note.ok) return note;
    const { id } = keepEntry(eyes, tx, action, {
      is: "no_response",
      at: canonicalJson(plain(asDay(state, args.on))),
      // It stands after whatever else that day brought.
      atMs: Date.parse(edgesOf(state, args.on).to) - 1,
      held: { document: null, account: null },
      note: note.value,
      quoted: {},
      also: { answers: args.to },
    });
    return accept(id);
  });
  return done.ok ? accept(entryAnswered(state, ctx, done.value)) : done;
}

/** Runs an act on an entry of the correspondence that the caller may see, which stands. */
export async function actOnEntry<T, X extends string>(
  state: ActionState,
  ctx: CallContext,
  id: string,
  work: (tx: Transaction, entry: Entry, action: Action, eyes: Eyes) => Judged<T, X>,
): Answer<{ readonly entry: EntryShown }, Barred | X | C.EntryUnknown> {
  const done = await act(state, ctx, (tx, eyes): Judged<T, Barred | X | C.EntryUnknown> => {
    const barred = actedOn(eyes, null);
    if (!barred.ok && barred.code !== "action_unknown") return barred;
    const seen = entrySeen(eyes, id);
    if (seen === null) return refuseOf("entry_unknown", [id]);
    const acted = actedOn(eyes, seen.action.id);
    if (!acted.ok) return acted;
    if (seen.entry.taken !== null) return refuseOf("entry_unknown", [id]);
    return work(tx, seen.entry, seen.action, eyes);
  });
  return done.ok ? accept(entryAnswered(state, ctx, id)) : done;
}
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const receiptRun = (
  state: ActionState,
  ctx: CallContext,
  args: { readonly entry: string; readonly receipt: C.ReceiptAsked },
): Answer<{ readonly entry: EntryShown }, ActRefused | C.EntryUnknown | C.DocumentUnknown | C.DayMalformed> =>
  actOnEntry(state, ctx, args.entry, (tx, entry, action, eyes) => {
    if (entry.is !== "sent") return refuseOf("entry_unknown", [entry.id]);
    const receipt = receiptJudged(eyes, args.receipt);
    if (!receipt.ok) return receipt;
    const kept = newAct(state);
    keepReceipt(tx, action, entry.id, kept, receipt.value);
    if (!entry.expunged) keepQuoted(tx, action, entry.id, { ...quotedOf(state, entry.id), ...receipt.value.quoted });
    const part = receipt.value.held.account === null ? null : "account";
    keepAct(state, tx, action, {
      did: "receipt_recorded",
      act: kept,
      by: ctx.caller,
      part,
      on: entry.id,
      entry: entry.id,
    });
    return accept(true);
  });

/** Where the entries left put an action that has not ended. */
// canon:59z3wa — An action's states
function putBy(state: ActionState, action: Action): C.ActionState {
  let at: C.ActionState = "planned";
  const standing = entriesOf(state, action.id).filter(({ taken }) => taken === null);
  for (const { is, saidBy } of standing.sort((a, b) => a.n - b.n)) {
    if (is === "sent") at = action.replyOwed === true ? "awaiting" : at === "planned" ? "active" : at;
    else if (is === "received" && saidBy === "addressee" && at === "awaiting") at = "active";
  }
  return at;
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const takeBackRun = (
  state: ActionState,
  ctx: CallContext,
  args: { readonly entry: string; readonly reason: C.Wording },
): Answer<{ readonly entry: EntryShown }, ActRefused | C.EntryUnknown> =>
  actOnEntry(state, ctx, args.entry, (tx, entry, action) => {
    const why = judged(args.reason, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    const kept = newAct(state);
    keepText(tx, action.id, kept, "reason", why.value);
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET taken_by = ${ctx.caller}, taken_at = ${state.instant()}, taken_act = ${kept}, tie = 0 WHERE entry = ${entry.id}`,
    );
    keepAct(state, tx, action, {
      did: "taken_back",
      act: kept,
      by: ctx.caller,
      part: "reason",
      on: entry.id,
      entry: entry.id,
    });
    if (action.state !== "resolved" && action.state !== "abandoned") {
      const to = putBy(state, action);
      // A silence taken back moves nothing by itself.
      if (to === "planned" || entry.is !== "no_response") moveBy(state, tx, ctx, action, to);
    }
    return accept(true);
  });

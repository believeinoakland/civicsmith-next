// The acts by which a member says what a document states of an office's act, or that it states nothing, and takes either
// back. What an act rests on is asked before it writes, and judged again in the transaction, so that of two members who
// state the same at once it is held once.
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, type Row, type SqlValue, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DocumentNotInUse } from "@civicsmith/substrate-entities";
import { eventDocuments, eventKnownAs } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { cited, notInUse } from "./citing.ts";
import { parseState, parseStateNone, parseWithdraw, SAID_ID } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isShown, rowsOf, saidFrom, sightOf } from "./reading.ts";
import { actAsked, canonical, type Given, givenFrom, memberReason, oneOf, PARTS, TERMS, text } from "./shapes.ts";
import { type ActsState, isMember, runIn } from "./state.ts";
import { SAID } from "./tables.ts";
import { type Act, actsThere, isThere } from "./there.ts";
import { type Taking, takeUp } from "./uptake.ts";

/** Why a part can't be stated of an act, or `null`: an occurrence takes a reason alone, and a waiver alone has terms. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
export function partBarred({ held, kind }: Act, part: C.ActPart): C.PartNotOfOccurrence | C.NotAWaiver | null {
  if (part !== "reason" && "obligation" in held) return "part_not_of_occurrence";
  return TERMS.has(part) && kind !== "waiver" ? "not_a_waiver" : null;
}

/** The standing rows of a part of an act that were read in one document, as the call sees them. */
function saidThere(state: ActsState, ctx: CallContext, act: Act, part: C.ActPart, document: string): readonly Row[] {
  const sight = sightOf(state, ctx);
  return rowsOf(state, [act])(act).filter(
    (row) =>
      row.part === part && row.document === document && row.withdrawn_at === null && isShown(sight, row, act.held),
  );
}

/** What a row says beside its act, and who says it when. */
type Saying = Pick<Row, "part" | "says" | "document"> & Partial<Record<Beside, SqlValue>>;
type Beside = "words" | "cites" | "unchecked" | "in_text" | "said_by" | "decided" | "until_day" | "proposal";

/** Writes a row said of an act, by the caller and now, of its event by the id they know it by, so that what they said is
 *  theirs still once two events that were joined are parted; and answers it as it is held. */
function write(state: ActsState, tx: Transaction, ctx: CallContext, act: Act, saying: Saying): Row {
  const { held } = act;
  const id = must(allocateId(tx, SAID_ID, state.year(), null), "a statement's id");
  const [office, obligation, occurrence] =
    "office" in held ? [held.office, null, null] : [null, held.obligation, held.occurrence];
  const of = "office" in held ? held.event : held.startedBy;
  const event = of === null ? null : eventKnownAs(state.given.time, ctx, of);
  const at = state.nowOf(text(saying.document));
  const beside = (name: Beside): SqlValue => saying[name] ?? null;
  runIn(
    tx,
    sql`INSERT INTO ${SAID} (id, event, office, obligation, occurrence, part, says, document, words, cites, unchecked, in_text, said_by, decided, until_day, proposal, by, at) VALUES (${id}, ${event}, ${office}, ${obligation}, ${occurrence}, ${saying.part}, ${saying.says}, ${saying.document}, ${beside("words")}, ${beside("cites")}, ${beside("unchecked")}, ${beside("in_text")}, ${beside("said_by")}, ${beside("decided")}, ${beside("until_day")}, ${beside("proposal")}, ${ctx.caller}, ${at})`,
  );
  const written = rowsOf(state, [act])(act).find((one) => one.id === id);
  if (written === undefined) throw new TypeError("office-acts: what was just said is not read back");
  return written;
}

/** Holds a statement as the caller's own, and, where it takes a proposal up, the proposal as taken. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export async function stated(
  state: ActsState,
  ctx: CallContext,
  given: Given,
  taking: Taking | null,
): Promise<Outcome<C.Statement, C.StatementRefused | C.ProposalUnknown, OffendingItems>> {
  const { says, said, words, cites } = given;
  const { document } = cites;
  for (;;) {
    const judged = await cited(state, ctx, given);
    // A member's words are taken whether or not the text holds them, so neither refusal of a machine's arises.
    if (!judged.ok) return judged as Refused<C.StatementRefused, OffendingItems>;
    const act = await actsThere(state, ctx)(given.act);
    if (typeof act === "string") return refuse(act);
    const barred = partBarred(act, says.part);
    if (barred !== null) return refuse(barred);
    const { bound, inText, isOfNow } = judged.value;
    if (!isOfNow()) continue;
    return state.transact<C.Statement, C.StatementRefused | C.ProposalUnknown, OffendingItems>(ctx, (tx) => {
      const decided = says.part === "decision" ? says.decided : null;
      const until = says.part === "expiry" && says.on !== null ? canonical(says.on) : null;
      const same = saidThere(state, ctx, act, says.part, document).find(
        (row) => row.says === "stated" && row.words === words && row.decided === decided && row.until_day === until,
      );
      if (same !== undefined) return refuse("already_said", { items: [same.id as Id<string>] });
      const row = write(state, tx, ctx, act, {
        part: says.part,
        says: "stated",
        document,
        words,
        cites: canonical(cites),
        said_by: said,
        decided,
        until_day: until,
        unchecked: bound === null ? null : canonical(bound),
        in_text: inText === null ? null : Number(inText),
        proposal: taking?.id ?? null,
      });
      if (taking !== null && !takeUp(state, tx, ctx, taking, text(row.id))) return refuse("proposal_unknown");
      return accept(saidFrom(ctx, sightOf(state, ctx), act.held, row) as C.Statement);
    });
  }
}

export async function stateRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Promise<Outcome<C.Statement, "arguments_malformed" | C.StatementRefused, OffendingItems>> {
  const args = parseState(input);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const given = givenFrom(args.value);
  if (!given.ok) return given;
  return stated(state, ctx, given.value, null) as ReturnType<typeof stateRun>;
}

// canon:g666ab — The machine never names an unstated reason
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
export async function stateNoneRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Promise<
  Outcome<
    C.NoneStated,
    | ("arguments_malformed" | "vocabulary_unknown" | "not_a_member" | C.ActUnknown | C.ActUnread)
    | (C.PartNotOfOccurrence | C.NotAWaiver | C.AlreadySaid | C.StatedThere)
    | (DocumentNotInUse | C.DocumentUnknown | C.NotOfTheAct),
    OffendingItems
  >
> {
  const args = parseStateNone(input);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { document } = args.value;
  const asked = actAsked(args.value.act);
  if (asked === null) return refuse("arguments_malformed");
  const part = oneOf(PARTS, "part", args.value.part);
  if (!part.ok) return part;
  const act = await actsThere(state, ctx)(asked);
  if (typeof act === "string") return refuse(act);
  const barred = partBarred(act, part.value);
  if (barred !== null) return refuse(barred);
  if (state.document(ctx, document) === null) return refuse("document_unknown");
  const held = notInUse(state, ctx, document);
  if (held !== null) return held;
  // What set an occurrence off isn't what the office did about it, so of one the document alone vouches for itself.
  if ("office" in act.held) {
    const attesting = eventDocuments(state.given.time, ctx, act.held.event);
    if (!attesting.ok || !attesting.value.some((one) => one === document)) return refuse("not_of_the_act");
  }
  return state.transact<C.NoneStated, C.AlreadySaid | C.StatedThere, OffendingItems>(ctx, (tx) => {
    const there = saidThere(state, ctx, act, part.value, document);
    const statements = there.filter((row) => row.says === "stated").map((row) => row.id as Id<string>);
    if (statements.length > 0) return refuse("stated_there", { items: statements });
    if (there[0] !== undefined) return refuse("already_said", { items: [there[0].id as Id<string>] });
    const row = write(state, tx, ctx, act, { part: part.value, says: "none", document });
    return accept(saidFrom(ctx, sightOf(state, ctx), act.held, row) as C.NoneStated);
  });
}

/** The act that a row was said of, as it was held then. */
const heldOf = (row: Row): C.ActHeld =>
  (row.obligation === null
    ? { event: row.event, office: row.office }
    : { obligation: row.obligation, occurrence: row.occurrence, startedBy: row.event }) as C.ActHeld;

export async function withdrawRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Promise<
  Outcome<
    { readonly statement: C.StatementId; readonly withdrawn: C.Withdrawal },
    "arguments_malformed" | "text_malformed" | "not_a_member" | C.StatementUnknown | C.StatementWithdrawn,
    OffendingItems
  >
> {
  const args = parseWithdraw(input);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (!reason.ok) return reason;
  const statement = args.value.statement as C.StatementId;
  const find = () => state.rows(sql`SELECT * FROM ${SAID} WHERE id = ${statement}`)[0];
  const held = find();
  const act = held === undefined ? null : await isThere(state, ctx, heldOf(held));
  if (act === null) return refuse("statement_unknown");
  return state.transact<
    { readonly statement: C.StatementId; readonly withdrawn: C.Withdrawal },
    C.StatementUnknown | C.StatementWithdrawn,
    OffendingItems
  >(ctx, (tx) => {
    const row = find();
    if (row === undefined || !isShown(sightOf(state, ctx), row, act.held)) return refuse("statement_unknown");
    if (row.withdrawn_at !== null) return refuse("statement_withdrawn");
    const withdrawn: C.Withdrawal = { by: ctx.caller, at: state.now(), reason: reason.value };
    runIn(
      tx,
      sql`UPDATE ${SAID} SET withdrawn_by = ${withdrawn.by}, withdrawn_at = ${withdrawn.at}, withdrawn_reason = ${withdrawn.reason} WHERE id = ${statement}`,
    );
    return accept({ statement, withdrawn });
  });
}

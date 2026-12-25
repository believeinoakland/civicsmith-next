// The kind `answer`: what a source answers by their secret waits here, and `intake/sources` alone says what it means.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AnswerGiven,
  AnswerHeld,
  AnswerHold,
  BoundReached,
  ConsentTo,
  Inbox,
  InboxKindTaken,
  ItemStanding,
  SourceAnswer,
  SourceId,
} from "../contract.ts";
import { ANSWER_BOUNDS, newItem } from "./arriving.ts";
import { countIn, countingOf } from "./bounds.ts";
import { sayChanged } from "./feed.ts";
import { handle } from "./inbox.ts";
import { accept, refuse } from "./outcome.ts";
import { joinAsOne } from "./senders.ts";
import { type AnswerSeen, InboxState, idOf, runIn } from "./state.ts";
import { ITEM } from "./tables.ts";
import { json, textOrNull, written } from "./values.ts";

/** The hold on the kind. */
class Answers {
  readonly state: InboxState;
  constructor(state: InboxState) {
    this.state = state;
  }
}

function stateOf(hold: AnswerHold): InboxState {
  const given: object = hold;
  if (!(given instanceof Answers)) throw new TypeError("inbox: the hold was not made by bindAnswers");
  return given.state;
}

// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
export function bindAnswers(inbox: Inbox, seen: AnswerSeen): Outcome<AnswerHold, InboxKindTaken> {
  const state = InboxState.of(inbox);
  if (state.answerSeen !== null) return refuse("inbox_kind_taken");
  state.answerSeen = seen;
  const hold: object = Object.freeze(new Answers(state));
  return accept(hold as AnswerHold);
}

/** One spelling for one thing answered about, by which a repeated answer is known. */
export function spelled(to: ConsentTo | "everything"): string {
  if (to === "everything") return written(to);
  if ("confirm" in to) return written({ confirm: to.confirm });
  const detail = to.detail === "pseudonym" ? to.detail : { entry: to.detail.entry };
  return written({ detail, audience: to.audience });
}

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export function takeAnswer(
  hold: AnswerHold,
  ctx: CallContext,
  given: readonly AnswerGiven[],
  presented: readonly SourceId[] = given.map(({ source }) => source),
): Outcome<{ readonly received: Instant }, BoundReached> {
  if (ctx.away) throw new TypeError("inbox: nothing arrives by a call made for a member who is away");
  const state = stateOf(hold);
  const received = state.instant();
  const isBounded = given.every(({ answer }) => answer === "consent");
  const reached = state.write(null, (tx): BoundReached | null => {
    const met = isBounded ? countIn(state, tx, countingOf("answer", ANSWER_BOUNDS, ctx)) : null;
    if (met !== null) return met.bound;
    for (const one of given) keep(state, tx, one, received);
    // Of an answer that isn't recognized nothing is kept, not even this.
    if (given.length > 0) joinAsOne(tx, presented);
    return null;
  });
  return reached === null ? accept({ received }) : refuse(reached);
}

function keep(state: InboxState, tx: Transaction, { source, to, answer }: AnswerGiven, received: Instant): void {
  if (answer === "withdraw") {
    // One that says again what still waits moves its time on, so that a flood of them fills nothing.
    const again = runIn(
      tx,
      sql`UPDATE ${ITEM} SET answered_at = ${received} WHERE source = ${source} AND kind = 'answer' AND answer = 'withdraw' AND state = 'new' AND answer_to = ${spelled(to)} RETURNING item`,
    );
    for (const { item } of again) sayChanged(tx, String(item));
    if (again.length > 0) return;
  }
  const item = newItem(state, tx, { kind: "answer", received, source, secret: true });
  runIn(
    tx,
    sql`UPDATE ${ITEM} SET answer = ${answer}, answer_to = ${spelled(to)}, answered_at = ${received} WHERE item = ${item}`,
  );
  sayChanged(tx, item);
}

const held = (row: Row): AnswerHeld => ({
  item: idOf<"INBX">(row.item),
  source: idOf<"SRC">(row.source),
  to: json<SourceAnswer["to"]>(row.answer_to),
  answer: String(row.answer) as SourceAnswer["answer"],
  first: String(row.received) as Instant,
  last: String(row.answered_at) as Instant,
  waits: row.state === "new",
  opened: textOrNull<Instant>(row.opened),
});

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const answersHeld = (hold: AnswerHold, item: Id<string> | null): readonly AnswerHeld[] =>
  stateOf(hold)
    .rows(
      item === null
        ? sql`SELECT * FROM ${ITEM} WHERE answer = 'withdraw' AND state = 'new' ORDER BY received_ms, seq`
        : sql`SELECT * FROM ${ITEM} WHERE item = ${item} AND kind = 'answer'`,
    )
    .map(held);

// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
export function recordAnswerItem(
  hold: AnswerHold,
  tx: Transaction,
  ctx: CallContext,
  item: Id<string>,
  reason: string,
): Outcome<true, ItemStanding> {
  const state = stateOf(hold);
  const own = state.joined(tx);
  const [row] = runIn(own, sql`SELECT kind, state FROM ${ITEM} WHERE item = ${item}`);
  if (row?.kind !== "answer" || row.state !== "new") return refuse("item_standing");
  handle(state, own, item, { act: "recorded", state: "recorded", by: ctx.caller, reason });
  sayChanged(own, item);
  return accept(true);
}

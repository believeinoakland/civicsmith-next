// The accounts the assistant suggested, as rows: who sees one, and how it reads. A member's act turns one into a version
// of the question, or sets it aside.
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DraftMark,
  OpenProposalsAsked,
  ProposalSetAside,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Author } from "@civicsmith/slice-basis";
import {
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  hunchOwed,
  legsLimit,
  type QuestionId,
  type SuggestionActed,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import type { SuggestedAccount, SuggestedVersionReader } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { runIn, type State, seesProject } from "./state.ts";
import { SUGGESTED } from "./tables.ts";

/** What was made of a proposal: its texts as a document holds them, the mark that the machine drafted them, `null` where
 *  a member proposed it, and its legs as they were judged. */
export type Account = {
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly derivedFrom: string | null;
  readonly drafted: DraftMark | null;
  readonly legs: readonly HeldLeg[];
};
export type Suggested = Account & {
  readonly n: number;
  readonly proposal: WorkProposalId;
  readonly question: QuestionId;
  readonly request: WorkRequestId | null;
  readonly run: RunId | null;
  /** The project its run was over, and whether that alone sees it. */
  readonly over: Id<string> | null;
  readonly isHeldTo: boolean;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly sent: C.VersionProposal;
  readonly aside: { readonly by: Actor; readonly at: Instant; readonly reason: string | null } | null;
};

/** Whose an account suggested is: the machine's, or the member's who proposed it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
export const authorOf = ({ machine, by }: Pick<Suggested, "machine" | "by">): Author =>
  machine ? { by: "machine" } : { by: "member", member: by };

function suggestedOf(row: Row): Suggested {
  const orNull = <T>(value: unknown) => (value === null ? null : String(value)) as T | null;
  const aside = { by: row.aside_by, at: row.aside_at, reason: orNull<string>(row.aside_reason) };
  return {
    ...(JSON.parse(String(row.account)) as Account),
    n: Number(row.n),
    proposal: String(row.proposal) as WorkProposalId,
    question: String(row.question) as QuestionId,
    request: orNull<WorkRequestId>(row.request),
    run: orNull<RunId>(row.run),
    over: orNull<Id<string>>(row.over_project),
    isHeldTo: row.held_to === 1,
    by: String(row.by_actor) as Actor,
    machine: row.machine === 1,
    at: String(row.at) as Instant,
    sent: JSON.parse(String(row.sent)) as C.VersionProposal,
    aside: aside.by === null ? null : (aside as Suggested["aside"]),
  };
}

/** Whether a call that sees the question sees an account suggested for it: whatever its legs name, and, until a member
 *  takes it up, the project it is held to. One held to a project no longer known here is seen by nobody. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
const suggestedSeen = (state: State, ctx: CallContext, one: Suggested): boolean =>
  (!one.isHeldTo || (one.over !== null && seesProject(ctx, one.over))) &&
  targetsSeen(state.given.held, ctx, one.legs).every((answer) => answer === "seen");

/** What the history keeps of an account as it is set aside or goes, by which the line is told to whoever sees it. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const lineOf = (
  state: State,
  { proposal, isHeldTo, over, legs }: Suggested,
): Omit<SuggestionActed, "stands"> => ({
  proposal,
  over: isHeldTo ? over : null,
  limited: legsLimit(state.given.held, legs),
});

/** Whether an account is held to a hidden project that fewer see than see its question, so that taking it up shows it to
 *  the others for good. One that names something limited is held to nobody: whoever takes it up cites that knowingly. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const isFewerSee = (one: Suggested, { limitedTo }: HeldQuestion): boolean =>
  one.isHeldTo && !(limitedTo !== null && limitedTo.every((project) => project === one.over));

/** The accounts suggested for a question that the call sees, set aside or not, in the order they came. */
export const suggestedFor = (state: State, ctx: CallContext, question: string): readonly Suggested[] =>
  state
    .rows(sql`SELECT * FROM ${SUGGESTED} WHERE question = ${question} ORDER BY n`)
    .map(suggestedOf)
    .filter((one) => suggestedSeen(state, ctx, one));

/** An account by its proposal's id, with its question, where the call sees both. */
export function suggestedBy(
  state: State,
  ctx: CallContext,
  proposal: string,
): { readonly one: Suggested; readonly question: HeldQuestion } | null {
  const [row] = state.rows(sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
  if (row === undefined) return null;
  const one = suggestedOf(row);
  const question = heldQuestion(state.given.held, ctx, one.question);
  return question.ok && suggestedSeen(state, ctx, one) ? { one, question: question.value } : null;
}

/** Accounts of a question, or of any, no member has decided on that the call sees, in the order of their proposals' ids,
 *  from one on: that one may have been taken up or expunged since, and what follows it is the same. */
export function* openAfter(
  state: State,
  ctx: CallContext,
  { question, request, after }: Omit<OpenProposalsAsked, "limit"> & { readonly question: string | null },
): Generator<Suggested> {
  let from = after ?? "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${SUGGESTED} WHERE proposal > ${from} AND aside_by IS NULL AND (${question} IS NULL OR question = ${question}) AND (${request} IS NULL OR request = ${request}) ORDER BY proposal LIMIT 50`,
    );
    for (const one of rows.map(suggestedOf)) {
      from = one.proposal;
      const isQuestionSeen = heldQuestion(state.given.held, ctx, one.question).ok;
      if (isQuestionSeen && suggestedSeen(state, ctx, one)) yield one;
    }
    if (rows.length < 50) return;
  }
}

/** An account as a basis to read. What the question has come to hold as a hunch since is read as one, as it would be
 *  written. */
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
export const accountOf = (question: HeldQuestion, { proposal, claim, legs }: Suggested): SuggestedAccount => ({
  proposal,
  claim,
  legs: legs.map((leg) => ({ ...leg, hunch: hunchOwed(question, leg.target) })),
  grounds: [],
});

/** What `slice/question-reading` reads an account by. */
export const suggestedReader =
  (state: State): SuggestedVersionReader =>
  (ctx, question, proposal) => {
    const found = suggestedBy(state, ctx, proposal);
    return found === null || found.one.question !== question ? null : accountOf(found.question, found.one);
  };

/** Keeps an account that was judged. */
export function keepSuggested(tx: Transaction, one: Omit<Suggested, "n" | "aside">): void {
  const { name, description, claim, derivedFrom, drafted, legs } = one;
  const account = JSON.stringify({ name, description, claim, derivedFrom, drafted, legs } satisfies Account);
  const sent = JSON.stringify(one.sent satisfies JsonValue);
  runIn(
    tx,
    sql`INSERT INTO ${SUGGESTED} (proposal, question, request, run, over_project, held_to, by_actor, machine, at, sent, account) VALUES (${one.proposal}, ${one.question}, ${one.request}, ${one.run}, ${one.over}, ${one.isHeldTo ? 1 : 0}, ${one.by}, ${one.machine ? 1 : 0}, ${one.at}, ${sent}, ${account})`,
  );
}
/** Lets an account go, once the question holds it. */
export const dropSuggested = (tx: Transaction, proposal: WorkProposalId): void =>
  void runIn(tx, sql`DELETE FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
export const setSuggestedAside = (tx: Transaction, one: ProposalSetAside): void =>
  void runIn(
    tx,
    sql`UPDATE ${SUGGESTED} SET aside_by = ${one.by}, aside_at = ${one.at}, aside_reason = ${one.reason} WHERE proposal = ${one.proposal}`,
  );
/** Takes out of the accounts suggested for a question the names of versions that were expunged: an account derived from
 *  one is told as derived from none, as a version is. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetOrigins(tx: Transaction, question: QuestionId, names: readonly string[]): void {
  const rows = runIn(tx, sql`SELECT * FROM ${SUGGESTED} WHERE question = ${question}`);
  for (const row of rows) {
    const without = (held: unknown): string => {
      const said = JSON.parse(String(held)) as { readonly derivedFrom: string | null };
      const isGone = said.derivedFrom !== null && names.includes(said.derivedFrom);
      return JSON.stringify(isGone ? { ...said, derivedFrom: null } : said);
    };
    const [sent, account] = [without(row.sent), without(row.account)];
    if (sent !== row.sent || account !== row.account)
      runIn(tx, sql`UPDATE ${SUGGESTED} SET sent = ${sent}, account = ${account} WHERE n = ${Number(row.n)}`);
  }
}

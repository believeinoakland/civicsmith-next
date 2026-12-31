// The accounts the assistant suggested, as rows: who sees one, and how it reads. A member's act turns one into a version
// of the question, or sets it aside.
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DraftMark,
  ProposalSetAside,
  ProposalsAsked,
  SetAside,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Author, LegRole, LegTarget } from "@civicsmith/slice-basis";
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
import { readsAllOf, tellingTo } from "./free-words.ts";
import { sameThing } from "./legs.ts";
import { runIn, type State, seesProject } from "./state.ts";
import { SAID_AGAINST, SUGGESTED } from "./tables.ts";

/** What was made of a proposal: its texts as a document holds them, the mark that the machine drafted them, `null` where
 *  a member proposed it, and its legs as they were judged. */
export type Account = {
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly derivedFrom: string | null;
  readonly drafted: DraftMark | null;
  readonly legs: readonly HeldLeg[];
  /** Whether what a member removed would have taken it whole, but for what a hold elsewhere in the team keeps of the AI's
   *  words: from then on it is told only to whoever may be told all of those. */
  readonly isLeft?: boolean;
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
  readonly aside: SetAside | null;
  /** Who took it up since it was set aside or said to speak against a claim or not, or, of one taken up without what it
   *  said cuts against, before the question came to hold that. */
  readonly taken: Omit<SetAside, "reason"> | null;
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
    taken: row.taken_by === null ? null : ({ by: row.taken_by, at: row.taken_at } as Suggested["taken"]),
  };
}

/** The accounts whose rows a statement finds, whoever may see them. */
export const rowsOf = (tx: Transaction, statement: Statement): readonly Suggested[] =>
  runIn(tx, statement).map(suggestedOf);

/** Which of the accounts suggested for questions that a call sees it sees too, but for whose words they are, which
 *  `tellingTo` judges after it: by whatever their legs name, and, until a member takes one up, the project it is held to. One held to a project no longer known here is seen by nobody. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function allSeen(state: State, ctx: CallContext, ones: readonly Suggested[]): readonly Suggested[] {
  const told = ones.filter((one) => !one.isHeldTo || (one.over !== null && seesProject(ctx, one.over)));
  const seen = targetsSeen(
    state.given.held,
    ctx,
    told.flatMap(({ legs }) => legs),
  );
  let at = 0;
  return told.filter(({ legs }) => {
    at += legs.length;
    return seen.slice(at - legs.length, at).every((answer) => answer === "seen");
  });
}
const suggestedSeen = (state: State, ctx: CallContext, one: Suggested): boolean =>
  allSeen(state, ctx, [one]).length === 1;

/** What the history keeps of an account as it is set aside or goes, by which the line is told to whoever sees it. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const lineOf = (
  state: State,
  { proposal, isHeldTo, over, legs, machine, by, at }: Suggested,
): Omit<SuggestionActed, "stands"> => ({
  proposal,
  made: machine ? { by, at } : null,
  over: isHeldTo ? over : null,
  limited: legsLimit(state.given.held, legs),
});

/** Whether an account is held to a hidden project that fewer see than see its question, so that taking it up shows it to
 *  the others for good. One that names something limited is held to nobody: whoever takes it up cites that knowingly. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const isFewerSee = (one: Suggested, { limitedTo }: HeldQuestion): boolean =>
  one.isHeldTo && !(limitedTo !== null && limitedTo.every((project) => project === one.over));

/** Every leg that a question holds or held: of its live basis, its versions and those withdrawn. */
export const legsHeld = ({ live, versions, withdrawn }: HeldQuestion): readonly HeldLeg[] =>
  [live, ...versions].flatMap(({ legs }) => legs).concat(withdrawn.map(({ leg }) => leg));
/** Whether a member has connected that very thing on that side. */
export const isConnected = (held: readonly HeldLeg[], role: LegRole, target: LegTarget): boolean =>
  held.some((leg) => leg.role === role && sameThing(leg, target));
/** Whether an account taken up with these legs leaves out something that it said cuts against, and that the question
 *  doesn't hold so on the claim it was said of: then nobody has decided on that yet. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const leavesAgainst = (
  before: HeldQuestion,
  taken: readonly HeldLeg[],
  { claim, legs }: Pick<Account, "claim" | "legs">,
): boolean => {
  const held = legsHeld({ ...before, versions: before.versions.filter((one) => one.claim === claim) }).concat(taken);
  return legs.some(({ role, target }) => role === "cuts_against" && !isConnected(held, role, target));
};
/** An account as it stands on its question. One taken up without what it said cuts against stands on until the question
 *  holds that so too; from then on it is taken up, by whoever made a version of it since it was last set aside. */
function standing(question: HeldQuestion, one: Suggested): Suggested {
  const made = question.versions.findLast(({ suggested }) => suggested?.proposal === one.proposal);
  if (one.taken !== null || made === undefined || made.by.by !== "member" || leavesAgainst(question, [], one))
    return one;
  const isSince = one.aside === null || Date.parse(made.at) >= Date.parse(one.aside.at);
  return isSince ? { ...one, taken: { by: made.by.member as Actor, at: made.at } } : one;
}

/** The accounts suggested for a question that the call sees and whose rows are kept, taken up since or not, in the order
 *  they came, each as the call is told it. */
export function suggestedEver(state: State, ctx: CallContext, question: HeldQuestion): readonly Suggested[] {
  const tells = tellingTo(state, ctx);
  const all = state
    .rows(sql`SELECT * FROM ${SUGGESTED} WHERE question = ${question.id} ORDER BY n`)
    .map((row) => standing(question, suggestedOf(row)));
  return allSeen(state, ctx, all).flatMap((one) => tells(question, one) ?? []);
}
/** Those of them that nobody took up, set aside or not. */
export const suggestedFor = (state: State, ctx: CallContext, question: HeldQuestion): readonly Suggested[] =>
  suggestedEver(state, ctx, question).filter(({ taken }) => taken === null);

/** The rows kept of accounts of which a version was made: those taken up after they were set aside, or after an owner said
 *  whether they speak against a claim, which tell that and nothing else, and those taken up without what they said cuts
 *  against, which stand as they stood. */
export const keptSince = (tx: Transaction, { id, versions }: HeldQuestion): readonly Suggested[] =>
  rowsOf(tx, sql`SELECT * FROM ${SUGGESTED} WHERE question = ${id}`).filter(
    ({ taken, proposal }) => taken !== null || versions.some(({ suggested }) => suggested?.proposal === proposal),
  );

/** The question that an account was suggested for, by its proposal's id, whoever asks; `null` where none is kept. */
export function questionSuggestedFor(state: State, proposal: string): string | null {
  const [row] = state.rows(sql`SELECT question FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
  return row === undefined ? null : String(row.question);
}
/** An account that nobody took up, by its proposal's id, with its question, where the call sees both. */
export function suggestedBy(state: State, ctx: CallContext, proposal: string): ReturnType<typeof keptBy> {
  const found = keptBy(state, ctx, proposal);
  return found === null || found.one.taken !== null ? null : found;
}
/** The same, one taken up after it was set aside too. Of one never set aside nobody is told that its row is kept, since
 *  that would tell that some project has said something of it. */
function keptBy(
  state: State,
  ctx: CallContext,
  proposal: string,
): { readonly one: Suggested; readonly question: HeldQuestion } | null {
  const [row] = state.rows(sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
  if (row === undefined) return null;
  const one = suggestedOf(row);
  if (one.taken !== null && one.aside === null) return null;
  const question = heldQuestion(state.given.held, ctx, one.question);
  if (!question.ok || !suggestedSeen(state, ctx, one)) return null;
  const told = tellingTo(state, ctx)(question.value, standing(question.value, one));
  return told === null ? null : { one: told, question: question.value };
}

/** Whether the call may be told whatever words an account of which a version was made holds, and that its row is kept, as
 *  `keptBy` has it: of any other nobody may learn from a refusal that it is. */
export const isToldAll = (state: State, ctx: CallContext, one: Suggested): boolean =>
  (one.taken === null || one.aside !== null) && suggestedSeen(state, ctx, one) && readsAllOf(state, ctx, one);

/** Accounts of a question, or of any, no member has decided on that the call sees, or with `aside` those set aside, taken
 *  up since or not, in the order of their proposals' ids, from one on: that one may have been taken up or expunged since, and what follows it is the same. */
export function* openAfter(
  state: State,
  ctx: CallContext,
  asked: Required<Omit<ProposalsAsked, "limit">> & { readonly question: string | null },
): Generator<Suggested> {
  const { question, request, after, aside } = asked;
  // Of a hidden project the call may not learn of, nor of a question it may not see, nothing is found, not even what it
  // sees otherwise.
  const about =
    asked.about === null
      ? null
      : JSON.stringify(asked.about.filter((id) => state.given.fence(ctx, id as Id<string>) !== "fenced"));
  const questions = asked.about === null ? null : JSON.stringify(asked.about);
  const tells = tellingTo(state, ctx);
  let from = after ?? "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${SUGGESTED} WHERE proposal > ${from} AND iif(${aside ? 1 : 0}, aside_by IS NOT NULL, aside_by IS NULL) AND (${questions} IS NULL OR question IN (SELECT value FROM json_each(${questions})) OR over_project IN (SELECT value FROM json_each(${about}))) AND (${question} IS NULL OR question = ${question}) AND (${request} IS NULL OR request = ${request}) ORDER BY proposal LIMIT 50`,
    );
    for (const row of rows) {
      const held = suggestedOf(row);
      from = held.proposal;
      const of = heldQuestion(state.given.held, ctx, held.question);
      if (!of.ok || !suggestedSeen(state, ctx, held)) continue;
      const one = tells(of.value, standing(of.value, held));
      if (one !== null && (aside || one.taken === null)) yield one;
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
    const found = keptBy(state, ctx, proposal);
    return found === null || found.one.question !== question ? null : accountOf(found.question, found.one);
  };

/** Keeps an account that was judged. */
export function keepSuggested(tx: Transaction, one: Omit<Suggested, "n" | "aside" | "taken">): void {
  const { name, description, claim, derivedFrom, drafted, legs } = one;
  const account = JSON.stringify({ name, description, claim, derivedFrom, drafted, legs } satisfies Account);
  const sent = JSON.stringify(one.sent satisfies JsonValue);
  runIn(
    tx,
    sql`INSERT INTO ${SUGGESTED} (proposal, question, request, run, over_project, held_to, by_actor, machine, at, sent, account) VALUES (${one.proposal}, ${one.question}, ${one.request}, ${one.run}, ${one.over}, ${one.isHeldTo ? 1 : 0}, ${one.by}, ${one.machine ? 1 : 0}, ${one.at}, ${sent}, ${account})`,
  );
}
/** Keeps of an account that it is left so, as `Account` has it. */
export const leaveSuggested = (tx: Transaction, proposal: WorkProposalId): void =>
  void runIn(
    tx,
    sql`UPDATE ${SUGGESTED} SET account = json_set(account, '$.isLeft', json('true')) WHERE proposal = ${proposal}`,
  );
/** Lets an account go, once the question holds it; of one that had been set aside both acts stay, and one of which an
 *  owner said whether it speaks against a claim stays as it was suggested. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takeSuggested(tx: Transaction, proposal: WorkProposalId, by: Actor, at: Instant): void {
  runIn(
    tx,
    sql`DELETE FROM ${SUGGESTED} WHERE proposal = ${proposal} AND aside_by IS NULL AND NOT EXISTS (SELECT 1 FROM ${SAID_AGAINST} WHERE proposal = ${proposal})`,
  );
  runIn(tx, sql`UPDATE ${SUGGESTED} SET taken_by = ${by}, taken_at = ${at} WHERE proposal = ${proposal}`);
}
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

// What is proposed for an action: held apart, and nothing of it, until a member takes it up as their own act or sets it
// aside for good.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  type DraftId,
  type DraftMark,
  judgeUptake,
  newDraftId,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { ActionProposal, ActionShown } from "../contract.ts";
import { type ActRefused, act, actedOn, type Barred, hasMoved } from "./acting.ts";
import type { Action } from "./action.ts";
import { basisHeld } from "./basis.ts";
import { answerShown, changeReasoned, seeksRefused, writeSeeks } from "./changing.ts";
import { clockJudged, keepClock } from "./clocks.ts";
import { ACTION_WORK } from "./declare.ts";
import { type Entry, entrySeen } from "./entry.ts";
import { lawsJudged } from "./laws.ts";
import { ACTION_MAX, ACTION_PAGE_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { RECORDS_REQUEST, REQUEST_FOR_COMMENT } from "./profile.ts";
import { layOutIn } from "./replying.ts";
import { parseProposal } from "./shapes.ts";
import { Eyes } from "./sight.ts";
import { type ActionState, actRefused, runIn } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS, SEEKS } from "./tables.ts";
import { bit, json, limitOf, plain, textOf, textOrNull } from "./values.ts";
import { keepAct } from "./write.ts";

type ProposeRefused =
  | C.ActionUnknown
  | C.LevelUnknown
  | "norm_unknown"
  | "progression_unknown"
  | "stage_unknown"
  | C.NotForThisKind
  | C.NotAReplyToComment
  | C.ClaimUnknown
  | C.ClockRefused
  | C.TextMalformed
  | C.TooMany;

const wording = (words: string, drafted: DraftMark | null = null): C.Wording => ({ words, drafted });
type Of<P extends ActionProposal["propose"]> = Extract<ActionProposal, { readonly propose: P }>;
const lawsIn = ({ laws }: Of<"laws">, drafted: DraftMark | null): readonly C.LawAsked[] =>
  laws.map(({ level, citation, norm }) => ({ level, citation: wording(citation, drafted), norm }));
const clockIn = ({ says, basis, owedBy, law }: Of<"clock">, drafted: DraftMark | null): C.ClockAsked => ({
  says: wording(says, drafted),
  basis,
  owedBy,
  law,
  proposed: null,
});
const claimsIn = ({ claims }: Of<"layout">, drafted: DraftMark | null): readonly C.ClaimAsked[] =>
  claims.map(({ claim, bearing, note }) => ({ claim, bearing, note: note === null ? null : wording(note, drafted) }));

/** The reply a layout is of, where it is one the call may see on the action named. */
function replyOf(eyes: Eyes, action: Action, id: string): Judged<Entry, C.NotAReplyToComment | C.EntryUnknown> {
  const seen = entrySeen(eyes, id);
  if (seen === null || seen.action.id !== action.id || seen.entry.taken !== null)
    return refuseOf("entry_unknown", [id]);
  return action.kind === REQUEST_FOR_COMMENT && seen.entry.is === "received"
    ? accept(seen.entry)
    : refuse("not_a_reply_to_comment");
}

/** Judges what is proposed as the act that would take it up does. */
async function judged(eyes: Eyes, proposal: ActionProposal): Promise<Judged<Action, ProposeRefused>> {
  const action = eyes.action(proposal.action);
  if (action === null) return refuse("action_unknown");
  if ("why" in proposal && textOf(proposal.why, ACTION_TEXT_MAX.long) === null) return refuse("text_malformed");
  switch (proposal.propose) {
    case "laws": {
      const read = lawsJudged(eyes, lawsIn(proposal, null));
      return read.ok ? accept(action) : read;
    }
    case "tier":
      return accept(action);
    case "seeks": {
      if (action.kind !== RECORDS_REQUEST) return refuse("not_for_this_kind");
      const read = await seeksRefused(eyes, proposal.seeks);
      return read.ok ? accept(action) : read;
    }
    case "clock": {
      const read = clockJudged(eyes, action, proposal.entry, clockIn(proposal, null), true);
      return read.ok ? accept(action) : read;
    }
    case "layout": {
      const entry = replyOf(eyes, action, proposal.entry);
      if (!entry.ok) return entry;
      if (proposal.claims.length > ACTION_MAX.claims) return refuseOf("too_many", ["claims"]);
      const questions = basisHeld(eyes.state, action.id).map(({ target }) => target);
      const unknown = proposal.claims.find(({ claim }) => !questions.includes(claim) || !eyes.question(claim));
      if (unknown !== undefined) return refuseOf("claim_unknown", [unknown.claim]);
      const isLong = proposal.claims.some(({ note }) => note !== null && textOf(note, ACTION_TEXT_MAX.note) === null);
      return isLong ? refuse("text_malformed") : accept(action);
    }
  }
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
export async function proposeRun(
  state: ActionState,
  ctx: CallContext,
  { request, proposal }: Proposed<ActionProposal>,
): Answer<ProposalHeld, ProposeRefused> {
  const read = await judged(new Eyes(state, ctx), proposal);
  if (!read.ok) return read;
  const { action } = proposal;
  const machine = ctx.class !== "interface";
  const id = newProposalId(state.given.work);
  const draft = machine ? newDraftId(state.given.randomness) : null;
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, action, request, propose, draft, by_actor, machine, at) VALUES (${id}, ${action}, ${request}, ${proposal.propose}, ${draft}, ${ctx.caller}, ${machine ? 1 : 0}, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, action, content) VALUES (${id}, ${action}, ${canonicalJson(plain(proposal))})`,
    );
  });
  return accept({ proposal: id });
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly about: ActionProposal["propose"] },
): Answer<{ readonly request: string }, Barred | ForeignCode> {
  const action = actedOn(new Eyes(state, ctx), args.action);
  if (!action.ok) return action;
  const { id } = action.value;
  const asked = await askForWork(
    state.given.work,
    ctx,
    ACTION_WORK,
    { action: id, about: args.about },
    id as Id<string>,
  );
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

/** Whether the call may see all that a proposal names. */
function seesAll(eyes: Eyes, proposal: ActionProposal): boolean {
  switch (proposal.propose) {
    case "laws":
      return lawsJudged(eyes, lawsIn(proposal, null)).ok;
    case "layout":
      return proposal.claims.every(({ claim }) => eyes.question(claim));
    case "clock": {
      const { basis } = proposal;
      const named =
        basis.basis === "commitment"
          ? basis.cites.document
          : basis.basis === "dependency"
            ? basis.precedes
            : basis.basis === "rule" && "event" in basis.anchor
              ? basis.anchor.event
              : null;
      return named === null || eyes.thing(named);
    }
    default:
      return true;
  }
}

type Held = { readonly row: Row; readonly content: ActionProposal; readonly action: Action };
/** A proposal in any state that the call may see whole, `null` for one it may not, or whose words are gone. */
export function proposalSeen(eyes: Eyes, id: string): Held | null {
  const row = eyes.state.row(
    sql`SELECT p.*, w.content FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.proposal = ${id}`,
  );
  return row === null ? null : heldSeen(eyes, row);
}
function heldSeen(eyes: Eyes, row: Row): Held | null {
  const action = eyes.action(String(row.action));
  const content = json<ActionProposal>(row.content);
  return action !== null && seesAll(eyes, content) ? { row, content, action } : null;
}
const openSeen = (eyes: Eyes, id: string): Held | null => {
  const held = proposalSeen(eyes, id);
  return held !== null && held.row.decided_at === null ? held : null;
};

export async function openRun(
  state: ActionState,
  ctx: CallContext,
  args: OpenProposalsAsked,
): Answer<readonly OpenProposal<ActionProposal>[], never> {
  const eyes = new Eyes(state, ctx);
  const after = args.after === null ? null : state.row(sql`SELECT n FROM ${PROPOSAL} WHERE proposal = ${args.after}`);
  const most = limitOf(args.limit, ACTION_PAGE_MAX);
  const found: OpenProposal<ActionProposal>[] = [];
  const rows = state.rows(
    sql`SELECT p.*, w.content FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.decided_at IS NULL AND p.n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR p.request = ${args.request}) ORDER BY p.n`,
  );
  for (const row of rows) {
    if (found.length === most) break;
    const held = heldSeen(eyes, row);
    if (held === null) continue;
    found.push({
      id: String(row.proposal) as WorkProposalId,
      request: textOrNull<WorkRequestId>(row.request),
      proposal: held.content,
      by: String(row.by_actor) as Actor,
      machine: bit(row.machine),
      at: String(row.at) as Instant,
    });
  }
  return accept(found);
}

type AcceptRefused =
  Exclude<ProposeRefused, C.ActionUnknown> | ActRefused | C.ActionMoved | C.NothingChanged | C.LawCited;

/** Does what the act for the thing proposed does, as the member's, and answers the act it was done by. */
function takeUp(
  eyes: Eyes,
  tx: Transaction,
  action: Action,
  content: ActionProposal,
  {
    reason,
    drafted,
    machine,
  }: { readonly reason: C.Wording | null; readonly drafted: DraftMark | null; readonly machine: boolean },
): Judged<C.ActionActId, AcceptRefused> {
  const { state, ctx } = eyes;
  switch (content.propose) {
    // The laws and the risk are a member's own judgment, whoever named them first.
    case "laws":
    case "tier": {
      if (reason === null) return refuse("text_malformed");
      const change: C.ReasonedChange =
        content.propose === "tier"
          ? { set: "tier", tier: content.tier }
          : { set: "laws", laws: lawsIn(content, drafted) };
      return changeReasoned(eyes, tx, action, change, reason) as Judged<C.ActionActId, AcceptRefused>;
    }
    case "seeks": {
      const was = state.rows(sql`SELECT progression, of_entity, stage FROM ${SEEKS} WHERE action = ${action.id}`);
      const written = writeSeeks(tx, action, content.seeks);
      if (!written.ok) return written;
      return accept(keepAct(state, tx, action, { did: "changed", by: ctx.caller, what: "seeks", was: { seeks: was } }));
    }
    case "clock": {
      const read = clockJudged(eyes, action, content.entry, clockIn(content, drafted), machine);
      if (!read.ok) return read;
      const proposed = machine ? "machine" : "member";
      return accept(keepClock(eyes, tx, action, content.entry, { ...read.value, proposed }).act);
    }
    case "layout": {
      const entry = replyOf(eyes, action, content.entry);
      return entry.ok ? layOutIn(eyes, tx, entry.value, action, claimsIn(content, drafted)) : entry;
    }
  }
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:343836 — A write over a stale base is never silently applied
// canon:6yerxn — A member takes every act that commits the team
export async function acceptRun(
  state: ActionState,
  ctx: CallContext,
  args: Acceptance<ActionProposal> & { readonly seen: string; readonly reason: C.Wording | null },
): Answer<{ readonly action: ActionShown }, AcceptRefused> {
  const given =
    args.taken.uptake === "as_proposed"
      ? proposalSeen(new Eyes(state, ctx), args.proposal)?.content
      : args.taken.content;
  const sought =
    given !== undefined && parseProposal(given) && given.propose === "seeks"
      ? await seeksRefused(new Eyes(state, ctx), given.seeks)
      : null;
  const done = await act(state, ctx, (tx, eyes): Judged<string, AcceptRefused> => {
    const barred = actRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const held = openSeen(eyes, args.proposal);
    if (held === null) return refuse("proposal_unknown");
    const { row, action } = held;
    const acted = actedOn(eyes, action.id);
    if (!acted.ok) return acted;
    const taken = judgeUptake(ACTION_WORK, args.taken);
    if (!taken.ok) throw new TypeError(`action: a proposal was not to be taken up so (${taken.code})`);
    const { uptake } = taken.value;
    const content = taken.value.uptake === "as_proposed" ? held.content : taken.value.content;
    if (!parseProposal(content) || content.propose !== row.propose || content.action !== action.id)
      return refuse("arguments_malformed");
    // A dated entry only adds, and is taken up though the action moved.
    const moved = content.propose === "clock" ? null : hasMoved(state, action, args.seen);
    if (moved !== null) return refuse(moved);
    if (sought?.ok === false) return sought;
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    const draft = textOrNull<DraftId>(row.draft);
    const drafted = draft === null || uptake === "own_words" ? null : { draft, edited: uptake === "edited" };
    const machine = bit(row.machine) && uptake !== "own_words";
    const made = takeUp(eyes, tx, action, content, { reason: args.reason, drafted, machine });
    if (!made.ok) return made;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET decided_by = ${ctx.caller}, decided_at = ${state.instant()}, uptake = ${uptake}, act = ${made.value} WHERE proposal = ${args.proposal}`,
    );
    return accept(action.id);
  });
  return done.ok ? accept(await answerShown(state, ctx, done.value)) : done;
}

export async function setAsideRun(
  state: ActionState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Answer<ProposalSetAside, "not_a_session" | "capability_missing" | C.ProposalUnknown> {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = openSeen(new Eyes(state, ctx), proposal);
    // Whoever may not act in its project sets nothing of it aside, and is told no more than that they can't.
    if (held === null || !actedOn(new Eyes(state, ctx), held.action.id).ok) return refuse("proposal_unknown");
    const at = state.instant();
    runIn(tx, sql`UPDATE ${PROPOSAL} SET decided_by = ${ctx.caller}, decided_at = ${at} WHERE proposal = ${proposal}`);
    runIn(tx, sql`UPDATE ${PROPOSAL_WORDS} SET reason = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

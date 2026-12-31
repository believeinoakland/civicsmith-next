// What is proposed for following: asked for, held apart, listed, and taken up or set aside; one set aside may be
// taken up later. Nothing proposed fetches
// anything or is a follow until a member's own act makes it one.
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  declareWorkKind,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalsAsked,
  type Proposed,
  type SetAside,
  type SettingAside,
  type Uptake,
  uptakeKept,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { FollowId } from "@civicsmith/slice-follow-readings";
import { OPERATIONS_PAGE_MAX, REASON_MAX } from "@civicsmith/slice-standing-acts";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { actedBehind, followIn, judgeAsked, judgeWhat } from "./acts.ts";
import { proposeFollow } from "./declare.ts";
import { howTaken, tellingTo, theirsIn } from "./free-words.ts";
import { asksByName } from "./names.ts";
import { pauseNow } from "./reads.ts";
import { actRefused, joins, runIn, type State, seesProject } from "./state.ts";
import { DECIDED, OPEN } from "./tables.ts";
import { accept, isBlank, limitOf, must, over, refuse, sizeOf } from "./values.ts";

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const FOLLOW_WORK: typeof C.FOLLOW_WORK = must(
  declareWorkKind<C.FollowWork, C.FollowProposal>("follow", proposeFollow, false),
  "the kind of work for a follow",
);

/** A proposal as it is held, or as a call is told it (`tellingTo`), open or decided. */
export type HeldProposal = {
  readonly id: WorkProposalId;
  readonly n: number;
  readonly request: WorkRequestId | null;
  readonly proposal: C.FollowProposal;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly isOpen: boolean;
  /** Who set it aside, when and why, or `null`; and who took it up and when, or `null`. */
  readonly aside: SetAside | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  /** How it was taken up, and which of its words were left as they were; `null` while it wasn't. */
  readonly how: Uptake<JsonValue> | null;
  /** The follow it was taken up as, `null` for none. */
  readonly followed: FollowId | null;
  /** What a litigation hold is asked of, `null` where any in the team covers it, as it does what is for no project. */
  readonly over: Id<string> | null;
};
/** What became of a proposal decided: set aside, taken up, or both. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function becameOf(row: Row): Pick<HeldProposal, "aside" | "taken"> {
  const decided = { by: String(row.decided_by) as Actor, at: String(row.decided_at) as Instant };
  if (row.uptake === null)
    return { aside: { ...decided, reason: row.reason === null ? null : String(row.reason) }, taken: null };
  return { aside: row.aside === null ? null : (JSON.parse(String(row.aside)) as SetAside), taken: decided };
}
export const heldIn = (row: Row, isOpen: boolean): HeldProposal => {
  const proposal = JSON.parse(String(row.proposed)) as C.FollowProposal;
  return {
    id: String(row.proposal) as WorkProposalId,
    n: Number(row.n),
    request: row.request === null ? null : (String(row.request) as WorkRequestId),
    proposal,
    by: String(row.by_actor) as Actor,
    machine: Number(row.machine) === 1,
    at: String(row.at) as Instant,
    isOpen,
    ...(isOpen
      ? { aside: null, taken: null, how: null }
      : { ...becameOf(row), how: howTaken(proposal, row.uptake, row.theirs) }),
    followed: isOpen || row.followed === null ? null : (String(row.followed) as FollowId),
    over: (row.project === null || isOpen ? row.project : row.bundle) as Id<string> | null,
  };
};

/** Whether a call may see all that a proposal names: its project, and the standard a register is about. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function seesAll(state: State, ctx: CallContext, { project, subject }: C.FollowProposal): boolean {
  if (project !== null && !seesProject(ctx, project)) return false;
  const standard = subject.of === "register" && subject.about?.of === "standard" ? subject.about.id : null;
  return standard === null || normOf(state.given.norms, ctx, standard as NormId).ok;
}
/** A proposal as it is held, and as the call is told it. */
type Seen = { readonly held: HeldProposal; readonly told: HeldProposal };
/** The only way to one proposal for a call, whether it is open or decided: one the call may not see, or isn't told of,
 *  isn't there. */
export function proposalSeen(state: State, ctx: CallContext, asked: string): Seen | null {
  const [open] = state.rows(sql`SELECT * FROM ${OPEN} WHERE proposal = ${asked}`);
  const [decided] = open === undefined ? state.rows(sql`SELECT * FROM ${DECIDED} WHERE proposal = ${asked}`) : [];
  const row = open ?? decided;
  if (row === undefined) return null;
  const held = heldIn(row, open !== undefined);
  const told = seesAll(state, ctx, held.proposal) ? tellingTo(state, ctx)(held) : null;
  return told === null ? null : { held, told };
}

/** Judges words a member or a machine must give: that they say something, and aren't too long. */
const wordsRefused = (words: string) => {
  const size = sizeOf(words);
  if (size > REASON_MAX) return refuse("reason_malformed", { facts: over(size, REASON_MAX) });
  return isBlank(words) ? refuse("reason_malformed") : null;
};

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(state: State, ctx: CallContext, asked: C.FollowWork) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const project = asked.project as Id<string> | null;
  if (project !== null && !seesProject(ctx, project)) return refuse("project_unknown");
  if (!joins(state, ctx, project)) return refuse("not_joined");
  const malformed = wordsRefused(asked.want);
  if (malformed !== null) return malformed;
  const sent = await askForWork(state.given.work, ctx, FOLLOW_WORK, asked, project);
  if (sent.ok) return sent;
  const { code } = sent;
  if (code === "kind_not_asked") throw new TypeError("following: its own kind of work isn't bound");
  return { ...sent, code };
}

/** A proposal as it is held: the assistant's is for the project its run is over, by the run and never by what it says,
 *  since its words may tell of that project; a member's own is as they say. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function heldFor(ctx: CallContext, sent: C.FollowProposal): C.FollowProposal {
  if (ctx.class !== "assistant") return sent;
  return { ...sent, project: ctx.run?.context.kind === "project" ? ctx.run.context.item : null };
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeRun(state: State, ctx: CallContext, sent: Proposed<C.FollowProposal>) {
  const { request } = sent;
  const proposal = heldFor(ctx, sent.proposal);
  const isMachine = ctx.class === "assistant";
  // An AI may give no reason: if none could, a text left out would show that something is hidden.
  const malformed = isMachine && proposal.why === "" ? null : wordsRefused(proposal.why);
  if (malformed !== null) return malformed;
  const isByName = await asksByName(state, ctx, proposal.subject);
  return state.transact(ctx, (tx) => {
    const judged = judgeAsked(state, ctx, proposal, isByName);
    if (!judged.ok) return judged;
    const id = newProposalId(state.given.work);
    runIn(
      tx,
      sql`INSERT INTO ${OPEN} (proposal, request, project, proposed, by_actor, machine, at) VALUES (${id}, ${request}, ${proposal.project}, ${JSON.stringify(proposal)}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${state.instant()})`,
    );
    return accept({ proposal: id });
  });
}

const BATCH = 100;
/** A page is filled past what the call may not see, or isn't told of. A position is a proposal's id: of one the call may see it holds
 *  though the proposal was decided meanwhile, and any other is refused alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export async function openRun(state: State, ctx: CallContext, asked: ProposalsAsked) {
  const { request, after, aside = false, about = null } = asked;
  const from = after === null ? null : proposalSeen(state, ctx, after);
  if (after !== null && from === null) return refuse("position_malformed");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const tells = tellingTo(state, ctx);
  const found: HeldProposal[] = [];
  for (let n: number | null = from?.held.n ?? Number.MAX_SAFE_INTEGER; n !== null && found.length <= limit; ) {
    const rows = state.rows(
      aside
        ? sql`SELECT * FROM ${DECIDED} WHERE (uptake IS NULL OR aside IS NOT NULL) AND n < ${n} AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${BATCH}`
        : sql`SELECT * FROM ${OPEN} WHERE n < ${n} AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${BATCH}`,
    );
    const batch = rows.map((row) => heldIn(row, !aside));
    found.push(
      ...batch.flatMap((held) => {
        const { proposal, by } = held;
        const isAbout = isMadeAbout(state.given.work, ctx, { by, project: proposal.project }, about);
        const told = isAbout && seesAll(state, ctx, proposal) ? tells(held) : null;
        return told === null ? [] : [told];
      }),
    );
    n = batch.length < BATCH ? null : (batch.at(-1)?.n ?? null);
  }
  const page = found.slice(0, limit);
  const items = page.map(
    ({ id, request, proposal, by, machine, at, aside: set, taken }): OpenProposal<C.FollowProposal> => ({
      id,
      request,
      proposal,
      by,
      machine,
      at,
      ...(set === null ? {} : { aside: set, ...(taken === null ? {} : { taken }) }),
    }),
  );
  return accept({ items, next: found.length > limit ? (page.at(-1)?.id ?? null) : null, paused: pauseNow(state) });
}

/** The proposal a member takes up, open or set aside, once it was judged who they are. */
function toTake(state: State, ctx: CallContext, asked: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const seen = proposalSeen(state, ctx, asked);
  return seen === null || seen.held.taken !== null ? refuse("proposal_unknown") : accept(seen);
}
/** Puts a proposal decided in the place of the open one; or keeps, of one set aside, who takes it up beside who had set
 *  it aside. */
function decided(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: HeldProposal,
  how: Readonly<Record<"uptake" | "theirs" | "reason", string | null>> & { readonly followed: FollowId | null },
): Instant {
  const at = state.instant();
  const { uptake, theirs, reason, followed } = how;
  if (held.aside !== null) {
    runIn(
      tx,
      sql`UPDATE ${DECIDED} SET aside = ${JSON.stringify(held.aside)}, decided_by = ${ctx.caller}, decided_at = ${at}, uptake = ${uptake}, theirs = ${theirs}, reason = NULL, followed = ${followed}, bundle = ifnull(${followed}, project) WHERE proposal = ${held.id}`,
    );
    return at;
  }
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (proposal, n, request, project, proposed, by_actor, machine, at, decided_by, decided_at, uptake, theirs, reason, followed, bundle) SELECT proposal, n, request, project, proposed, by_actor, machine, at, ${ctx.caller}, ${at}, ${uptake}, ${theirs}, ${reason}, ${followed}, ifnull(${followed}, project) FROM ${OPEN} WHERE proposal = ${held.id}`,
  );
  runIn(tx, sql`DELETE FROM ${OPEN} WHERE proposal = ${held.id}`);
  return at;
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(state: State, ctx: CallContext, asked: Acceptance<C.FollowProposal>) {
  const first = toTake(state, ctx, asked.proposal);
  if (!first.ok) return first;
  const taken = must(judgeUptake(FOLLOW_WORK, asked.taken), "how a proposal is taken up, which vouches for nothing");
  // What the member was told as they wrote is what they took, though more or less of it may be told by the act.
  const told = first.value.told.proposal;
  const given = taken.uptake === "as_proposed" ? told : taken.content;
  const isByName = await asksByName(state, ctx, given.subject);
  return actedBehind(state, ctx, (tx) => {
    const now = toTake(state, ctx, asked.proposal);
    if (!now.ok) return now;
    const { held } = now.value;
    const { id, machine, proposal } = held;
    if (given.project !== proposal.project) return refuse("other_project");
    if (!joins(state, ctx, proposal.project as Id<string> | null)) return refuse("not_joined");
    const judged = judgeWhat(state, ctx, given, isByName);
    if (!judged.ok) return judged;
    // Whoever sees the follow is told how the member said it, since else it would tell that words were hidden.
    const made = followIn(state, tx, ctx, given, { proposal: id, uptake: taken.uptake, machine });
    const kept = uptakeKept(proposal, told, taken);
    const theirs = theirsIn(proposal, told, kept);
    decided(state, tx, ctx, held, { uptake: kept.uptake, theirs, reason: null, followed: made.follow });
    return accept(made);
  });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function declineRun(state: State, ctx: CallContext, { proposal, reason }: SettingAside) {
  return state.transact(ctx, (tx) => {
    const seen = toTake(state, ctx, proposal);
    if (!seen.ok) return seen;
    const { held } = seen.value;
    if (!held.isOpen) return refuse("proposal_unknown");
    if (!joins(state, ctx, held.proposal.project as Id<string> | null)) return refuse("not_joined");
    const at = decided(state, tx, ctx, held, { uptake: null, theirs: null, reason, followed: null });
    return accept({ proposal: held.id, by: ctx.caller, at, reason });
  });
}

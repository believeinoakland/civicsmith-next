// What is proposed for following: asked for, held apart, listed, and taken up or set aside; one set aside may be
// taken up later. Nothing proposed fetches
// anything or is a follow until a member's own act makes it one.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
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
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { FollowId } from "@civicsmith/slice-follow-readings";
import { OPERATIONS_PAGE_MAX, REASON_MAX } from "@civicsmith/slice-standing-acts";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { actedBehind, followIn, judgeAsked, judgeWhat } from "./acts.ts";
import { proposeFollow } from "./declare.ts";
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

/** A proposal as it is held, open or decided. */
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
const heldIn = (row: Row, isOpen: boolean): HeldProposal => ({
  id: String(row.proposal) as WorkProposalId,
  n: Number(row.n),
  request: row.request === null ? null : (String(row.request) as WorkRequestId),
  proposal: JSON.parse(String(row.proposed)) as C.FollowProposal,
  by: String(row.by_actor) as Actor,
  machine: Number(row.machine) === 1,
  at: String(row.at) as Instant,
  isOpen,
  ...(isOpen ? { aside: null, taken: null } : becameOf(row)),
  followed: isOpen || row.followed === null ? null : (String(row.followed) as FollowId),
  over: (row.project === null || isOpen ? row.project : row.bundle) as Id<string> | null,
});

/** Whether a call may see all that a proposal names: its project, and the standard a register is about. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function seesAll(state: State, ctx: CallContext, { project, subject }: C.FollowProposal): boolean {
  if (project !== null && !seesProject(ctx, project)) return false;
  const standard = subject.of === "register" && subject.about?.of === "standard" ? subject.about.id : null;
  return standard === null || normOf(state.given.norms, ctx, standard as NormId).ok;
}
/** The only way to one proposal for a call, whether it is open or decided: one the call may not see isn't there. */
export function proposalSeen(state: State, ctx: CallContext, asked: string): HeldProposal | null {
  const [open] = state.rows(sql`SELECT * FROM ${OPEN} WHERE proposal = ${asked}`);
  const [decided] = open === undefined ? state.rows(sql`SELECT * FROM ${DECIDED} WHERE proposal = ${asked}`) : [];
  const row = open ?? decided;
  if (row === undefined) return null;
  const held = heldIn(row, open !== undefined);
  return seesAll(state, ctx, held.proposal) ? held : null;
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
  const malformed = wordsRefused(proposal.why);
  if (malformed !== null) return malformed;
  const isByName = await asksByName(state, ctx, proposal.subject);
  return state.transact(ctx, (tx) => {
    const judged = judgeAsked(state, ctx, proposal, isByName);
    if (!judged.ok) return judged;
    const id = newProposalId(state.given.work);
    runIn(
      tx,
      sql`INSERT INTO ${OPEN} (proposal, request, project, proposed, by_actor, machine, at) VALUES (${id}, ${request}, ${proposal.project}, ${JSON.stringify(proposal)}, ${ctx.caller}, ${ctx.class === "assistant" ? 1 : 0}, ${state.instant()})`,
    );
    return accept({ proposal: id });
  });
}

const BATCH = 100;
/** A page is filled past what the call may not see. A position is a proposal's id: of one the call may see it holds
 *  though the proposal was decided meanwhile, and any other is refused alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export async function openRun(state: State, ctx: CallContext, asked: ProposalsAsked) {
  const { request, after, aside = false, about = null } = asked;
  const from = after === null ? null : proposalSeen(state, ctx, after);
  if (after !== null && from === null) return refuse("position_malformed");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const found: HeldProposal[] = [];
  for (let n: number | null = from?.n ?? Number.MAX_SAFE_INTEGER; n !== null && found.length <= limit; ) {
    const rows = state.rows(
      aside
        ? sql`SELECT * FROM ${DECIDED} WHERE (uptake IS NULL OR aside IS NOT NULL) AND n < ${n} AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${BATCH}`
        : sql`SELECT * FROM ${OPEN} WHERE n < ${n} AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${BATCH}`,
    );
    const batch = rows.map((row) => heldIn(row, !aside));
    found.push(
      ...batch.filter(
        ({ proposal, by }) =>
          isMadeAbout(state.given.work, ctx, { by, project: proposal.project }, about) && seesAll(state, ctx, proposal),
      ),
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
  const held = proposalSeen(state, ctx, asked);
  return held === null || held.taken !== null ? refuse("proposal_unknown") : accept(held);
}
/** Puts a proposal decided in the place of the open one; or keeps, of one set aside, who takes it up beside who had set
 *  it aside. */
function decided(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: HeldProposal,
  how: { readonly uptake: string | null; readonly reason: string | null; readonly followed: FollowId | null },
): Instant {
  const at = state.instant();
  const { uptake, reason, followed } = how;
  if (held.aside !== null) {
    runIn(
      tx,
      sql`UPDATE ${DECIDED} SET aside = ${JSON.stringify(held.aside)}, decided_by = ${ctx.caller}, decided_at = ${at}, uptake = ${uptake}, reason = NULL, followed = ${followed}, bundle = ifnull(${followed}, project) WHERE proposal = ${held.id}`,
    );
    return at;
  }
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (proposal, n, request, project, proposed, by_actor, machine, at, decided_by, decided_at, uptake, reason, followed, bundle) SELECT proposal, n, request, project, proposed, by_actor, machine, at, ${ctx.caller}, ${at}, ${uptake}, ${reason}, ${followed}, ifnull(${followed}, project) FROM ${OPEN} WHERE proposal = ${held.id}`,
  );
  runIn(tx, sql`DELETE FROM ${OPEN} WHERE proposal = ${held.id}`);
  return at;
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(state: State, ctx: CallContext, asked: Acceptance<C.FollowProposal>) {
  const first = toTake(state, ctx, asked.proposal);
  if (!first.ok) return first;
  const taken = must(judgeUptake(FOLLOW_WORK, asked.taken), "how a proposal is taken up, which vouches for nothing");
  const given = taken.uptake === "as_proposed" ? first.value.proposal : taken.content;
  const isByName = await asksByName(state, ctx, given.subject);
  return actedBehind(state, ctx, (tx) => {
    const held = toTake(state, ctx, asked.proposal);
    if (!held.ok) return held;
    const { id, machine, proposal } = held.value;
    if (given.project !== proposal.project) return refuse("other_project");
    if (!joins(state, ctx, proposal.project as Id<string> | null)) return refuse("not_joined");
    const judged = judgeWhat(state, ctx, given, isByName);
    if (!judged.ok) return judged;
    const { uptake } = taken;
    const made = followIn(state, tx, ctx, given, { proposal: id, uptake, machine });
    decided(state, tx, ctx, held.value, { uptake, reason: null, followed: made.follow });
    return accept(made);
  });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function declineRun(state: State, ctx: CallContext, { proposal, reason }: SettingAside) {
  return state.transact(ctx, (tx) => {
    const held = toTake(state, ctx, proposal);
    if (!held.ok) return held;
    if (!held.value.isOpen) return refuse("proposal_unknown");
    if (!joins(state, ctx, held.value.proposal.project as Id<string> | null)) return refuse("not_joined");
    const at = decided(state, tx, ctx, held.value, { uptake: null, reason, followed: null });
    return accept({ proposal: held.value.id, by: ctx.caller, at, reason });
  });
}

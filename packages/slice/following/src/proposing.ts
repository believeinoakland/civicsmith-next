// What the assistant, or a member for others, proposes to follow: held apart, fetching nothing, until a member takes it
// up as their own act or sets it aside.
import type { NotJoined } from "@civicsmith/kernel-authority";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type RouteAbsent,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { DayRefused } from "@civicsmith/slice-operations";
import type { AddressClosed, PositionMalformed, ReasonMalformed, TakenUp } from "@civicsmith/slice-standing-acts";
import type {
  FollowId,
  FollowingPage,
  FollowProposal,
  FollowWork,
  ProjectUnknown,
  ProposalUnknown,
  SubjectRefused,
} from "../contract.ts";
import { follow, judgeAsked, keep, mayJoinIn } from "./acting.ts";
import { instantIn } from "./counting.ts";
import { FOLLOW_WORK } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { followProposal } from "./shapes.ts";
import { seesNorm, seesProject } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { isSet, json, pageOf, plain, REASON_MAX, said, textOrNull } from "./values.ts";

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForFollow(
  state: FollowingState,
  ctx: CallContext,
  asked: FollowWork,
): Promise<
  Outcome<{ readonly request: WorkRequestId }, ProjectUnknown | NotJoined | ReasonMalformed | RouteAbsent | ForeignCode>
> {
  const joined = mayJoinIn(state, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  if (!said(asked.want, REASON_MAX)) return refuse("reason_malformed");
  const request = await askForWork(state.given.work, ctx, FOLLOW_WORK, asked, null);
  if (request.ok) return request;
  if (request.code === "kind_not_asked")
    throw new TypeError("following: its kind of work was not bound with the hold it was given");
  return request as Outcome<never, RouteAbsent | ForeignCode>;
}

type JudgedCode = SubjectRefused | AddressClosed | ProjectUnknown | DayRefused;

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeFollow(
  state: FollowingState,
  ctx: CallContext,
  { request, proposal }: Proposed<FollowProposal>,
): Promise<Outcome<ProposalHeld, JudgedCode | ReasonMalformed>> {
  const fit = judgeAsked(state, ctx, proposal, false);
  if (!fit.ok) return fit as Outcome<never, JudgedCode>;
  if (!said(proposal.why, REASON_MAX)) return refuse("reason_malformed");
  const id = newProposalId(state.given.work);
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposer, machine, run, project, body, made_at) VALUES (${id}, ${request}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${ctx.run?.id ?? null}, ${proposal.project}, ${canonicalJson(plain(proposal) as JsonValue)}, ${state.instant()})`,
    ),
  );
  return accept({ proposal: id });
}

/** Whether the call sees the project and the standard a proposal names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function seesProposal(state: FollowingState, ctx: CallContext, row: Row): boolean {
  if (row.project !== null && !seesProject(ctx, String(row.project))) return false;
  const { subject } = json<FollowProposal>(row.body);
  const about = subject.of === "register" ? subject.about : null;
  return about?.of !== "standard" || seesNorm(state, ctx, about.id);
}

/** A proposal still to be decided that the call may see, or `null`. */
function undecided(state: FollowingState, ctx: CallContext, id: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND uptake IS NULL AND aside_by IS NULL`);
  return row !== null && seesProposal(state, ctx, row) ? row : null;
}

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function openFollowProposals(
  state: FollowingState,
  ctx: CallContext,
  { request, after, limit }: OpenProposalsAsked,
): Promise<Outcome<FollowingPage<OpenProposal<FollowProposal>>, PositionMalformed>> {
  // A proposal decided since is a position still.
  const last = after === null ? null : state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
  if (after !== null && (last === null || !seesProposal(state, ctx, last))) return refuse("position_malformed");
  const from = Number(last?.seq ?? Number.MAX_SAFE_INTEGER);
  const page = pageOf(
    state.rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND seq < ${from} AND (${request} IS NULL OR request = ${request}) ORDER BY seq DESC`,
    ),
    limit,
    (row): OpenProposal<FollowProposal> | null =>
      seesProposal(state, ctx, row)
        ? {
            id: String(row.id) as WorkProposalId,
            request: textOrNull(row.request) as WorkRequestId | null,
            proposal: json<FollowProposal>(row.body),
            by: String(row.proposer) as CallContext["caller"],
            machine: isSet(row.machine),
            at: instantIn(row.made_at),
          }
        : null,
    (row) => String(row.id),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function acceptFollow(
  state: FollowingState,
  ctx: CallContext,
  { proposal, taken: uptake }: Acceptance<FollowProposal>,
): Promise<
  Outcome<
    { readonly follow: FollowId; readonly stood: boolean },
    "arguments_malformed" | ProposalUnknown | JudgedCode | NotJoined
  >
> {
  const row = undecided(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  if (!judgeUptake(FOLLOW_WORK, uptake).ok)
    throw new TypeError("following: a proposal that vouches for nothing asked for own words");
  const taken = uptake.uptake === "as_proposed" ? json<FollowProposal>(row.body) : followProposal(uptake.content);
  if (taken === null) return refuse("arguments_malformed");
  const fit = judgeAsked(state, ctx, taken, true);
  if (!fit.ok) return fit;
  const from: TakenUp = { proposal, uptake: uptake.uptake, machine: isSet(row.machine) };
  keep(state, ctx);
  const done = state.write(ctx.caller, (tx) => {
    const made = follow(state, tx, ctx, taken, from);
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${uptake.uptake}, taken_by = ${ctx.caller}, taken_at = ${state.instant()}, followed = ${made.follow} WHERE id = ${proposal}`,
    );
    return made;
  });
  await state.arm();
  return accept({ follow: done.follow as FollowId, stood: done.stood });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
export async function declineFollow(
  state: FollowingState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Promise<Outcome<ProposalSetAside, ProposalUnknown | NotJoined>> {
  const row = undecided(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  if (mayJoinIn(state, ctx, textOrNull(row.project)) !== null) return refuse("not_joined");
  const at = state.instant();
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    ),
  );
  return accept({ proposal, by: ctx.caller, at, reason });
}

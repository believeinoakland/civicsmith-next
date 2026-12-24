// The assisted part: what a member asks the assistant for across the registers, and what it proposes, held apart until
// a member takes it up as their own act. Until it has come everything here answers that it waits (`REGISTERS_WAIT`).
import type { NotJoined } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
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
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { type FollowId } from "@civicsmith/slice-follow-readings";
import { followSubject } from "@civicsmith/slice-following";
import type {
  RegisterId,
  RegisterProposal,
  RegisterProposalRefused,
  RegisterRow,
  RegistersPage,
  RegisterWork,
  RowFilter,
} from "../contract.ts";
import { REGISTER_WORK } from "./declare.ts";
import { keptColumns, REGISTERS_WAIT, toldOf } from "./describing.ts";
import { identifierSubject, judgeMatch, matchRow } from "./evidence.ts";
import { filterFault, unanswerable } from "./filter.ts";
import { accept, refuse } from "./outcome.ts";
import { registerProposal } from "./shapes.ts";
import { mayJoinIn, seesHeldProject, seesProject } from "./sight.ts";
import { add, RegistersState, runIn } from "./state.ts";
import { ASKED, PROPOSAL } from "./tables.ts";
import { isSet, json, pageOf, REASON_MAX, said, textOrNull, written } from "./values.ts";

const waits = (): "assisted_waits" | null => (REGISTERS_WAIT.assisted === null ? null : "assisted_waits");

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForRegisters(state: RegistersState, ctx: CallContext, work: RegisterWork) {
  const waiting = waits();
  if (waiting !== null) return refuse(waiting);
  const named = work.want === "watches" ? null : work.registers;
  if (named?.some((register) => toldOf(state, ctx, register) === null)) return refuse("register_unknown");
  const project = work.want === "search" ? null : work.project;
  const joined = mayJoinIn(state, ctx, project);
  if (joined !== null) return refuse(joined);
  if (work.want === "search" && !said(work.words, REASON_MAX)) return refuse("reason_malformed");
  const request = await askForWork(state.given.work, ctx, REGISTER_WORK, work, null);
  if (!request.ok) return refuse(request.code as string as ForeignCode);
  state.write(ctx.caller, (tx) => add(tx, ASKED, { request: request.value.request, by: ctx.caller, project }));
  return request;
}

/** Judges a proposal as the act it proposes would, changing nothing. */
async function judge(
  state: RegistersState,
  ctx: CallContext,
  proposal: RegisterProposal,
): Promise<RegisterProposalRefused | null> {
  if (!said(proposal.why, REASON_MAX)) return "reason_malformed";
  switch (proposal.propose) {
    case "search": {
      const { registers, filter } = proposal;
      const described = (registers ?? []).map((register) => toldOf(state, ctx, register));
      if (described.includes(null)) return "register_unknown";
      const fault = filterFault(filter, registers?.length === 1);
      if (fault !== null) return fault.code;
      const roles = described.map((one) => keptColumns(one ?? { columns: [] }).map(({ role }) => role));
      return roles.length > 0 && roles.every((one) => unanswerable(filter, one) !== null)
        ? "filter_unanswerable"
        : null;
    }
    case "match": {
      const judged = await judgeMatch(state, ctx, proposal);
      return judged.ok || judged.code === "row_held" ? null : judged.code;
    }
    case "watch": {
      if (!seesHeldProject(state, ctx, proposal.project)) return "project_unknown";
      const judged = await identifierSubject(state, ctx, proposal);
      return judged.ok ? null : judged.code;
    }
  }
}

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeForRegisters(
  state: RegistersState,
  ctx: CallContext,
  { request, proposal }: Proposed<RegisterProposal>,
): Promise<Outcome<ProposalHeld, RegisterProposalRefused>> {
  const waiting = waits();
  if (waiting !== null) return refuse(waiting);
  const refused = await judge(state, ctx, proposal);
  if (refused !== null) return refuse(refused);
  const id = newProposalId(state.given.work);
  const asker =
    request === null ? null : textOrNull(state.row(sql`SELECT by FROM ${ASKED} WHERE request = ${request}`)?.by);
  const project = proposal.propose === "watch" ? proposal.project : null;
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (seq, proposal, request, said, project, by, machine, asker, at) VALUES (${RegistersState.next(tx, PROPOSAL, "seq")}, ${id}, ${request}, ${written(proposal)}, ${project}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${asker ?? (ctx.class === "interface" ? ctx.caller : null)}, ${state.instant()})`,
    ),
  );
  return accept({ proposal: id });
}

/** Whether the call sees a proposal: one about a project, by that project; and a search, only the member who asked. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function seesProposal(ctx: CallContext, row: Row): boolean {
  if (row.project !== null && !seesProject(ctx, String(row.project))) return false;
  if (json<RegisterProposal>(row.said).propose !== "search") return true;
  return row.asker === ctx.caller || row.by === ctx.caller;
}
const undecided = (state: RegistersState, ctx: CallContext, id: string): Row | null => {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${id} AND decided IS NULL`);
  return row !== null && seesProposal(ctx, row) ? row : null;
};

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function openRegisterProposals(
  state: RegistersState,
  ctx: CallContext,
  { request, after, limit }: OpenProposalsAsked,
): Promise<Outcome<RegistersPage<OpenProposal<RegisterProposal>>, "position_malformed">> {
  const from =
    after === null
      ? Number.MAX_SAFE_INTEGER
      : (state.row(sql`SELECT seq FROM ${PROPOSAL} WHERE proposal = ${after}`)?.seq ?? null);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE decided IS NULL AND seq < ${from} AND (${request} IS NULL OR request = ${request}) ORDER BY seq DESC`,
  );
  return accept(
    pageOf(
      rows,
      limit,
      (row): OpenProposal<RegisterProposal> | null =>
        seesProposal(ctx, row)
          ? {
              id: String(row.proposal) as WorkProposalId,
              request: textOrNull(row.request) as WorkRequestId | null,
              proposal: json<RegisterProposal>(row.said),
              by: String(row.by) as CallContext["caller"],
              machine: isSet(row.machine),
              at: String(row.at) as Instant,
            }
          : null,
      (row) => String(row.proposal),
    ),
  );
}

type Took =
  | { readonly took: "search"; readonly registers: readonly RegisterId[] | null; readonly filter: RowFilter }
  | { readonly took: "match"; readonly row: RegisterRow }
  | { readonly took: "watch"; readonly follow: FollowId };

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function acceptForRegisters(
  state: RegistersState,
  ctx: CallContext,
  { proposal, taken: uptake }: Acceptance<RegisterProposal>,
): Promise<
  Outcome<Took, "arguments_malformed" | "proposal_unknown" | NotJoined | RegisterProposalRefused | ForeignCode>
> {
  const waiting = waits();
  if (waiting !== null) return refuse(waiting);
  const row = undecided(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  if (!judgeUptake(REGISTER_WORK, uptake).ok)
    throw new TypeError("registers: a proposal that vouches for nothing asked for own words");
  const taken = uptake.uptake === "as_proposed" ? json<RegisterProposal>(row.said) : registerProposal(uptake.content);
  if (taken === null) return refuse("arguments_malformed");
  if (taken.propose === "watch" && mayJoinIn(state, ctx, taken.project) === "not_joined") return refuse("not_joined");
  const refused = await judge(state, ctx, taken);
  if (refused !== null) return refuse(refused);
  const done = await doAs(state, ctx, taken);
  if (!done.ok) return done;
  const decided = { by: ctx.caller, at: state.instant(), uptake: uptake.uptake, took: taken.propose };
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET decided = ${written(decided)}, said = ${written(taken)} WHERE proposal = ${proposal}`,
    ),
  );
  return done;
}

async function doAs(
  state: RegistersState,
  ctx: CallContext,
  taken: RegisterProposal,
): Promise<Outcome<Took, ForeignCode>> {
  if (taken.propose === "search")
    return accept({ took: "search", registers: taken.registers as readonly RegisterId[] | null, filter: taken.filter });
  if (taken.propose === "match") {
    const matched = await matchRow(state, ctx, taken);
    return matched.ok ? accept({ took: "match", row: matched.value }) : refuse(matched.code as string as ForeignCode);
  }
  const subject = await identifierSubject(state, ctx, taken);
  if (!subject.ok) return refuse(subject.code as string as ForeignCode);
  const followed = await call(state.given.ops, ctx, followSubject, {
    subject: subject.value,
    settings: { every: "weekly", page: "as_served", access: "open", archiveSave: "team_setting" },
    project: taken.project,
    until: null,
  });
  if (!followed.ok) return refuse(followed.code as string as ForeignCode);
  return accept({ took: "watch", follow: followed.value.written.follow.follow });
}

export async function declineForRegisters(
  state: RegistersState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Promise<Outcome<ProposalSetAside, "proposal_unknown" | "reason_malformed">> {
  const row = undecided(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  if (reason !== null && !said(reason, REASON_MAX)) return refuse("reason_malformed");
  const at = state.instant();
  const decided = { by: ctx.caller, at, reason };
  state.write(ctx.caller, (tx) =>
    runIn(tx, sql`UPDATE ${PROPOSAL} SET decided = ${written(decided)} WHERE proposal = ${proposal}`),
  );
  return accept({ proposal, by: ctx.caller, at, reason });
}

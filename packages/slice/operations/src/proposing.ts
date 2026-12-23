// What the assistant, or a member for others, proposes: a document to watch, a request to plant or a sweep to draft. Each
// is held apart, fetching nothing, until a member takes it up as their own act or sets it aside.

import type { DocumentUnknown } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { NotJoined } from "@civicsmith/kernel-authority";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  type ArgumentsMalformed,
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
import type {
  ActId,
  AddressClosed,
  DayRefused,
  DocumentLimited,
  FieldsRefused,
  NoPublicAddress,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  ProposalUnknown,
  ReasonMalformed,
  StandingProposal,
  StandingWork,
  TakenUp,
} from "../contract.ts";
import { type Began, mayJoinIn } from "./acting.ts";
import { STANDING_WORK } from "./declare.ts";
import { sweepFaults } from "./fields.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { judgeRequest, plant } from "./requesting.ts";
import { standingProposal } from "./shapes.ts";
import { seesDocument, seesProject } from "./sight.ts";
import { type OperationsState, runIn } from "./state.ts";
import { draft } from "./sweeping.ts";
import { PROPOSAL } from "./tables.ts";
import { isSet, json, pageOf, plain, REASON_MAX, said, textOrNull } from "./values.ts";
import { askWatch, judgeAsked, type Watchable } from "./watching.ts";

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForStanding(
  state: OperationsState,
  ctx: CallContext,
  asked: StandingWork,
): Promise<
  Outcome<{ readonly request: WorkRequestId }, ProjectUnknown | NotJoined | ReasonMalformed | RouteAbsent | ForeignCode>
> {
  const joined = mayJoinIn(state, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  if (!said(asked.gather, REASON_MAX)) return refuse("reason_malformed");
  const request = await askForWork(state.given.work, ctx, STANDING_WORK, asked, null);
  if (request.ok) return request;
  if (request.code === "kind_not_asked")
    throw new TypeError("operations: its kind of work was not bound with the hold it was given");
  return request as Outcome<never, RouteAbsent | ForeignCode>;
}

type JudgedCode =
  | FieldsRefused
  | DocumentUnknown
  | NoPublicAddress
  | AddressClosed
  | DocumentLimited
  | ProjectUnknown
  | NotJoined
  | DayRefused;

/** What a proposal would do, judged as the act itself would be. `joining` is whether the caller must take part in its
 *  project, as whoever takes it up must. */
function judged(
  state: OperationsState,
  ctx: CallContext,
  proposal: StandingProposal,
  joining: boolean,
): Outcome<Watchable | null, JudgedCode> {
  if (proposal.of === "watch") return judgeAsked(state, ctx, proposal, joining);
  if (proposal.of === "sweep") {
    if (sweepFaults(proposal.fields).length > 0) return refuse("fields_refused");
  } else {
    const fit = judgeRequest(state, proposal.fields);
    if (!fit.ok) return fit;
  }
  const joined = mayJoinIn(state, ctx, proposal.project);
  return joined !== null && (joining || joined === "project_unknown") ? refuse(joined) : accept(null);
}

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeStanding(
  state: OperationsState,
  ctx: CallContext,
  { request, proposal }: Proposed<StandingProposal>,
): Promise<Outcome<ProposalHeld, Exclude<JudgedCode, NotJoined> | ReasonMalformed>> {
  const fit = judged(state, ctx, proposal, false);
  if (!fit.ok) return fit as Outcome<never, Exclude<JudgedCode, NotJoined>>;
  if (!said(proposal.why, REASON_MAX)) return refuse("reason_malformed");
  const id = newProposalId(state.given.work);
  const document = proposal.of === "watch" ? proposal.document : null;
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposer, machine, run, project, document, body, made_at) VALUES (${id}, ${request}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${ctx.run?.id ?? null}, ${proposal.project}, ${document}, ${canonicalJson(plain(proposal) as JsonValue)}, ${state.instant()})`,
    ),
  );
  return accept({ proposal: id });
}

/** Whether the call sees the project and the document a proposal names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesProposal = (state: OperationsState, ctx: CallContext, row: Row): boolean =>
  (row.project === null || seesProject(ctx, String(row.project))) &&
  (row.document === null || seesDocument(state, ctx, String(row.document)));

/** A proposal still to be decided that the call may see, or `null`. */
function undecided(state: OperationsState, ctx: CallContext, id: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND uptake IS NULL AND aside_by IS NULL`);
  return row !== null && seesProposal(state, ctx, row) ? row : null;
}

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function openStandingProposals(
  state: OperationsState,
  ctx: CallContext,
  { request, after, limit }: OpenProposalsAsked,
): Promise<Outcome<OperationsPage<OpenProposal<StandingProposal>>, PositionMalformed>> {
  const from =
    after === null
      ? Number.MAX_SAFE_INTEGER
      : (state.row(sql`SELECT seq FROM ${PROPOSAL} WHERE id = ${after}`)?.seq ?? null);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND seq < ${from} AND (${request} IS NULL OR request = ${request}) ORDER BY seq DESC`,
  );
  const page = pageOf(
    rows,
    limit,
    (row): OpenProposal<StandingProposal> | null =>
      seesProposal(state, ctx, row)
        ? {
            id: String(row.id) as WorkProposalId,
            request: textOrNull(row.request) as WorkRequestId | null,
            proposal: json<StandingProposal>(row.body),
            by: String(row.proposer) as CallContext["caller"],
            machine: isSet(row.machine),
            at: String(row.made_at) as Instant,
          }
        : null,
    (row) => String(row.id),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

/** Which texts of what is taken up stand as a machine proposed them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const machineTexts = (machine: boolean, proposed: StandingProposal, taken: StandingProposal): readonly string[] => {
  if (!machine || proposed.of === "watch" || taken.of === "watch") return [];
  const [before, now] = [proposed.fields, taken.fields];
  return ["title", "description"].filter(
    (field) => Reflect.get(now, field) != null && Reflect.get(before, field) === Reflect.get(now, field),
  );
};

/** Does what a proposal proposes, as the caller's own act. */
function takeUp(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  taken: StandingProposal,
  watched: Watchable | null,
  began: Began,
): string {
  if (taken.of === "watch") return askWatch(state, tx, ctx, taken, watched as Watchable, began).watch;
  return taken.of === "request" ? plant(state, tx, ctx, taken, began) : draft(state, tx, ctx, taken, began);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function acceptStanding(
  state: OperationsState,
  ctx: CallContext,
  { proposal, taken: uptake }: Acceptance<StandingProposal>,
): Promise<Outcome<{ readonly act: ActId }, ArgumentsMalformed | ProposalUnknown | JudgedCode>> {
  const row = undecided(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  const proposed = json<StandingProposal>(row.body);
  const judgedUptake = judgeUptake(STANDING_WORK, uptake);
  if (!judgedUptake.ok) throw new TypeError("operations: a proposal that vouches for nothing asked for own words");
  const taken = uptake.uptake === "as_proposed" ? proposed : standingProposal(uptake.content);
  // An edit does not turn one kind of act into another.
  if (taken === null || taken.of !== proposed.of) return refuse("arguments_malformed");
  const fit = judged(state, ctx, taken, true);
  if (!fit.ok) return fit;
  const machine = isSet(row.machine);
  const from: TakenUp = { proposal, uptake: uptake.uptake, machine };
  const began: Began = { from, proposal, machine: machineTexts(machine, proposed, taken) };
  keepBrowser(state.given.fetching, ctx);
  const act = state.write(ctx.caller, (tx) => {
    const done = takeUp(state, tx, ctx, taken, fit.value, began);
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${uptake.uptake}, taken_by = ${ctx.caller}, taken_at = ${state.instant()}, act = ${done} WHERE id = ${proposal}`,
    );
    return done;
  });
  await state.arm();
  return accept({ act: act as ActId });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
export async function declineStanding(
  state: OperationsState,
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

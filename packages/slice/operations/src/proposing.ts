// What the assistant, or a member for others, proposes: a document to watch, a request to plant or a sweep to draft. Each
// is held apart, fetching nothing, until a member takes it up as their own act or sets it aside.

import type { DocumentUnknown } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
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
import {
  type ActId,
  type ActUptake,
  type AddressClosed,
  type FieldsRefused,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  type ReasonMalformed,
} from "@civicsmith/slice-standing-acts";
import type {
  DayRefused,
  DocumentLimited,
  NoPublicAddress,
  ProposalUnknown,
  StandingProposal,
  StandingWork,
} from "../contract.ts";
import { STANDING_WORK } from "./declare.ts";
import { sweepFaults } from "./fields.ts";
import { accept, refuse } from "./outcome.ts";
import { fieldsRefused, unfitReason } from "./refusals.ts";
import { judgeRequest, plant } from "./requesting.ts";
import { standingProposal } from "./shapes.ts";
import { seesDocument, seesProject } from "./sight.ts";
import { type OperationsState, pauseNow, runIn } from "./state.ts";
import { draft } from "./sweeping.ts";
import { PROPOSAL } from "./tables.ts";
import { isSet, json, pageOf, plain, textOrNull } from "./values.ts";
import { askWatch, judgeAsked, type Watchable } from "./watching.ts";

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForStanding(
  state: OperationsState,
  ctx: CallContext,
  asked: StandingWork,
): Promise<
  Outcome<{ readonly request: WorkRequestId }, ProjectUnknown | NotJoined | ReasonMalformed | RouteAbsent | ForeignCode>
> {
  const joined = projectJoined(state.given.acts, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  const wrong = unfitReason(asked.gather);
  if (wrong !== null) return wrong;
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
    const findings = sweepFaults(proposal.fields);
    if (findings.length > 0) return fieldsRefused(findings);
  } else {
    const fit = judgeRequest(state, proposal.fields);
    if (!fit.ok) return fit;
  }
  const joined = projectJoined(state.given.acts, ctx, proposal.project);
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
  const wrong = unfitReason(proposal.why);
  if (wrong !== null) return wrong;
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
const machineTexts = (machine: boolean, proposed: StandingProposal, taken: StandingProposal): ActUptake["machine"] => {
  if (!machine || proposed.of === "watch" || taken.of === "watch") return [];
  const [before, now] = [proposed.fields, taken.fields];
  return (["title", "description"] as const).filter(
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
  uptake: ActUptake,
): ReturnType<typeof plant> {
  if (taken.of === "watch") return accept(askWatch(state, tx, ctx, taken, watched as Watchable, uptake).watch);
  return taken.of === "request" ? plant(state, tx, ctx, taken, uptake) : draft(state, tx, ctx, taken, uptake);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function acceptStanding(
  state: OperationsState,
  ctx: CallContext,
  { proposal, taken: uptake }: Acceptance<StandingProposal>,
): Promise<
  Outcome<{ readonly act: ActId }, ArgumentsMalformed | ProposalUnknown | NotASession | CapabilityMissing | JudgedCode>
> {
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
  const from: ActUptake = {
    from: { proposal, uptake: uptake.uptake, machine },
    machine: machineTexts(machine, proposed, taken),
  };
  keepBrowser(state.given.fetching, ctx);
  const act = state.commit(ctx.caller, (tx) => {
    const done = takeUp(state, tx, ctx, taken, fit.value, from);
    if (!done.ok) return done;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${uptake.uptake}, taken_by = ${ctx.caller}, taken_at = ${state.instant()}, act = ${done.value} WHERE id = ${proposal}`,
    );
    return done;
  });
  if (!act.ok) return act;
  await state.arm();
  return accept({ act: act.value as ActId });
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
  if (projectJoined(state.given.acts, ctx, textOrNull(row.project)) !== null) return refuse("not_joined");
  const at = state.instant();
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    ),
  );
  return accept({ proposal, by: ctx.caller, at, reason });
}

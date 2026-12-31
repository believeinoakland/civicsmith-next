// What the assistant, or a member for others, proposes: a document to watch, a request to plant or a sweep to draft. Each
// is held apart, fetching nothing, until a member takes it up as their own act or sets it aside; one set aside may be taken
// up later.

import { keepBrowser } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  type ArgumentsMalformed,
  askForWork,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalHeld,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  type RouteAbsent,
  type SettingAside,
  type Uptake,
  uptakeKept,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { judgeStanding, type StandingRefused, standAsked } from "@civicsmith/slice-operations";
import {
  type ActId,
  type ActUptake,
  actSeen,
  type FieldsRefused,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  type ReasonMalformed,
} from "@civicsmith/slice-standing-acts";
import type { OtherProject, ProposalUnknown, StandingProposal, StandingWork } from "../contract.ts";
import { STANDING_WORK } from "./declare.ts";
import { sweepFaults } from "./fields.ts";
import { type Said, tellingTo, theirsIn } from "./free-words.ts";
import { accept, refuse } from "./outcome.ts";
import { fieldsRefused, unfitReason } from "./refusals.ts";
import { standingProposal } from "./shapes.ts";
import { seesDocument, seesProject } from "./sight.ts";
import { pauseNow, runIn, type SweepsState } from "./state.ts";
import { draft } from "./sweeping.ts";
import { PROPOSAL } from "./tables.ts";
import { isSet, json, pageOf, plain, textOrNull } from "./values.ts";

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForStanding(
  state: SweepsState,
  ctx: CallContext,
  asked: StandingWork,
): Promise<
  Outcome<{ readonly request: WorkRequestId }, ProjectUnknown | NotJoined | ReasonMalformed | RouteAbsent | ForeignCode>
> {
  const joined = projectJoined(state.given.acts, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  const wrong = unfitReason(asked.gather);
  if (wrong !== null) return wrong;
  const request = await askForWork(state.given.work, ctx, STANDING_WORK, asked, asked.project as Id<string> | null);
  if (request.ok) return request;
  if (request.code === "kind_not_asked")
    throw new TypeError("sweeps: its kind of work was not bound with the hold it was given");
  return request as Outcome<never, RouteAbsent | ForeignCode>;
}

/** Judges a proposal as the act it proposes would be judged, but for whether the caller takes part in its project, as
 *  whoever takes it up must. */
function judged(
  state: SweepsState,
  ctx: CallContext,
  proposal: StandingProposal,
): Outcome<true, StandingRefused | FieldsRefused | ProjectUnknown> {
  if (proposal.of !== "sweep") return judgeStanding(state.given.operating, ctx, proposal);
  const findings = sweepFaults(proposal.fields);
  if (findings.length > 0) return fieldsRefused(findings);
  const joined = projectJoined(state.given.acts, ctx, proposal.project);
  return joined === "project_unknown" ? refuse(joined) : accept(true);
}

/** A proposal as it is held: the assistant's is for the project its run is over, by the run and never by what it says,
 *  since its words may tell of that project; a member's own is as they say. `null` for a sweep from a run over none, since
 *  a sweep is always some project's. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function heldFor(ctx: CallContext, sent: StandingProposal): StandingProposal | null {
  if (ctx.class !== "assistant") return sent;
  const project = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
  if (sent.of !== "sweep") return { ...sent, project };
  return project === null ? null : { ...sent, project };
}

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeStanding(
  state: SweepsState,
  ctx: CallContext,
  sent: Proposed<StandingProposal>,
): Promise<Outcome<ProposalHeld, StandingRefused | ReasonMalformed>> {
  const { request } = sent;
  const proposal = heldFor(ctx, sent.proposal);
  if (proposal === null) return refuse("project_unknown");
  const fit = judged(state, ctx, proposal);
  if (!fit.ok) return fit;
  const isMachine = ctx.class !== "interface";
  // An AI may give no reason: if none could, a text left out would show that something is hidden.
  const wrong = isMachine && proposal.why === "" ? null : unfitReason(proposal.why);
  if (wrong !== null) return wrong;
  const id = newProposalId(state.given.work);
  const document = proposal.of === "watch" ? proposal.document : null;
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposer, machine, run, project, document, body, made_at) VALUES (${id}, ${request}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${ctx.run?.id ?? null}, ${proposal.project}, ${document}, ${canonicalJson(plain(proposal) as JsonValue)}, ${state.instant()})`,
    ),
  );
  return accept({ proposal: id });
}

/** Whether the call sees the project and the document a proposal names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const seesProposal = (state: SweepsState, ctx: CallContext, row: Row): boolean =>
  (row.project === null || seesProject(ctx, String(row.project))) &&
  (row.document === null || seesDocument(state, ctx, String(row.document)));

/** A proposal by its row, and as the call is told it. */
type Seen = { readonly row: Row; readonly told: Said };
/** The only way to one proposal for a call, whether or not it was decided: one of which the call doesn't see what it names,
 *  or that it isn't told of, isn't there. */
export function proposalSeen(state: SweepsState, ctx: CallContext, id: string): Seen | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  const told = row !== null && seesProposal(state, ctx, row) ? tellingTo(state, ctx)(row) : null;
  return row === null || told === null ? null : { row, told };
}
/** One that the call may take up, set aside or not, or `null`. */
function untaken(state: SweepsState, ctx: CallContext, id: string): Seen | null {
  const seen = proposalSeen(state, ctx, id);
  return seen !== null && seen.row.uptake === null ? seen : null;
}

/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. */
const asideOf = (row: Row, { aside }: Said): Pick<OpenProposal<StandingProposal>, "aside" | "taken"> => ({
  ...(aside === null ? {} : { aside }),
  ...(row.uptake === null
    ? {}
    : { taken: { by: String(row.taken_by) as CallContext["caller"], at: String(row.taken_at) as Instant } }),
});

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function openStandingProposals(
  state: SweepsState,
  ctx: CallContext,
  { request, after, limit, aside = false, about = null }: ProposalsAsked,
): Promise<Outcome<OperationsPage<OpenProposal<StandingProposal>>, PositionMalformed>> {
  // A proposal decided since is a position still.
  const last = after === null ? null : proposalSeen(state, ctx, after);
  if (after !== null && last === null) return refuse("position_malformed");
  const from = Number(last?.row.seq ?? Number.MAX_SAFE_INTEGER);
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq < ${from} AND (${request} IS NULL OR request = ${request}) ORDER BY seq DESC`,
  );
  const tells = tellingTo(state, ctx);
  const page = pageOf(
    rows,
    limit,
    (row): OpenProposal<StandingProposal> | null => {
      const made = { by: String(row.proposer), project: textOrNull(row.project) };
      const isAbout = isMadeAbout(state.given.work, ctx, made, about);
      const told = isAbout && seesProposal(state, ctx, row) ? tells(row) : null;
      if (told === null) return null;
      return {
        id: String(row.id) as WorkProposalId,
        request: textOrNull(row.request) as WorkRequestId | null,
        proposal: told.proposal,
        by: String(row.proposer) as CallContext["caller"],
        machine: isSet(row.machine),
        at: String(row.made_at) as Instant,
        ...(aside ? asideOf(row, told) : {}),
      };
    },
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

type TakenRefused = Outcome<never, Exclude<TakenCode, ProjectUnknown>>;
type TakenCode = StandingRefused | NotASession | CapabilityMissing | NotJoined;

/** Does what a proposal proposes, as the caller's own act. */
function takeUp(
  state: SweepsState,
  tx: Transaction,
  ctx: CallContext,
  taken: StandingProposal,
  uptake: ActUptake,
): Outcome<ActId, TakenCode> {
  if (taken.of !== "sweep") return standAsked(state.given.operating, tx, ctx, taken, uptake);
  const findings = sweepFaults(taken.fields);
  return findings.length > 0 ? fieldsRefused(findings) : draft(state, tx, ctx, taken, uptake);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export async function acceptStanding(
  state: SweepsState,
  ctx: CallContext,
  { proposal, taken: uptake }: Acceptance<StandingProposal>,
): Promise<
  Outcome<
    { readonly act: ActId | null },
    ArgumentsMalformed | ProposalUnknown | OtherProject | Exclude<TakenCode, ProjectUnknown>
  >
> {
  const seen = untaken(state, ctx, proposal);
  if (seen === null) return refuse("proposal_unknown");
  const { row, told } = seen;
  // What is taken up is what the member was told.
  const proposed = told.proposal;
  const judgedUptake = judgeUptake(STANDING_WORK, uptake);
  if (!judgedUptake.ok) throw new TypeError("sweeps: a proposal that vouches for nothing asked for own words");
  const taken = uptake.uptake === "as_proposed" ? proposed : standingProposal(uptake.content);
  // An edit does not turn one kind of act into another.
  if (taken === null || taken.of !== proposed.of) return refuse("arguments_malformed");
  // Else how it was taken up would stand where not everybody who saw it proposed can read it.
  if (taken.project !== proposed.project) return refuse("other_project");
  const machine = isSet(row.machine);
  const from: ActUptake = {
    // Whoever sees the act is told how the member said it, since else it would tell that words were hidden.
    from: { proposal, uptake: uptake.uptake, machine },
    machine: machineTexts(machine, proposed, taken),
  };
  const held = json<StandingProposal>(row.body);
  const how = uptake.uptake === "as_proposed" ? uptake : { uptake: uptake.uptake, content: taken };
  const kept: Uptake<StandingProposal> = uptakeKept(held, proposed, how);
  const theirs = theirsIn(held, proposed, kept);
  keepBrowser(state.given.fetching, ctx);
  const act = state.commit(ctx.caller, (tx) => {
    const done = takeUp(state, tx, ctx, taken, from);
    if (!done.ok) return done;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${kept.uptake}, theirs = ${theirs}, taken_by = ${ctx.caller}, taken_at = ${state.instant()}, act = ${done.value} WHERE id = ${proposal}`,
    );
    return done;
  });
  // Its project was seen a moment ago: one that is gone since takes the proposal with it.
  if (!act.ok) return act.code === "project_unknown" ? refuse("proposal_unknown") : (act as TakenRefused);
  await state.arm();
  // The watch that stood at the address may be judged against a document the caller may not see.
  return accept({ act: actSeen(state.given.acts, ctx, act.value) === null ? null : act.value });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
export async function declineStanding(
  state: SweepsState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Promise<Outcome<ProposalSetAside, ProposalUnknown | NotJoined>> {
  const seen = untaken(state, ctx, proposal);
  if (seen === null || seen.row.aside_by !== null) return refuse("proposal_unknown");
  if (projectJoined(state.given.acts, ctx, textOrNull(seen.row.project)) !== null) return refuse("not_joined");
  const at = state.instant();
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    ),
  );
  return accept({ proposal, by: ctx.caller, at, reason });
}

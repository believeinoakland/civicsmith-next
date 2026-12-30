// What is proposed from a document, by the assistant or a member, held apart until a member takes it up as their own or
// sets it aside. A proposal is told and decided only by whoever sees its act, its document and its words, and the project
// that the assistant's run was over.
import type { Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  parseAcceptance,
  parseProposed,
  parseSettingAside,
  type SetAside,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Page } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { cited } from "./citing.ts";
import { OFFICE_ACTS_WORK_KIND, parseOpen } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { type Sight, sightOf } from "./reading.ts";
import { canonical, json, memberReason, memberWhy, proposalFrom, text, textOrNull } from "./shapes.ts";
import { type ActsState, isMember, runIn, seesProject } from "./state.ts";
import { partBarred, stated } from "./stating.ts";
import { PROPOSAL } from "./tables.ts";
import { actsThere } from "./there.ts";
import { isOpen, isUntaken } from "./uptake.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export async function proposeRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Answer<
  { readonly proposal: WorkProposalId },
  | ("arguments_malformed" | C.WordsNotThere | C.TextsUnreadable)
  | Exclude<C.StatementRefused, C.NotAMember | C.AlreadySaid>
> {
  const args = parseProposed<C.StatementProposal>(input);
  if (!args.ok) return args;
  const read = proposalFrom(args.value.proposal);
  if (!read.ok) return read;
  const proposal = read.value;
  const isMembers = ctx.class === "interface";
  const refused = isMembers ? memberWhy(proposal.why) : null;
  if (refused !== null) return refused;
  for (;;) {
    const judged = await cited(state, ctx, proposal);
    if (!judged.ok) return judged;
    const act = await actsThere(state, ctx)(proposal.act);
    if (typeof act === "string") return refuse(act);
    const barred = partBarred(act, proposal.says.part);
    if (barred !== null) return refuse(barred);
    if (!judged.value.isOfNow()) continue;
    const id = newProposalId(state.given.work);
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    const project = !isMembers && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    return state.transact(ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL} (id, request, proposal, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonical(proposal)}, ${project}, ${ctx.caller}, ${isMembers ? 0 : 1}, ${state.nowOf(proposal.cites.document)})`,
      );
      return accept({ proposal: id });
    });
  }
}

/** What a proposal's row proposes, where the call may see it but for its act: its project, its document as it was
 *  read, and its words. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function proposedIn(ctx: CallContext, sight: Sight, row: Row | undefined): C.StatementProposal | null {
  if (row === undefined) return null;
  const project = textOrNull(row.project);
  if (project !== null && !seesProject(ctx, project)) return null;
  const proposal = json<C.StatementProposal | null>(row.proposal);
  if (proposal === null) return null;
  const isShown = sight.shows(proposal.cites.document, text(row.made_at) as Instant) && sight.gives(proposal.cites);
  return isShown ? proposal : null;
}

/** The proposal held under an id and as an act needs it, where the call may see all it names, its act among it; else
 *  `null`. */
async function proposalAs(
  state: ActsState,
  ctx: CallContext,
  id: string,
  isSo: (row: Row | undefined) => row is Row,
): Promise<C.StatementProposal | null> {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  const proposal = isSo(row) ? proposedIn(ctx, sightOf(state, ctx), row) : null;
  if (proposal === null) return null;
  return typeof (await actsThere(state, ctx)(proposal.act)) === "string" ? null : proposal;
}

/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. */
const asideOf = (row: Row): Pick<OpenProposal<C.StatementProposal>, "aside" | "taken"> => ({
  aside: {
    by: row.aside_by as SetAside["by"],
    at: text(row.aside_at) as Instant,
    reason: textOrNull(row.aside_reason),
  },
  ...(row.taken_as === null
    ? {}
    : { taken: { by: row.taken_by as SetAside["by"], at: text(row.taken_at) as Instant } }),
});

/** The power that an act used, or the obligation of an occurrence. */
const ofWhich = (act: C.ActAsked): string => ("power" in act ? act.power : act.obligation);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function openRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Answer<Page<OpenProposal<C.StatementProposal>>, "arguments_malformed" | "position_malformed"> {
  const args = parseOpen(input);
  if (!args.ok) return args;
  const { request, after, limit, aside, about, of } = args.value;
  const sight = sightOf(state, ctx);
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || proposedIn(ctx, sight, row) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const there = actsThere(state, ctx);
  const items: OpenProposal<C.StatementProposal>[] = [];
  for (const row of state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE seq > ${position} AND iif(${aside ? 1 : 0}, aside_by IS NOT NULL, taken_as IS NULL AND aside_by IS NULL) AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
  )) {
    const made = { by: text(row.proposer), project: textOrNull(row.project) };
    if (!isMadeAbout(state.given.work, ctx, made, about)) continue;
    const proposal = proposedIn(ctx, sight, row);
    if (proposal === null || (of !== null && ofWhich(proposal.act) !== of)) continue;
    if (typeof (await there(proposal.act)) === "string") continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: row.id as WorkProposalId,
      request: textOrNull(row.request) as OpenProposal<C.StatementProposal>["request"],
      proposal,
      by: row.proposer as CallContext["caller"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...(aside ? asideOf(row) : {}),
    });
  }
  return accept({ items, next: null });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Answer<C.Statement, "arguments_malformed" | C.ProposalUnknown | C.StatementRefused> {
  const args = parseAcceptance<C.StatementProposal>(input);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const held = await proposalAs(state, ctx, args.value.proposal, isUntaken);
  if (held === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(OFFICE_ACTS_WORK_KIND, args.value.taken);
  if (!uptake.ok) throw new TypeError(`office-acts: an uptake was refused (${uptake.code})`);
  const read = uptake.value.uptake === "as_proposed" ? accept(held) : proposalFrom(uptake.value.content);
  if (!read.ok) return read;
  const { why, ...given } = read.value;
  if (canonical(given.act) !== canonical(held.act) || given.says.part !== held.says.part)
    return refuse("arguments_malformed");
  // What the proposal says already is its proposer's, and is taken as it stands.
  const refused = why === held.why ? null : memberWhy(why);
  if (refused !== null) return refused;
  const { proposal: id } = args.value;
  const { document } = given.cites;
  return stated(state, ctx, given, { id, document, uptake: uptake.value as unknown as JsonValue });
}

// canon:3c03sk — Proposal
export async function setAsideRun(
  state: ActsState,
  ctx: CallContext,
  input: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "text_malformed" | C.NotAMember | C.ProposalUnknown> {
  const args = parseSettingAside(input);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
  const why = reason === null ? null : memberReason(reason);
  if (why !== null && !why.ok) return why;
  if ((await proposalAs(state, ctx, proposal, isOpen)) === null) return refuse("proposal_unknown");
  return state.transact(ctx, (tx) => {
    const [row] = runIn(tx, sql`SELECT * FROM ${PROPOSAL} WHERE id = ${proposal}`);
    if (!isOpen(row)) return refuse("proposal_unknown");
    const at = state.now();
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

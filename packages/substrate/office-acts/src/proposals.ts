// What is proposed from a document, by the assistant or a member, held apart until a member takes it up as their own or
// sets it aside. A proposal is told and decided only by whoever sees its act, its document and its words, and the project
// that the assistant's run was over.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import { sightOf } from "./reading.ts";
import { canonical, machineWhy, memberReason, proposalFrom, text, textOrNull, whyTaken } from "./shapes.ts";
import { type ActsState, isMember, runIn } from "./state.ts";
import { partBarred, stated } from "./stating.ts";
import { PROPOSAL } from "./tables.ts";
import { actsThere } from "./there.ts";
import { actKept, tellingTo } from "./told.ts";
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
  const isMembers = ctx.class === "interface";
  const read = proposalFrom(args.value.proposal, isMembers ? memberReason : machineWhy);
  if (!read.ok) return read;
  const proposal = read.value;
  for (;;) {
    const judged = await cited(state, ctx, proposal);
    if (!judged.ok) return judged;
    const act = await actsThere(state, ctx)(proposal.act);
    if (typeof act === "string") return refuse(act);
    const barred = partBarred(act, proposal.says.part);
    if (barred !== null) return refuse(barred);
    if (!judged.value.isOfNow()) continue;
    const id = newProposalId(state.given.work);
    const held = { ...proposal, act: actKept(state, ctx, proposal.act) };
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    const project = !isMembers && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    return state.transact(ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL} (id, request, proposal, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonical(held)}, ${project}, ${ctx.caller}, ${isMembers ? 0 : 1}, ${state.nowOf(proposal.cites.document)})`,
      );
      return accept({ proposal: id });
    });
  }
}

/** The proposal held under an id and as an act needs it, as the call is told it, where it may see all it names, its act
 *  among it; else `null`. */
async function proposalAs(
  state: ActsState,
  ctx: CallContext,
  id: string,
  isSo: (row: Row | undefined) => row is Row,
): Promise<C.StatementProposal | null> {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  const told = isSo(row) ? tellingTo(state, ctx, sightOf(state, ctx))(row) : null;
  if (told === null) return null;
  return typeof (await actsThere(state, ctx)(told.proposal.act)) === "string" ? null : told.proposal;
}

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
  for (;;) {
    const first = tellingTo(state, ctx, sightOf(state, ctx));
    const there = actsThere(state, ctx);
    const isThere = async ({ act }: C.StatementProposal) => typeof (await there(act)) !== "string";
    let position = 0;
    if (after !== null) {
      const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
      const told = first(row);
      if (row === undefined || told === null || !(await isThere(told.proposal))) return refuse("position_malformed");
      position = Number(row.seq);
    }
    // One more than are answered is looked for, which tells whether there is a next page.
    const found: string[] = [];
    for (const row of state.rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE seq > ${position} AND iif(${aside ? 1 : 0}, aside_by IS NOT NULL, taken_as IS NULL AND aside_by IS NULL) AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
    )) {
      if (found.length > limit) break;
      const made = { by: text(row.proposer), project: textOrNull(row.project) };
      if (!isMadeAbout(state.given.work, ctx, made, about)) continue;
      const proposal = first(row)?.proposal;
      if (proposal === undefined || (of !== null && ofWhich(proposal.act) !== of)) continue;
      if (await isThere(proposal)) found.push(text(row.id));
    }
    // An act may be waited for, so all of them are read and told once more in the turn that answers.
    const items = toldNow(state, ctx, found, aside);
    if (items === null) continue;
    const page = items.slice(0, limit);
    return accept({ items: page, next: items.length > limit ? (page.at(-1)?.id ?? null) : null });
  }
}

/** The proposals of those ids as the call is told them now; or `null` where one is no longer in the list it was found
 *  in. */
function toldNow(
  state: ActsState,
  ctx: CallContext,
  ids: readonly string[],
  aside: boolean,
): readonly OpenProposal<C.StatementProposal>[] | null {
  const telling = tellingTo(state, ctx, sightOf(state, ctx));
  const items: OpenProposal<C.StatementProposal>[] = [];
  for (const row of state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE id IN (SELECT value FROM json_each(${canonical(ids)})) ORDER BY seq`,
  )) {
    const told = (aside ? row.aside_by !== null : isOpen(row)) ? telling(row) : null;
    if (told === null) return null;
    items.push({
      id: row.id as WorkProposalId,
      request: textOrNull(row.request) as OpenProposal<C.StatementProposal>["request"],
      by: row.proposer as CallContext["caller"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...told,
      ...(row.taken_as === null
        ? {}
        : { taken: { by: row.taken_by as SetAside["by"], at: text(row.taken_at) as Instant } }),
    });
  }
  return items.length === ids.length ? items : null;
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
  // What is taken up, and corrected, is what the member was told.
  const told = await proposalAs(state, ctx, args.value.proposal, isUntaken);
  if (told === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(OFFICE_ACTS_WORK_KIND, args.value.taken);
  if (!uptake.ok) throw new TypeError(`office-acts: an uptake was refused (${uptake.code})`);
  const read =
    uptake.value.uptake === "as_proposed" ? accept(told) : proposalFrom(uptake.value.content, whyTaken(told.why));
  if (!read.ok) return read;
  // What they were told names the event by the id they know it by, and what they send may name it by the one that stands.
  const content = { ...read.value, act: actKept(state, ctx, read.value.act) };
  if (canonical(content.act) !== canonical(told.act) || content.says.part !== told.says.part)
    return refuse("arguments_malformed");
  const { why: _, ...given } = content;
  const taken = uptake.value.uptake === "as_proposed" ? uptake.value : { ...uptake.value, content };
  return stated(state, ctx, given, { id: args.value.proposal, document: given.cites.document, uptake: taken });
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
    if (!isOpen(row) || tellingTo(state, ctx, sightOf(state, ctx))(row) === null) return refuse("proposal_unknown");
    const at = state.now();
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

// What the assistant proposes, held apart from the guides and labeled until a member takes it up or sets it aside;
// one set aside may be taken up later.
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type OwnWordsRequired,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  type SetAside,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  Guide,
  GuideProposal,
  GuideTextCode,
  GuideUnknown,
  Page,
  PositionMalformed,
  ProposalUnknown,
} from "../contract.ts";
import { type CodeOf, hold } from "./acts.ts";
import { workKindOf } from "./declare.ts";
import { isLeftWhole, tellingTo } from "./free-words.ts";
import { type Listed, pageOf, viewerOf } from "./held.ts";
import { addsNoWords, textRefusals } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { guideProposal, json, textOrNull } from "./shapes.ts";
import { basisRefusals, first, keepsBasis, mayContribute, type Refusals } from "./standing.ts";
import { add, type GuidesState, runIn } from "./state.ts";
import { ASIDE_REASON, PROPOSAL, PROPOSAL_TEXT } from "./tables.ts";

/** The proposals a call may see: one sent in a run over a project only where that project is in its sight; and to the
 *  assistant, only those of its own run. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
function seen(ctx: CallContext, row: Row): boolean {
  const { projects } = ctx.sight;
  if (row.project !== null && projects !== "all" && !projects.some((project) => project === row.project)) return false;
  return ctx.class !== "assistant" || (ctx.run !== null && row.run === ctx.run.id);
}

/** A proposal with its text (`body`) and why it was set aside (`reason`), each `NULL` once expunged, as the call is told it,
 *  whether or not it sees the project of its run; `null` for one it isn't told of, and for none. */
export const rowTold = (state: GuidesState, ctx: CallContext, id: string): Row | null => {
  const [row] = state.rows(
    sql`SELECT p.*, x.body, r.reason FROM ${PROPOSAL} AS p LEFT JOIN ${PROPOSAL_TEXT} AS x ON x.proposal = p.id LEFT JOIN ${ASIDE_REASON} AS r ON r.proposal = p.id WHERE p.id = ${id}`,
  );
  return row === undefined ? null : tellingTo(state, ctx)(row);
};
/** The same of one that the call may see: the only way to a proposal for a call. */
export const proposalRow = (state: GuidesState, ctx: CallContext, id: string): Row | null => {
  const row = rowTold(state, ctx, id);
  return row !== null && seen(ctx, row) ? row : null;
};

// ---- receiving ----

// canon:3c03sk — Proposal
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function proposeGuideRun(
  state: GuidesState,
  ctx: CallContext,
  { request, proposal }: Proposed<GuideProposal>,
): Promise<Outcome<{ readonly proposal: WorkProposalId }, GuideTextCode | GuideUnknown>> {
  const viewer = await viewerOf(state, ctx);
  const id = newProposalId(state.given.work);
  const run = ctx.run === null ? null : ctx.run.id;
  const project = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
  return state.act<{ readonly proposal: WorkProposalId }, GuideTextCode | GuideUnknown>(ctx.caller, (tx) => {
    const refused =
      first(textRefusals(proposal.body, state.judges)) ?? first(basisRefusals(state, viewer, proposal.basedOn));
    if (refused !== null) return refuse(refused);
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposer, machine, run, project, made_at) VALUES (${id}, ${request}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${run}, ${project}, ${state.now()})`,
    );
    add(tx, PROPOSAL_TEXT, { proposal: id, project, body: canonicalJson(proposal as JsonValue) });
    return accept({ proposal: id });
  });
}

// ---- the open ones, and those set aside ----

/** How many proposals are read from storage at a time. */
const BATCH = 25;

/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const asideOf = (row: Row): Pick<OpenProposal<GuideProposal>, "aside" | "taken"> => ({
  aside: {
    by: String(row.aside_by) as SetAside["by"],
    at: String(row.aside_at) as Instant,
    reason: textOrNull(row.reason),
  },
  ...(row.uptake === null
    ? {}
    : { taken: { by: String(row.taken_by) as SetAside["by"], at: String(row.taken_at) as Instant } }),
});

function* listed(
  state: GuidesState,
  ctx: CallContext,
  { request, aside = false, about = null }: ProposalsAsked,
  after: number,
): Generator<Listed<OpenProposal<GuideProposal>>> {
  const tells = tellingTo(state, ctx);
  for (let from = after; ; ) {
    const rows = state.rows(
      sql`SELECT p.*, x.body, r.reason FROM ${PROPOSAL} AS p JOIN ${PROPOSAL_TEXT} AS x ON x.proposal = p.id LEFT JOIN ${ASIDE_REASON} AS r ON r.proposal = p.id WHERE iif(${aside ? 1 : 0}, p.aside_by IS NOT NULL, p.uptake IS NULL AND p.aside_by IS NULL) AND p.seq > ${from} AND (${request} IS NULL OR p.request = ${request}) ORDER BY p.seq LIMIT ${BATCH}`,
    );
    for (const held of rows) {
      const made = { by: String(held.proposer), project: textOrNull(held.project) };
      if (!seen(ctx, held) || !isMadeAbout(state.given.work, ctx, made, about)) continue;
      const row = tells(held);
      if (row === null) continue;
      const id = String(row.id) as WorkProposalId;
      const body = String(row.body);
      yield {
        position: id,
        item: () => ({
          id,
          request: textOrNull(row.request) as WorkRequestId | null,
          proposal: json<GuideProposal>(body),
          by: String(row.proposer) as CallContext["caller"],
          machine: Number(row.machine) === 1,
          at: String(row.made_at) as Instant,
          ...(aside ? asideOf(row) : {}),
        }),
      };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.seq);
  }
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function openGuideProposalsRun(
  state: GuidesState,
  ctx: CallContext,
  asked: ProposalsAsked,
): Promise<Outcome<Page<OpenProposal<GuideProposal>>, PositionMalformed>> {
  const { after, limit } = asked;
  const from = after === null ? null : proposalRow(state, ctx, after);
  if (after !== null && from === null) return refuse("position_malformed");
  return accept(pageOf(listed(state, ctx, asked, from === null ? 0 : Number(from.seq)), limit));
}

// ---- deciding one ----

/** A proposal that the call may see and take up, set aside or not, or `null`; one whose text is expunged is decided no
 *  more. */
function untaken(state: GuidesState, ctx: CallContext, id: string): GuideProposal | null {
  const row = proposalRow(state, ctx, id);
  return row === null || row.uptake !== null || row.body === null ? null : json<GuideProposal>(row.body);
}

/** What an acceptance would write: what was proposed, or the member's own content; `null` for content of no such type. */
const taken = (held: GuideProposal, { taken: uptake }: Acceptance<GuideProposal>): GuideProposal | null =>
  uptake.uptake === "as_proposed" ? held : guideProposal(uptake.content);

type AcceptCode =
  ArgumentsMalformed | CapabilityMissing | ProposalUnknown | OwnWordsRequired | GuideTextCode | GuideUnknown;

export function* acceptRefusals(
  state: GuidesState,
  ctx: CallContext,
  args: Acceptance<GuideProposal>,
): Refusals<AcceptCode> {
  yield* mayContribute(state, ctx);
  const held = untaken(state, ctx, args.proposal);
  if (held === null) return yield "proposal_unknown";
  const content = taken(held, args);
  if (content === null) return yield "arguments_malformed";
  // Judged as a procedure guide where either is one, so that no edit turns one kind into the other; and a text that is
  // the machine's throughout is not a member's own, whatever the acceptance says of it.
  // canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
  const vouches = held.body.purpose === "procedure" || content.body.purpose === "procedure";
  const judged = judgeUptake(workKindOf(vouches ? "procedure" : "reading"), args.taken);
  if (!judged.ok) yield judged.code;
  else if (vouches && addsNoWords(content.body, held.body)) yield "own_words_required";
  yield* textRefusals(content.body, state.judges);
  if (!keepsBasis(content.basedOn, held.basedOn))
    yield* basisRefusals(state, { own: ctx.caller, assistant: false }, content.basedOn);
}

/** Writes the guide as the member's own and marks the proposal taken up, in one commit. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const acceptGuideProposalRun = (
  state: GuidesState,
  ctx: CallContext,
  args: Acceptance<GuideProposal>,
): Outcome<Guide, AcceptCode> =>
  state.act<Guide, AcceptCode>(ctx.caller, (tx) => {
    const refused = first(acceptRefusals(state, ctx, args));
    if (refused !== null) return refuse(refused);
    const held = untaken(state, ctx, args.proposal);
    const content = held === null ? null : taken(held, args);
    if (held === null || content === null) throw new TypeError("guides: a proposal judged untaken was not read");
    const { uptake } = args.taken;
    const began = { proposal: args.proposal, uptake };
    const guide = hold(state, tx, ctx, content.body, { origin: "member" }, content.basedOn, began);
    const theirs = uptake === "as_proposed" || isLeftWhole(held, content) ? 1 : 0;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${uptake}, theirs = ${theirs}, taken_by = ${ctx.caller}, taken_at = ${guide.at}, guide = ${guide.id} WHERE id = ${args.proposal}`,
    );
    return accept(guide);
  });

export function* setAsideRefusals(state: GuidesState, ctx: CallContext, { proposal }: SettingAside) {
  yield* mayContribute(state, ctx);
  if (untaken(state, ctx, proposal) === null || proposalRow(state, ctx, proposal)?.aside_by !== null)
    yield "proposal_unknown" as const;
}

type SetAsideCode = CodeOf<ReturnType<typeof setAsideRefusals>>;

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideGuideProposalRun = (
  state: GuidesState,
  ctx: CallContext,
  args: SettingAside,
): Outcome<ProposalSetAside, SetAsideCode> =>
  state.act<ProposalSetAside, SetAsideCode>(ctx.caller, (tx) => {
    const refused = first(setAsideRefusals(state, ctx, args));
    if (refused !== null) return refuse(refused);
    const { proposal, reason } = args;
    const at = state.now();
    const project = proposalRow(state, ctx, proposal)?.project ?? null;
    runIn(tx, sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at} WHERE id = ${proposal}`);
    if (reason !== null) add(tx, ASIDE_REASON, { proposal, project, reason });
    return accept({ proposal, by: ctx.caller, at, reason });
  });

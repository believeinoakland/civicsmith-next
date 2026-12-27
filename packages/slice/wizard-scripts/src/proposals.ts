// What the assistant proposes: asked for through `kernel/work`, held apart from the scripts, and decided once by a
// member's act.

import type { Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  judgeUptake,
  newProposalId,
  newRequestId,
  type OpenProposal,
  type ProposalSetAside,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Act, type ArgsOf, type CodesOf, held, notApproved, words, write } from "./acts.ts";
import { SCRIPT_WORK } from "./declare.ts";
import { cleaned, drafted, usable, within } from "./judge.ts";
import { actRefused, add, runIn, type State, standingOf } from "./state.ts";
import { ASIDE_REASON, ASKED, DECISION, PROPOSAL, PROPOSED, SOURCE } from "./tables.ts";
import { accept, must, refuse, SCRIPT_LIMITS, textOf } from "./values.ts";

// ---- asking ----

type AskCode = CodesOf<typeof C.askForScript>;
/** What this package itself refuses an asking for. */
type AskRefused = NonNullable<ReturnType<typeof notApproved>> | C.TextMalformed | C.VersionUnknown | C.ScriptWordsGone;
function judgeAsk(
  state: State,
  ctx: CallContext,
  { wish, from }: ArgsOf<typeof C.askForScript>,
): Outcome<C.ScriptAsked, AskRefused> {
  const refused = from === null ? actRefused(state, ctx) : notApproved(state, ctx, from.script);
  if (refused !== null) return refuse(refused);
  const said = textOf(wish, SCRIPT_LIMITS.wish, true);
  const wished = said.ok ? said.value : null;
  if (wished === null) return refuse("text_malformed");
  if (from === null) return accept({ wish: wished, from });
  const one = held(state, from.script);
  const body = words(state, one, from.version);
  return body.ok
    ? accept({ wish: wished, from: { script: one.script, version: from.version, body: body.value } })
    : body;
}
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export async function askRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.askForScript>,
): Promise<Outcome<{ readonly request: string }, AskCode, OffendingItems>> {
  const asked = judgeAsk(state, ctx, args);
  if (!asked.ok) return asked;
  const { from } = asked.value;
  const id = newRequestId(state.given.work);
  // Before the request goes out, so that no proposal answers one whose start isn't known.
  if (from !== null)
    state.transact(ctx, (tx) => {
      runIn(tx, sql`INSERT INTO ${ASKED} (request, script) VALUES (${id}, ${from.script})`);
      return accept(true);
    });
  const taken = await askForWork(state.given.work, ctx, SCRIPT_WORK[0], asked.value, null, id);
  if (taken.ok) return taken;
  if (from !== null)
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${ASKED} WHERE request = ${id}`);
      return accept(true);
    });
  const { code } = taken;
  if (code === "kind_not_asked") throw new TypeError("wizard-scripts: its own kind of work isn't bound");
  return refuse(code);
}
export const foreseeAsk = async (state: State, ctx: CallContext, args: ArgsOf<typeof C.askForScript>) => {
  const asked = judgeAsk(state, ctx, args);
  return asked.ok ? [] : [{ code: asked.code }];
};

// ---- a proposal held ----

export type Kept = { readonly row: Row; readonly id: WorkProposalId; readonly proposal: C.ScriptProposal | null };
const kept = (row: Row): Kept => ({
  row,
  id: String(row.proposal) as WorkProposalId,
  proposal:
    row.body === null
      ? null
      : {
          script: row.script === null ? null : String(row.script),
          body: JSON.parse(String(row.body)) as C.ScriptBody,
        },
});
// canon:yw3b6b — A hidden project answers as an id that names nothing
const isSeen = ({ sight }: CallContext, { project }: Row): boolean =>
  project === null || sight.projects === "all" || sight.projects.some((one) => one === project);
/** The project whose thinking a proposal is, or `null`. */
export const projectOf = ({ row }: Kept): string | null => (row.project === null ? null : String(row.project));
/** The scripts a proposal may say the words of: the one it is for, and the one its request started from. */
export function sourcesOf(state: State, { row }: Kept): ReadonlySet<string> {
  const from = state.rows(sql`SELECT script FROM ${ASKED} WHERE request = ${row.request ?? null}`);
  return new Set([row, ...from].flatMap(({ script }) => (script === null ? [] : [String(script)])));
}
/** The only way from a proposal's id, as somebody names it, to the proposal, decided or not. */
export function proposalSeen(state: State, ctx: CallContext, id: string): Kept | null {
  const [row] = state.rows(
    sql`SELECT p.*, t.body FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} t ON t.proposal = p.proposal WHERE p.proposal = ${id}`,
  );
  return row === undefined || !isSeen(ctx, row) ? null : kept(row);
}
function openOne(state: State, ctx: CallContext, id: string): (Kept & { readonly proposal: C.ScriptProposal }) | null {
  const one = proposalSeen(state, ctx, id);
  if (one === null || one.proposal === null) return null;
  const decided = state.rows(sql`SELECT 1 AS decided FROM ${DECISION} WHERE proposal = ${one.id}`).length > 0;
  return decided ? null : { ...one, proposal: one.proposal };
}

// canon:3c03sk — Proposal
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export async function proposeRun(
  state: State,
  ctx: CallContext,
  { request, proposal }: ArgsOf<typeof C.proposeScript>,
) {
  return state.transact(ctx, (tx) => {
    const into = proposal.script === null ? null : standingOf(state, proposal.script);
    if (proposal.script !== null && into === null) return refuse("script_unknown");
    const body = cleaned(proposal.body);
    if (!body.ok) return body;
    const sound = usable(state, null, body.value, into?.script ?? null);
    // With no acts to judge by, none is found missing.
    if (!sound.ok) return sound as typeof sound & { readonly code: Exclude<C.ScriptFaultCode, C.ActUnknown> };
    const id = newProposalId(state.given.work);
    const over = ctx.run?.context;
    const project = over?.kind === "project" ? over.item : null;
    add(tx, PROPOSAL, {
      proposal: id,
      request,
      script: into?.script ?? null,
      project,
      machine: ctx.class === "assistant" ? 1 : 0,
      by_actor: ctx.caller,
      at: state.instant(),
    });
    add(tx, PROPOSED, { proposal: id, project, body: canonicalJson(body.value) });
    return accept({ proposal: id });
  });
}

const BATCH = 50;
export async function openRun(state: State, ctx: CallContext, asked: ArgsOf<typeof C.openScriptProposals>) {
  const from = asked.after === null ? null : proposalSeen(state, ctx, asked.after);
  if (asked.after !== null && from === null) return refuse("arguments_malformed");
  let after = Number(from?.row.write_order ?? -1);
  const items: OpenProposal<C.ScriptProposal>[] = [];
  for (;;) {
    const batch = state.rows(
      sql`SELECT p.*, t.body FROM ${PROPOSAL} p JOIN ${PROPOSED} t ON t.proposal = p.proposal LEFT JOIN ${DECISION} d ON d.proposal = p.proposal WHERE d.proposal IS NULL AND p.write_order > ${after} AND (${asked.request} IS NULL OR p.request = ${asked.request}) ORDER BY p.write_order LIMIT ${BATCH}`,
    );
    for (const row of batch) {
      const { id, proposal } = kept(row);
      if (proposal === null || !isSeen(ctx, row)) continue;
      const last = items.at(-1);
      if (last !== undefined && items.length === asked.limit) return accept({ items, next: last.id });
      items.push({
        id,
        request: row.request as OpenProposal<C.ScriptProposal>["request"],
        proposal,
        by: String(row.by_actor) as CallContext["caller"],
        machine: Number(row.machine) === 1,
        at: String(row.at) as OpenProposal<C.ScriptProposal>["at"],
      });
    }
    const last = batch.at(-1);
    if (last === undefined || batch.length < BATCH) return accept({ items, next: null });
    after = Number(last.write_order);
  }
}

// ---- deciding ----

const decide = (state: State, tx: Transaction, ctx: CallContext, one: Kept, script: string | null) => {
  const at = state.instant();
  add(tx, DECISION, { proposal: one.id, project: projectOf(one), script, by_actor: ctx.caller, at });
  return at;
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const acceptAct: Act<
  ArgsOf<typeof C.acceptScriptProposal>,
  { readonly script: C.ScriptId; readonly version: number },
  CodesOf<typeof C.acceptScriptProposal>
> = {
  standing: null,
  judge(state, ctx, args) {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = openOne(state, ctx, args.proposal);
    if (one === null) return refuse("proposal_unknown");
    const taken = must(judgeUptake(SCRIPT_WORK[0], args.taken), "taking up a kind that vouches for nothing");
    const content = "content" in taken ? taken.content : one.proposal;
    const barred = content.script === null ? null : notApproved(state, ctx, content.script);
    if (barred !== null) return refuse(barred);
    const into = content.script === null ? null : held(state, content.script);
    const body = cleaned(content.body);
    if (!body.ok) return body;
    const same = within(body.value, one.proposal.body);
    if (!same.ok) return same;
    const sound = drafted(state, ctx, body.value, into?.script ?? null);
    if (!sound.ok) return sound;
    return accept((tx) => {
      const began = { proposal: one.id, machine: Number(one.row.machine) === 1, uptake: taken.uptake };
      const written = write(state, tx, ctx, into, body.value, { how: "proposed", began });
      for (const source of sourcesOf(state, one))
        if (source !== written.script) add(tx, SOURCE, { ...written, source });
      decide(state, tx, ctx, one, written.script);
      return written;
    });
  },
};

export const setAsideAct: Act<
  ArgsOf<typeof C.setAsideScriptProposal>,
  ProposalSetAside,
  CodesOf<typeof C.setAsideScriptProposal>
> = {
  standing: null,
  judge(state, ctx, args) {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = openOne(state, ctx, args.proposal);
    if (one === null) return refuse("proposal_unknown");
    const said = textOf(args.reason, SCRIPT_LIMITS.reason, true);
    if (!said.ok) return said;
    const reason = said.value;
    return accept((tx) => {
      const at = decide(state, tx, ctx, one, null);
      if (reason !== null) add(tx, ASIDE_REASON, { proposal: one.id, project: projectOf(one), reason });
      return { proposal: one.id, by: ctx.caller, at, reason };
    });
  },
};

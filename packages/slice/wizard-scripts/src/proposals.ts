// What the assistant proposes: asked for through `kernel/work`, held apart from the scripts, and taken up or set
// aside by a member's act; one set aside may be taken up later.

import type { Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  newRequestId,
  type OpenProposal,
  type ProposalSetAside,
  type SetAside,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Act, type ArgsOf, type CodesOf, held, notApproved, words, write } from "./acts.ts";
import { SCRIPT_WORK } from "./declare.ts";
import { isTheAis, type Sent, tellingTo } from "./free-words.ts";
import { cleaned, drafted, usable, within } from "./judge.ts";
import { actRefused, add, runIn, type State, standingOf } from "./state.ts";
import { ASIDE_REASON, ASKED, DECISION, PROPOSAL, PROPOSED, SOURCE, TAKEN } from "./tables.ts";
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

export type Kept = Sent & { readonly row: Row; readonly id: WorkProposalId };
export const kept = (row: Row): Kept => ({
  row,
  id: String(row.proposal) as WorkProposalId,
  by: String(row.by_actor),
  machine: Number(row.machine) === 1,
  at: String(row.at) as Sent["at"],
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
const projectOf = ({ row }: Kept): string | null => (row.project === null ? null : String(row.project));
/** What a hold on a proposal's words is asked of: the project it is kept to, and `null`, the whole store, for one of no
 *  project and for an AI's own words, which may rest on whatever its run had read. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const heldOver = (state: State, one: Kept): string | null => (isTheAis(state, one) ? null : projectOf(one));
/** The scripts a proposal may say the words of: the one it is for, and the one its request started from. */
export function sourcesOf(state: State, { row }: Kept): ReadonlySet<string> {
  const from = state.rows(sql`SELECT script FROM ${ASKED} WHERE request = ${row.request ?? null}`);
  return new Set([row, ...from].flatMap(({ script }) => (script === null ? [] : [String(script)])));
}
/** The only way from a proposal's id, as somebody names it, to the proposal, decided or not, its text held or gone. One
 *  that the call isn't told of is none. */
export function proposalSeen(state: State, ctx: CallContext, id: string): Kept | null {
  const [row] = state.rows(
    sql`SELECT p.*, t.body FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} t ON t.proposal = p.proposal WHERE p.proposal = ${id}`,
  );
  if (row === undefined || !isSeen(ctx, row)) return null;
  const one = kept(row);
  return tellingTo(state, ctx)(one, {}) === null ? null : one;
}
type Untaken = Kept & { readonly proposal: C.ScriptProposal; readonly isAside: boolean };
/** A proposal that the call may see and take up, set aside or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function untakenOne(state: State, ctx: CallContext, id: string): Untaken | null {
  const one = proposalSeen(state, ctx, id);
  if (one === null || one.proposal === null) return null;
  const [decided] = state.rows(
    sql`SELECT ifnull(d.script, t.script) AS became FROM ${DECISION} d LEFT JOIN ${TAKEN} t ON t.proposal = d.proposal WHERE d.proposal = ${one.id}`,
  );
  if (decided !== undefined && decided.became !== null) return null;
  return { ...one, proposal: one.proposal, isAside: decided !== undefined };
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

/** What became of a proposal that was set aside, from a row that has it; nothing of an open one. */
function asideOf(row: Row): Pick<OpenProposal<C.ScriptProposal>, "aside" | "taken"> {
  if (row.aside_by === null) return {};
  const who = (by: Row[string] | undefined, at: Row[string] | undefined) => ({
    by: String(by) as SetAside["by"],
    at: String(at) as SetAside["at"],
  });
  const aside = { ...who(row.aside_by, row.aside_at), reason: row.reason === null ? null : String(row.reason) };
  return { aside, ...(row.taken_by === null ? {} : { taken: who(row.taken_by, row.taken_at) }) };
}

const BATCH = 50;
export async function openRun(state: State, ctx: CallContext, asked: ArgsOf<typeof C.openScriptProposals>) {
  const from = asked.after === null ? null : proposalSeen(state, ctx, asked.after);
  if (asked.after !== null && from === null) return refuse("arguments_malformed");
  const { aside = false, about = null } = asked;
  let after = Number(from?.row.write_order ?? -1);
  const items: OpenProposal<C.ScriptProposal>[] = [];
  const tells = tellingTo(state, ctx);
  for (;;) {
    const batch = state.rows(
      sql`SELECT p.*, t.body, d.by_actor AS aside_by, d.at AS aside_at, r.reason, k.by_actor AS taken_by, k.at AS taken_at FROM ${PROPOSAL} p JOIN ${PROPOSED} t ON t.proposal = p.proposal LEFT JOIN ${DECISION} d ON d.proposal = p.proposal LEFT JOIN ${ASIDE_REASON} r ON r.proposal = p.proposal LEFT JOIN ${TAKEN} k ON k.proposal = p.proposal WHERE iif(${aside ? 1 : 0}, d.proposal IS NOT NULL AND d.script IS NULL, d.proposal IS NULL) AND p.write_order > ${after} AND (${asked.request} IS NULL OR p.request = ${asked.request}) ORDER BY p.write_order LIMIT ${BATCH}`,
    );
    for (const row of batch) {
      const one = kept(row);
      const { id, proposal, by, machine, at } = one;
      if (proposal === null || !isSeen(ctx, row)) continue;
      if (!isMadeAbout(state.given.work, ctx, { by, project: projectOf(one) }, about)) continue;
      const decided = tells(one, asideOf(row));
      if (decided === null) continue;
      const last = items.at(-1);
      if (last !== undefined && items.length === asked.limit) return accept({ items, next: last.id });
      items.push({
        id,
        request: row.request as OpenProposal<C.ScriptProposal>["request"],
        proposal,
        by: by as CallContext["caller"],
        machine,
        at,
        ...decided,
      });
    }
    const last = batch.at(-1);
    if (last === undefined || batch.length < BATCH) return accept({ items, next: null });
    after = Number(last.write_order);
  }
}

// ---- deciding ----

const decide = (state: State, tx: Transaction, ctx: CallContext, one: Untaken, script: string | null) => {
  const at = state.instant();
  add(tx, one.isAside ? TAKEN : DECISION, {
    proposal: one.id,
    project: projectOf(one),
    script,
    by_actor: ctx.caller,
    at,
  });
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
    const one = untakenOne(state, ctx, args.proposal);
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
      const began = { proposal: one.id, machine: one.machine, uptake: taken.uptake };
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
    const one = untakenOne(state, ctx, args.proposal);
    if (one === null || one.isAside) return refuse("proposal_unknown");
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

// How much of what the assistant proposed was used: what it sent, by the op that holds each, and which of those members
// cited, by the reader that the holder registered. What became of a proposal is never kept here.
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
import type { CallContext, OpName } from "@civicsmith/kernel-ops";
import { type PackageName, sql } from "@civicsmith/kernel-store";
import type { ProposedAs } from "@civicsmith/slice-run-kinds";
import type * as C from "../contract.ts";
import { look } from "./declare.ts";
import { parseCited } from "./parsing.ts";
import { counted, type Proposal } from "./read.ts";
import { answersOf, inSession, overSeen, type Run, runAt, runFor, seenAs } from "./runs.ts";
import { State } from "./state.ts";
import { RUN } from "./tables.ts";
import { ownerOfOp, toolNamed } from "./tools.ts";
import { accept, refuse } from "./values.ts";

export const registerProposalsCited: typeof C.registerProposalsCited = (assistant, owner, reader) => {
  const { cited } = State.of(assistant);
  if (cited.has(owner)) return refuse("cited_registered");
  cited.set(owner, reader);
  return accept(true);
};

/** What a run proposed that the call may see. One still being sent is not yet, and one that its holder had already is
 *  no proposal of the run's. */
const proposedBy = (state: State, ctx: CallContext, run: Run): readonly Proposal[] =>
  answersOf(state, run)
    .flatMap(({ answer }) => counted(state, ctx, run, answer).proposals)
    .filter((one) => one.state === "held" || one.state === "not_known");

const ownerOf = (state: State, op: OpName): PackageName | null => {
  const tool = toolNamed(state.given.tools, op);
  return tool === null ? null : ownerOfOp(tool.op);
};

export const proposedAndCited: typeof C.proposedAndCited = look("proposed_and_cited", parseCited);
export async function tellsCited(
  state: State,
  ctx: CallContext,
  asked: { readonly run: string } | { readonly project: string },
) {
  if (!inSession(ctx)) return refuse("not_a_session");
  let runs: readonly Run[];
  if ("run" in asked) {
    const seen = runFor(state, ctx, asked.run);
    if (seen === null) return refuse("run_absent");
    runs = [seen.run];
  } else {
    if (overSeen(state, ctx, { kind: "project", item: asked.project as never }) === null)
      return refuse("subject_absent");
    runs = state
      .rows(sql`SELECT n FROM ${RUN} WHERE project = ${asked.project} AND run IS NOT NULL ORDER BY n`)
      .flatMap(({ n }) => runAt(state, Number(n)) ?? [])
      .filter((run) => seenAs(state, ctx, run) !== null);
  }
  const by = new Map<OpName, Proposal[]>();
  for (const run of runs)
    for (const one of proposedBy(state, ctx, run)) by.set(one.op, [...(by.get(one.op) ?? []), one]);
  return accept(
    [...by].flatMap(([op, proposals]) => {
      const owner = ownerOf(state, op);
      const reader = owner === null ? undefined : state.cited.get(owner);
      const held = proposals.filter(({ as }) => as !== null);
      if (reader === undefined) return [{ by: op, proposed: proposals.length, cited: 0, notKnown: proposals.length }];
      const answers = reader(
        ctx,
        held.map(({ as }) => as as NonNullable<ProposedAs>),
      );
      // One its holder says the call may not see is in no figure.
      const seen = held.flatMap((_one, at) => answers[at] ?? []);
      const notKnown = proposals.length - held.length;
      const proposed = seen.length + notKnown;
      return proposed === 0 ? [] : [{ by: op, proposed, cited: seen.filter((cited) => cited).length, notKnown }];
    }),
  );
}

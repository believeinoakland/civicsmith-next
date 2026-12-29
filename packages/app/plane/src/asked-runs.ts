// What the feed is told of the assistant for a request that a member asked for: how the run stands that has it, and
// whether the assistant could take it. Both are asked in the member's own call, so they tell no more than that member may
// see, and neither is kept.
import type { PositionReader, ProjectId } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { myAi, type ServedBy } from "@civicsmith/slice-ai-use";
import { type AssistantRunState, type AssistantStart, runOfRequest, runProgress } from "@civicsmith/slice-assistant";
import { type Inquiries, questionOf } from "@civicsmith/slice-inquiry";
import { gate, type ProjectStances } from "@civicsmith/slice-project-stances";
import type { WorkTaken } from "@civicsmith/slice-run-kinds";
import { ANALYSIS_WORK_KINDS } from "@civicsmith/substrate-analysis-proposals";
import type { AskedRun, AskedRunReader, AssistsReader } from "@civicsmith/ui-feed";
import { told } from "./asked.ts";

type RunWaits = Extract<AssistantRunState, { readonly state: "waiting" }>["wait"]["for"];
type RunEnds = Extract<AssistantRunState, { readonly state: "ended" }>["end"]["why"];
type Ended = Extract<AskedRun, { readonly stands: "ended" }>["says"];
/** What each wait asks of the run's member, `null` where the run goes on by itself. */
const WAITS: { readonly [W in RunWaits]: "run_estimate" | "run_waits" | null } = {
  estimate: "run_estimate",
  payer: "run_waits",
  recipient: "run_waits",
  provider_down: "run_waits",
  member: "run_waits",
  login: "run_waits",
  until: null,
  captures: null,
  paused: null,
};
const ENDS: { readonly [E in RunEnds]: Ended } = {
  finished: "run_finished",
  nothing_new: "run_finished",
  stopped: "run_stopped",
  bound: "run_bound",
  refused: "run_refused",
  unreadable: "run_broke_off",
  too_long: "run_broke_off",
  form_refused: "run_broke_off",
  no_sign_of_life: "run_broke_off",
  credential_ended: "run_broke_off",
};

/** How the run of a request stands, read of the run itself. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askedRunReader =
  (ops: PackageOps): AskedRunReader =>
  async (ctx, request) => {
    const has = await told(ops, ctx, runOfRequest, { request });
    const run = has.ok ? has.value.run : null;
    if (run === null) return null;
    const read = await told(ops, ctx, runProgress, { run });
    if (!read.ok) return null;
    const { state, looks, pages, proposals } = read.value;
    if (state.state === "waiting") {
      const says = WAITS[state.wait.for];
      return says === null ? { run, stands: "works", says } : { run, stands: "waits", says };
    }
    if (state.state !== "ended") return { run, stands: "works", says: null };
    const { why } = state.end;
    // So reads one that a stop cut short as it was opened too, which nobody was told of: the request is to be had anew.
    if (why === "credential_ended" && looks + pages + proposals === 0) return null;
    const says = ENDS[why];
    return {
      run,
      stands: "ended",
      says: says === "run_finished" && proposals === 0 ? "run_nothing" : says,
      proposed: proposals,
    };
  };

/** Why no account is chosen yet, where one serves the member all the same: they are asked first, or it is to be waited
 *  for. */
const SERVES_YET = ["payer_not_agreed", "recipient_not_told", "provider_down", "room_taken"];
const serves = (by: ServedBy | undefined): boolean =>
  by !== undefined && (by.served || SERVES_YET.includes(String(by.code)));

type Reads = {
  readonly ops: PackageOps;
  readonly takes: readonly WorkTaken[];
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly position: PositionReader;
  readonly concerns: AssistantStart["concerns"];
};
/** The project whose account would pay for a run on what a request concerns, `null` for none: the one that
 *  `assistantRoute` of `slice/assistant` opens such a run over. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function projectFor({ inquiries, stances, position, concerns }: Reads, ctx: CallContext, subject: Id<string> | null) {
  if (subject === null) return null;
  const question = questionOf(inquiries, ctx, subject);
  if (question.ok) {
    const limitedTo = question.value.limitedTo ?? [];
    const isIn = (one: Id<string>) => ["joined", "owner"].includes(position(ctx, one) ?? "");
    return limitedTo.find(isIn) ?? limitedTo[0] ?? null;
  }
  const letIn = gate(stances, ctx, subject);
  return letIn.ok ? letIn.value.project : (concerns(ctx, subject)?.project ?? null);
}

/** Whether the assistant could take a request: it does that kind of work, and an account serves the member for the part
 *  that does it, by the page that tells them what serves them, as the assistant's panel goes by it. What it refuses for
 *  the request itself it says as it is asked. */
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const assistsReader =
  (reads: Reads): AssistsReader =>
  (ctx) => {
    const served = (project: string | null) => told(reads.ops, ctx, myAi, { project: project as ProjectId | null });
    // For this one reading, in which many requests may stand under one project.
    const asked = new Map<string | null, ReturnType<typeof served>>();
    return async ({ kind, subject }) => {
      const work = reads.takes.find((one) => one.kind.name === kind);
      if (work === undefined || work.part === "explore") return false;
      const project = projectFor(reads, ctx, subject);
      const page = asked.get(project) ?? served(project);
      asked.set(project, page);
      const mine = await page;
      if (!mine.ok || !serves(mine.value.serving[work.part])) return false;
      return mine.value.suggestions || !ANALYSIS_WORK_KINDS.some(({ name }) => name === kind);
    };
  };

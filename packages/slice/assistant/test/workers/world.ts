// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The AI, the
// accounts, the credentials and the web's engines are stood in for by their contracts: nobody is asked anything outside.

import type { Agent } from "@civicsmith/fleet-agent";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { type AiCredentialId, CREDENTIALS_PACKAGE, closeRun, type RunContext } from "@civicsmith/kernel-credentials";
import { type CallContext, provideOp, type RunId } from "@civicsmith/kernel-ops";
import type { AccountsForWork } from "@civicsmith/slice-ai-use";
import { RUN_WEB_PACKAGE, startRunWeb } from "@civicsmith/slice-run-web";
import { startWebSearch, WEB_SEARCH_PACKAGE } from "@civicsmith/slice-web-search";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, HOUR, starter, value, type Who } from "@civicsmith/world";
import { capturingOf, gatheringOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { signInsOf } from "@civicsmith/world/intake-member-sign-ins";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { guidesOf, stancesOf, stepsOf } from "@civicsmith/world-actions";
import { ASSISTANT_PACKAGE, type AssistantStart, startAssistant } from "../../contract.ts";

/** The team's credentials for runs, by their contract: a run each, its live bearer, and whether either is over. */
const credentialsOf = starter("the credentials of runs", (w) => {
  type One = { member: string; over: RunContext; closed: boolean; isOver: boolean; bearer: Who | null };
  const runs = new Map<string, One>();
  const issued: string[] = [];
  value(
    provideOp(
      w.holds(CREDENTIALS_PACKAGE).ops,
      closeRun,
      async (ctx: CallContext, { run }) => {
        const one = runs.get(run);
        if (one === undefined || ctx.run?.id !== run) return { ok: false, code: "run_absent" };
        if (one.closed) return { ok: false, code: "run_closed" };
        one.closed = true;
        return {
          ok: true,
          value: {
            id: run,
            credential: `AIC-${run}` as AiCredentialId,
            principal: actor(one.member),
            context: one.over,
            opened: at(w.clock.now()),
            closed: at(w.clock.now()),
          },
        };
      },
      null,
      null,
    ),
  );
  const bearers: AssistantStart["bearers"] = {
    issue: (run) => {
      const one = runs.get(run);
      if (one === undefined) return { ok: false, code: "run_absent" };
      if (one.closed) return { ok: false, code: "run_closed" };
      if (one.isOver) return { ok: false, code: "run_credential_ended" };
      one.bearer = { ai: one.member, over: one.over, run };
      issued.push(run);
      return { ok: true, value: { bearer: one.bearer as never, ends: at(w.clock.now() + HOUR) } };
    },
    end: (run) => {
      const one = runs.get(run);
      if (one === undefined) return { ok: false, code: "run_absent" };
      one.bearer = null;
      return { ok: true, value: true };
    },
  };
  return {
    runs,
    issued,
    bearers,
    /** Opens a run, as a member's act does. */
    open: (member: string, over: RunContext): RunId => {
      const run = `RUN-${runs.size + 1}` as RunId;
      runs.set(run, { member, over, closed: false, isOver: false, bearer: null });
      return run;
    },
  };
});

/** The assistant's worker, which a test has ask the desk in any order: what it was given, and whether it answers. */
const workerOf = starter("the assistant's worker", () => {
  const worker = {
    is: "there" as "there" | "worker_absent" | "worker_unreachable",
    took: [] as { run: string; segment: string; bearer: string }[],
    dropped: [] as string[],
  };
  const answered = () =>
    worker.is === "there"
      ? ({ ok: true } as const)
      : worker.is === "worker_absent"
        ? ({ ok: false, code: "worker_absent" } as const)
        : ({ ok: false, code: "worker_unreachable", status: null } as const);
  const agent: Pick<Agent, "takeUp" | "drop"> = {
    takeUp: async (held) => {
      const answer = answered();
      if (answer.ok) worker.took.push(held);
      return answer;
    },
    drop: async (run) => {
      worker.dropped.push(run);
      return answered();
    },
  };
  return { worker, agent: agent as Agent };
});

const webOf = starter("slice-run-web", (w) => {
  const engine = w.holds(WEB_SEARCH_PACKAGE);
  const search = value(
    startWebSearch({
      store: engine.store,
      ops: engine.ops,
      reach: {
        hosting: { search: { websearch: async () => new Response('{"items":[]}') }, gateway: "searches" },
        keyholder: null,
      },
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const own = w.holds(RUN_WEB_PACKAGE);
  return value(
    startRunWeb({
      store: own.store,
      ops: own.ops,
      search,
      fetching: fetchingOf(w),
      looks: looksOf(w),
      capturing: capturingOf(w),
      sources: sourcesOf(w),
      stances: stancesOf(w),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export const assistantOf = starter("slice-assistant", (w) => {
  const own = w.holds(ASSISTANT_PACKAGE);
  const credentials = credentialsOf(w);
  const { worker, agent } = workerOf(w);
  /** What the team or a project keeps from AI, and the room that was given back. */
  const now = { keptAway: null as null | "team_kept_away" | "keep_away_unreadable", roomEnded: [] as string[] };
  const accounts: Pick<AccountsForWork, "end"> = { end: (hold) => void now.roomEnded.push(hold) };
  const start: AssistantStart = {
    store: own.store,
    ops: own.ops,
    scheduler: own.scheduler,
    items: null as never,
    door: async () => ({ ok: false, code: "no_door" as never }),
    agent,
    accounts: accounts as AccountsForWork,
    bearers: credentials.bearers,
    exploring: null as never,
    sessionLive: () => true,
    materialForAi: () => (now.keptAway === null ? { ok: true, value: true } : { ok: false, code: now.keptAway }),
    contribute: w.authority.contribute,
    position: w.authority.position,
    owners: w.authority.owners,
    activeMember: w.authority.activeMember,
    activeProject: w.authority.activeProject,
    suggestions: null as never,
    serves: null as never,
    inquiries: inquiriesOf(w),
    stances: stancesOf(w),
    projects: null as never,
    steps: stepsOf(w),
    bias: biasOf(w),
    looks: looksOf(w),
    guides: guidesOf(w),
    web: webOf(w),
    signIns: signInsOf(w),
    capturing: capturingOf(w),
    gathering: gatheringOf(w),
    withholding: withholdingOf(w),
    tools: [],
    takes: [],
    drafts: [],
    offers: [],
    contacts: contactFinder(w.jurisdiction().view),
    demandKinds: w.demandKnown,
    clock: w.clock,
    randomness: w.randomness,
  };
  return { assistant: value(startAssistant(start)), start, credentials, worker, now };
});

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  return { ...w, ...assistantOf(w) };
}

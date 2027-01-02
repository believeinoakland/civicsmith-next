// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The AI, the
// accounts, the credentials and the web's engines are stood in for by their contracts: nobody is asked anything outside.

import type { Agent } from "@civicsmith/fleet-agent";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { accusingWords } from "@civicsmith/found-rule-questions";
import { requestCapture } from "@civicsmith/intake-gathering";
import {
  type AiCredentialId,
  CREDENTIALS_PACKAGE,
  closeRun,
  mintAiCredential,
  openRun,
  type RunContext,
  revokeAiCredential,
} from "@civicsmith/kernel-credentials";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { INSTANCE_PACKAGE, teamZone } from "@civicsmith/kernel-instance";
import {
  admitPackageCaller,
  type CallContext,
  describeOp,
  type Nature,
  type Op,
  provideOp,
  type RunId,
} from "@civicsmith/kernel-ops";
import {
  type AccountLine,
  type AccountOwner,
  AI_ACCOUNTS_PACKAGE,
  type AiAccountId,
  agreeToRecipient,
} from "@civicsmith/slice-ai-accounts";
import type { AiId, Estimate, Recipient } from "@civicsmith/slice-ai-catalog";
import {
  type AccountsForWork,
  AI_USE_PACKAGE,
  type CallHeld,
  type CallMade,
  type ChooseCode,
  type ChooseDetail,
  type Chosen,
  myAi,
  type UseAsked,
  type UseHoldId,
} from "@civicsmith/slice-ai-use";
import { registerWorkProducts } from "@civicsmith/slice-bias";
import {
  GUIDE_WORK_KINDS,
  guidesInForce,
  openGuideProposals,
  procedureGuides,
  proposeGuide,
} from "@civicsmith/slice-guides";
import { rewordQuestion, surfaceQuestion } from "@civicsmith/slice-inquiry";
import type { DraftField, ToolGiven, WorkTaken } from "@civicsmith/slice-run-kinds";
import { RUN_WEB_PACKAGE, searchWeb, startRunWeb } from "@civicsmith/slice-run-web";
import { HYPOTHESIS_WORK } from "@civicsmith/slice-understanding";
import { startWebSearch, WEB_SEARCH_PACKAGE } from "@civicsmith/slice-web-search";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, HOUR, id, starter, value, type Who, type World } from "@civicsmith/world";
import { capturingOf, gatheringOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { signInsOf } from "@civicsmith/world/intake-member-sign-ins";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { guidesOf, stancesOf, stepsOf } from "@civicsmith/world-actions";
import {
  ASSISTANT_ITEMS,
  ASSISTANT_PACKAGE,
  type AssistantStart,
  assistantGate,
  type ExploringAccount,
  runsUnderLens,
  startAssistant,
} from "../../contract.ts";

/** Work whose receiver no tool of its part's is. */
export const GUIDE_WORK = GUIDE_WORK_KINDS[0] as unknown as WorkTaken["kind"];
/** Stands in for the work that a recorded reply starts, whose package is not built: a kind of work that it takes. */
export const REPLY_WORK = HYPOTHESIS_WORK as unknown as WorkTaken["kind"];
/** What a caller has in place of this world's stand-ins: the accounts, over the same world, and what asks an AI. */
export type InPlace = {
  readonly accounts?: (w: World) => AccountsForWork;
  readonly agent?: Agent;
};
const inPlace = new WeakMap<object, InPlace>();

/** The team's credentials for runs, by their contract: a run each, its live bearer, and whether either is over. */
const credentialsOf = starter("the credentials of runs", (w) => {
  type One = { member: string; over: RunContext; closed: boolean; isOver: boolean; bearer: Who | null };
  type Minted = { by: string; days: number; run: string | null; revoked: boolean };
  const runs = new Map<string, One>();
  const minted = new Map<string, Minted>();
  const issued: string[] = [];
  const explored: (Parameters<AssistantStart["exploring"]["open"]>[0] & { readonly run: string })[] = [];
  const now = {
    /** What a call to it does next, once: it is cut off by a stop before it answers, or it is refused. */
    fails: null as null | "mint" | "open" | { readonly refuses: "context_absent" },
  };
  const { ops } = w.holds(CREDENTIALS_PACKAGE);
  const provides = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    run: (ctx: CallContext, args: A) => { ok: true; value: T } | { ok: false; code: K },
  ) => value(provideOp(ops, op, async (ctx, args) => run(ctx, args) as never, null, null));
  const credential = (id: string, { by, revoked }: Minted) => ({
    id: id as AiCredentialId,
    principal: actor(by),
    mintedBy: actor(by),
    scope: "ask",
    expires: at(w.clock.now()),
    revoked,
  });
  provides(closeRun, (ctx, { run }) => {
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
  });
  provides(mintAiCredential, (ctx, { days }) => {
    const id = `AIC-RUN-${minted.size + 1}`;
    const one = { by: String(ctx.caller), days, run: null, revoked: false };
    minted.set(id, one);
    if (now.fails === "mint") throw new Error("a stop");
    return { ok: true, value: credential(id, one) };
  });
  provides(openRun, (ctx, { credential: id, context }) => {
    const one = minted.get(id);
    if (one === undefined || one.by !== ctx.caller || one.revoked) return { ok: false, code: "ai_credential_absent" };
    if (one.run !== null) return { ok: false, code: "ai_credential_used" };
    const { fails } = now;
    if (fails === "open") throw new Error("a stop");
    if (typeof fails === "object" && fails !== null) return { ok: false, code: fails.refuses };
    one.run = open(one.by, context);
    return {
      ok: true,
      value: {
        id: one.run as RunId,
        credential: id,
        principal: actor(one.by),
        context,
        opened: at(w.clock.now()),
        closed: null,
      },
    };
  });
  provides(revokeAiCredential, (ctx, { credential: id }) => {
    const one = minted.get(id);
    if (one === undefined || one.by !== ctx.caller) return { ok: false, code: "ai_credential_absent" };
    one.revoked = true;
    return { ok: true, value: credential(id, one) };
  });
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
  /** Opens a run, as a member's act does. */
  const open = (member: string, over: RunContext): RunId => {
    const run = `RUN-${runs.size + 1}` as RunId;
    runs.set(run, { member, over, closed: false, isOver: false, bearer: null });
    return run;
  };
  /** How runs that explore are opened, with no session. */
  const exploring: AssistantStart["exploring"] = {
    open: async (asked) => {
      const member = "member" in asked.for ? asked.for.member : asked.for.switchedOnBy;
      const over: RunContext = { kind: "question", item: asked.question as never };
      const run = open(member, over);
      explored.push({ ...asked, run });
      return {
        ok: true,
        value: {
          ...{ id: run, credential: `AIC-${run}` as AiCredentialId, principal: member, context: over },
          ...{ opened: at(w.clock.now()), closed: null },
        },
      };
    },
  };
  return { runs, minted, issued, bearers, now, open, exploring, explored };
});

/** The accounts, by the contract of `slice/ai-use`: which one serves a step, or why none does, as a test has it. */
const accountsOf = starter("the accounts", (w) => {
  const team: AccountOwner = { kind: "team" };
  const line = (account: string, owner: AccountOwner): AccountLine => ({
    account: account as AiAccountId,
    owner,
    name: account,
    plan: "plan" as AccountLine["plan"],
    ais: ["ai-1" as AiId],
    on: true,
  });
  const OWN: Recipient = { provider: "maker" as Recipient["provider"], host: "maker" as Recipient["host"] };
  const estimate = (calls: number, tokens: number, money: string): Estimate => ({
    known: true,
    from: "list",
    calls: { low: 1, high: calls },
    tokens: { low: 1, high: tokens },
    money: [{ low: { amount: "0", currency: "USD" }, high: { amount: money, currency: "USD" } }],
    callsWithoutMoney: { low: 0, high: 0 },
  });
  const now = {
    owner: team as AccountOwner,
    recipient: OWN,
    refuses: null as null | ((asked: UseAsked) => ({ readonly code: ChooseCode } & ChooseDetail) | null),
    takes: estimate(10, 1000, "0.50"),
    others: [] as Awaited<ReturnType<AccountsForWork["others"]>>,
    falseAlarms: null as Chosen["falseAlarms"],
    /** Why a call is given nothing to present, by the code of `credential`. */
    presentsNothing: null as string | null,
    /** Why an account explores nothing now, by the code of `chooseToExplore`. */
    explores: null as string | null,
    /** The money a step's room has, and the most that a call may write by what is left of its room; none at zero. */
    money: null as Chosen["room"]["money"],
    bears: Number.POSITIVE_INFINITY,
    /** What happens while an account says what it presents. */
    meanwhile: null as null | (() => void),
    /** Whether a call told of is taken. */
    counts: true,
  };
  const weighed: { readonly room: Chosen["room"]; readonly made: readonly CallHeld[] }[] = [];
  const counted: CallMade[] = [];
  const troubles: string[] = [];
  const chosen: UseAsked[] = [];
  const held = new Set<string>();
  const ended: string[] = [];
  const told: Recipient[] = [];
  /** In whose call each thing presented was asked for. */
  const presented: CallContext[] = [];
  const explored: string[] = [];
  /** What an account was asked for to look through limited documents. */
  const looked: Parameters<AccountsForWork["chooseToLook"]>[1][] = [];
  const serves = (room: UseAsked["room"]) => {
    holds += 1;
    const hold = `hold-${holds}` as UseHoldId;
    held.add(hold);
    const value: Chosen = {
      hold,
      account: "AIACCT-team" as AiAccountId,
      payer: now.owner,
      of: now.owner.kind,
      ai: "ai-1" as AiId,
      aiName: "one",
      model: "one",
      adapter: { name: "form", settings: {} as Chosen["adapter"]["settings"] },
      address: null,
      door: null,
      recipient: now.recipient,
      endUser: null,
      partLimits: [],
      falseAlarms: now.falseAlarms,
      room: { ...room, money: now.money },
      lapses: at(w.clock.now() + HOUR),
      movedFrom: null,
    };
    return { ok: true, value } as const;
  };
  let holds = 0;
  const accounts: Pick<
    AccountsForWork,
    | "choose"
    | "chooseToExplore"
    | "chooseToLook"
    | "chooseToTest"
    | "others"
    | "estimate"
    | "end"
    | "costOf"
    | "credential"
    | "count"
    | "trouble"
    | "fits"
  > = {
    choose: async (_ctx, asked) => {
      chosen.push(asked);
      const refusal = now.refuses?.(asked) ?? null;
      if (refusal !== null) return { ok: false, ...refusal };
      return serves(asked.room);
    },
    chooseToExplore: async (_ctx, { act, room }) => {
      explored.push(act);
      return now.explores === null ? serves(room) : { ok: false, code: now.explores as "not_answered" };
    },
    chooseToLook: async (_ctx, asked) => {
      looked.push(asked);
      return serves(asked.room);
    },
    chooseToTest: async () => serves({ tokens: 1000, calls: 2 }),
    others: async () => now.others,
    estimate: async (_ctx, steps) => {
      const refused = steps.map(({ asked }) => now.refuses?.(asked)?.code ?? null);
      return {
        estimate: refused.every((code) => code !== null) ? { known: false } : now.takes,
        notEstimated: [],
        notServed: refused.flatMap((code, step) => (code === null ? [] : [{ step, code }])),
      };
    },
    end: (hold) => {
      held.delete(hold);
      ended.push(hold);
    },
    costOf: () => [],
    credential: async (ctx, hold) => {
      presented.push(ctx);
      now.meanwhile?.();
      return now.presentsNothing !== null
        ? { ok: false, code: now.presentsNothing as "no_ai_offered" }
        : held.has(hold)
          ? { ok: true, value: { presents: { by: "built_in" }, connecting: 1, opening: null } }
          : { ok: false, code: "hold_absent" };
    },
    count: (made) => {
      if (!now.counts) return { ok: false, code: "arguments_malformed" };
      counted.push(made);
      return { ok: true, value: { stopped: false, otherModel: false } };
    },
    fits: (_hold, room, made, { writes, searches }) => {
      weighed.push({ room, made });
      return now.bears === 0
        ? { ok: false, code: "room_taken" }
        : { ok: true, value: { writes: Math.min(writes, now.bears), searches } };
    },
    trouble: (_hold, _connecting, { what }) => {
      troubles.push(what);
      return { ok: true, value: true };
    },
  };
  const stood = inPlace.get(w)?.accounts?.(w);
  const given = {
    ...{ now, line, estimate, chosen, held, ended, told, counted, troubles, presented, weighed, explored, looked },
    accounts: stood ?? (accounts as AccountsForWork),
  };
  // Those that are in its place provide their own ops.
  if (stood !== undefined) return given;
  value(
    provideOp(
      w.holds(AI_USE_PACKAGE).ops,
      myAi,
      async () => ({ ok: true, value: { paying: [line("AIACCT-team", now.owner)] } as never }),
      null,
      null,
    ),
  );
  value(
    provideOp(
      w.holds(AI_ACCOUNTS_PACKAGE).ops,
      agreeToRecipient,
      async (_ctx, recipient) => {
        told.push(recipient);
        return { ok: true, value: recipient };
      },
      null,
      null,
    ),
  );
  return given;
});

/** What is told of a call that was answered. */
const TOLD = {
  ...{ at: "2026-01-01T00:00:00.000Z", cost: null, answeredBy: "one-1", ended: "answered", charged: "account" },
  ...{ opening: null, searched: [], trouble: null },
  metered: {
    ...{ input: 10, output: 5, cache_read: null, cache_write: null, cache_write_long: null, search: null },
  },
} as const;
/** The assistant's worker, which a test has ask the desk in any order: what it was given, and whether it answers. */
const workerOf = starter("the assistant's worker", () => {
  const worker = {
    is: "there" as "there" | "worker_absent" | "worker_unreachable",
    took: [] as { run: string; segment: string; bearer: string }[],
    dropped: [] as string[],
    /** What was asked of an AI outside any run, and what it wrote. */
    asked: [] as Parameters<Agent["askOnce"]>[0][],
    says: "ready",
    isCut: false,
  };
  const answered = () =>
    worker.is === "there"
      ? ({ ok: true } as const)
      : worker.is === "worker_absent"
        ? ({ ok: false, code: "worker_absent" } as const)
        : ({ ok: false, code: "worker_unreachable", status: null } as const);
  const agent: Agent = {
    askOnce: async (ask) => {
      const answer = answered();
      if (!answer.ok) return answer;
      worker.asked.push(ask);
      return {
        ok: true,
        calls: [{ ...TOLD, call: ask.call, connecting: ask.leave.connecting } as never],
        answer: { text: worker.says, stopped: worker.isCut ? "length" : "finished", model: "one-1" },
      };
    },
    version: async () => {
      const answer = answered();
      return answer.ok
        ? ({ ok: true, build: null, adapters: [], bound: { federated: [], references: [] } } as never)
        : answer;
    },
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
  return { worker, agent };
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

type Json = JsonValue;
/** Whether a read is asked as a look for something at an address, which it then doesn't find. */
const isAbout = (args: Json): args is { readonly about: string; readonly at: string } =>
  typeof args === "object" && args !== null && "about" in args;
const NOTHING = { documents: [], things: [], work: [] } as const;
/** A tool of each sort, by handles of packages beneath. What each answers is a test's to say (`now.door`), in a form
 *  of this world's own: a read tells which document its words are of, and a proposal what it is held as. A question is raised of the document it
 *  is about. */
const TOOLS: readonly ToolGiven[] = [
  {
    op: guidesInForce,
    parts: null,
    use: "read",
    reads: (args: Json, answer: Json) => {
      const { document, words, held } = answer as { document?: string; words?: string; held?: string };
      return {
        ...NOTHING,
        documents: document === undefined ? [] : [id(document)],
        things: held === undefined ? [] : [id(held)],
        own: document === undefined ? null : { document: id(document), parts: [{ address: "p1", words: words ?? "" }] },
        look: isAbout(args)
          ? {
              ...{ at: args.at, level: "documents", authority: { kind: "sweep", act: "none" } },
              ...{ subject: { kind: "address", address: args.about }, state: "looked_absent", governed: false },
              ...{ condition: null, bound: null, result: null, change: null, detail: null },
            }
          : null,
      };
    },
    proposes: null,
  },
  // Of one part alone.
  {
    op: procedureGuides,
    parts: ["explain_rule"],
    use: "read",
    reads: () => ({ ...NOTHING, own: null, look: null }),
    proposes: null,
  },
  { op: requestCapture, parts: null, use: "capture", reads: null, proposes: null },
  { op: searchWeb, parts: null, use: "web", reads: null, proposes: null },
  {
    op: surfaceQuestion,
    parts: null,
    use: "propose_question",
    reads: () => ({ ...NOTHING, own: null, look: null }),
    proposes: {
      ofProject: null,
      made: (answer: Json) => (answer as { made: never }).made,
      names: (sent: Json) => ({ ...NOTHING, documents: [id((sent as { about: string }).about)] }),
      open: null,
    },
  },
  {
    op: proposeGuide,
    parts: null,
    use: "propose_guide",
    reads: () => ({ ...NOTHING, own: null, look: null }),
    proposes: {
      ofProject: (sent: Json, project: string | null) =>
        "project" in (sent as object) ? { ...(sent as object), project } : sent,
      ...{ quotes: ["quote"], repeats: ["sentence"], worded: "Say it as an instruction." },
      ...{ named: ["label"], cells: ["cells.text"] },
      byAi: (sent: Json, by: Json) => ("machine" in (sent as object) ? { ...(sent as object), machine: by } : sent),
      ofAsk: (sent: Json, ask: Json) => {
        const { proposal } = sent as { proposal: object };
        const { about } = ask as { about?: string };
        return "about" in proposal ? ({ ...(sent as object), proposal: { ...proposal, about } } as Json) : sent;
      },
      made: (answer: Json) => (answer as { made: never }).made,
      names: () => NOTHING,
      open: {
        op: openGuideProposals,
        args: (_sent: Json, _run: RunId, project: string | null) => ({ project, after: null, limit: 200 }),
        same: (answer: Json, sent: Json, _run: RunId, isOurs: (id: string, by: string | null) => boolean) =>
          (answer as { sent: string; as: { proposal: string }; by?: string }[]).find(
            (one) => one.sent === JSON.stringify(sent) && isOurs(one.as.proposal, one.by ?? null),
          ) ?? null,
      },
    },
  },
] as unknown as readonly ToolGiven[];

export const assistantOf = starter("slice-assistant", (w) => {
  const own = w.holds(ASSISTANT_PACKAGE);
  const credentials = credentialsOf(w);
  const { worker, agent: standIn } = workerOf(w);
  const agent = inPlace.get(w)?.agent ?? standIn;
  const paying = accountsOf(w);
  /** What the team or a project keeps from AI; who has suggestions on; and what stands in whose work, by its id. */
  const now = {
    keptAway: null as null | "team_kept_away" | "keep_away_unreadable" | { readonly project: string },
    suggestions: new Set<string>(),
    concerns: new Map<string, ReturnType<AssistantStart["concerns"]>>(),
    /** The requests that the package asking lets nobody hand to the assistant. */
    keptBack: new Set<string>(),
    /** For which project each request was asked of, `null` for none. */
    handedFor: [] as (string | null)[],
    /** What each op answers at the door, by its name, once the gate has let it through. */
    door: new Map<string, (args: Json) => Json | { readonly ok: false; readonly code: string }>(),
    live: true,
    /** What packages gave to remove the words an AI proposed to them. */
    forgetters: [] as ReturnType<AssistantStart["wordsForgetters"]>[number][],
    /** Which accounts explore a question. */
    explorers: new Map<string, readonly ExploringAccount[]>(),
  };
  let gate: ReturnType<typeof assistantGate> | null = null;
  const door: AssistantStart["door"] = async ({ op, args, credential }) => {
    const ctx = value(await admitPackageCaller(own.ops, credential));
    const given = TOOLS.flatMap((tool) => [tool.op, ...(tool.proposes?.open ? [tool.proposes.open.op] : [])]);
    const found = given.map((one) => describeOp(one as never)).find(({ name }) => name === op);
    const judged = found === undefined ? null : (gate?.(ctx, found) ?? null);
    if (judged === null || !judged.ok)
      return { ok: false, code: "assistant_gate_refused" as never, gateCode: judged?.code ?? "op_unknown" };
    const answer = now.door.get(String(op))?.(args as Json) ?? {};
    return typeof answer === "object" && answer !== null && "ok" in answer
      ? (answer as { readonly ok: false; readonly code: never })
      : { ok: true, value: answer as Json };
  };
  value(
    provideOp(
      w.holds(INSTANCE_PACKAGE).ops,
      teamZone,
      async () => ({ ok: true, value: { zone: "America/Los_Angeles" } }),
      null,
      null,
    ),
  );
  const start: AssistantStart = {
    store: own.store,
    ops: own.ops,
    record: own.record(),
    scheduler: own.scheduler,
    items: own.items(ASSISTANT_ITEMS),
    door,
    agent,
    accounts: paying.accounts,
    bearers: credentials.bearers,
    exploring: credentials.exploring,
    sessionLive: () => now.live,
    materialForAi: (projects) => {
      const { keptAway } = now;
      if (keptAway === null) return { ok: true, value: true };
      if (typeof keptAway === "string") return { ok: false, code: keptAway };
      return projects.includes(id(keptAway.project))
        ? { ok: false, code: "material_kept_away" }
        : { ok: true, value: true };
    },
    contribute: w.authority.contribute,
    position: w.authority.position,
    owners: w.authority.owners,
    activeMember: w.authority.activeMember,
    activeProject: w.authority.activeProject,
    suggestions: (member) => now.suggestions.has(member),
    serves: () => null,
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
    tools: TOOLS,
    takes: [REPLY_WORK, GUIDE_WORK].map((kind) => ({ kind, part: "investigate", told: null, only: null })),
    replies: REPLY_WORK,
    drafts: [{ op: rewordQuestion as unknown as DraftField["op"], field: "question", part: "draft" }],
    offers: [],
    explorers: (question) => now.explorers.get(question) ?? [],
    contacts: contactFinder(w.jurisdiction().view),
    accuses: (words) => accusingWords(words, w.jurisdiction()),
    demandKinds: w.demandKnown,
    concerns: (_ctx, thing) => now.concerns.get(thing) ?? null,
    mayHandOver: async (_ctx, { id: request }, project) => {
      now.handedFor.push(project);
      return !now.keptBack.has(request);
    },
    wordsForgetters: () => now.forgetters,
    clock: w.clock,
    randomness: w.randomness,
  };
  const assistant = value(startAssistant(start));
  gate = assistantGate(assistant);
  value(registerWorkProducts(biasOf(w), "ai_run", runsUnderLens(assistant)));
  return { assistant, start, credentials, worker, paying, now };
});

export function world(state: DurableObjectState, env: CasesEnv, others: InPlace = {}) {
  const w = begin(state, env);
  inPlace.set(w, others);
  // The same object, by which every starter knows what it started.
  return Object.assign(w, assistantOf(w));
}

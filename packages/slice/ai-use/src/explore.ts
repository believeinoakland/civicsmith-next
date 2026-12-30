// Choosing an account for what is not a member's asking: exploring a question worth it, and one call that tests a
// connection. Each names its account, so no list is gone along.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { barred, benchOf, hold, isRoom, judge, ready, roomFor, type Work, wakeFor } from "./choose.ts";
import { daysFor } from "./days.ts";
import { estimateFor } from "./estimates.ts";
import { accept, refuse } from "./outcome.ts";
import { isHidden } from "./owners.ts";
import { json, textOrNull } from "./running.ts";
import { isAsked, onPlan, servedBy } from "./serving.ts";
import { said, whole } from "./shapes.ts";
import { maySee } from "./standing.ts";
import type { UseState } from "./state.ts";
import { EXPLORE_ASK } from "./tables.ts";
import { ID_MAX } from "./words.ts";

type ExploreAsked = Parameters<C.AccountsForWork["chooseToExplore"]>[1];
type ExploreCode = C.ChooseCode | Accounts.AccountAbsent | C.NotAnswered | C.NotThisAccounts | C.QuestionHidden;

/** The member whose standing the work has: a member's own account's member, whose question it must be. */
const askerFor = (owner: Accounts.AccountOwner): Actor | null => (owner.kind === "member" ? owner.member : null);

/** Whether an account may explore a question at all, whatever its owner set. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
function mayExplore(owner: Accounts.AccountOwner, asker: Actor | null, project: ProjectId | null): boolean {
  if (owner.kind === "team") return true;
  return owner.kind === "member" ? asker === owner.member : project === owner.project;
}

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export async function chooseToExplore(
  state: UseState,
  ctx: CallContext,
  asked: ExploreAsked,
): Promise<Outcome<C.Chosen, ExploreCode, C.ChooseDetail>> {
  const { account, act, question, asker, project, room, reads } = asked;
  if (
    said(ID_MAX)(act) === undefined ||
    said(ID_MAX)(question) === undefined ||
    !isRoom(room) ||
    whole(0)(reads) === undefined
  )
    return refuse("arguments_malformed", {});
  const exploring: Accounts.WorkToPay = { member: null, project, part: "explore", use: "explore", unattended: true };
  const before = state.accounts.forWork(account, exploring);
  if (before === null) return refuse("account_absent", {});
  const { owner } = before.line;
  if (!mayExplore(owner, asker, project)) return refuse("not_this_accounts", {});
  const member = askerFor(owner);
  // A member's own is explored only where that member may see it; for the team's and a project's no one's place is asked.
  const waited = await ready(state, ctx, { project: member === null ? null : project, member });
  const pay = state.accounts.forWork(account, exploring);
  if (pay === null) return refuse("account_absent", {});
  const work: Work = { ...exploring, answers: member, act, room, reads };
  const refused = barred(state, ctx, { ...work, member }, waited);
  if (refused !== null) return refused;
  if (pay.exploring === "no") return refuse("use_switched_off", { account, payer: owner });
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  if (pay.exploring === "ask_every_day" && owner.kind === "team" && project !== null && isHidden(state, project))
    return refuse("question_hidden", {});
  const bench = benchOf(state, waited.days);
  const judged = judge(bench, pay, work);
  if (!judged.ok) {
    const { passes: _, ...refusal } = judged;
    return refusal;
  }
  const { recipient } = judged.view;
  if (!state.accounts.told(member, owner, recipient))
    return refuse("recipient_not_told", { account, payer: owner, recipient });
  if (pay.exploring === "yes") {
    const chosen = hold(bench, ctx, work, judged, null);
    await wakeFor(state, project, owner);
    return accept(chosen);
  }

  const day = waited.days.of(state.nowMs());
  const today = askedToday(state, { account, owner }, day);
  if (today === null) {
    const estimate = estimateFor(state, bench.catalog, judged.view, pay.line.plan, "explore");
    state.write(ctx.caller, (put) =>
      put(
        sql`INSERT INTO ${EXPLORE_ASK} (account, day, question, project, estimate, asked_at) VALUES (${account}, ${day}, ${question}, ${project}, ${JSON.stringify(estimate)}, ${state.now()})`,
      ),
    );
    await wakeFor(state, project, owner);
    return refuse("not_answered", {});
  }
  // One yes is for one exploring: the act that took it goes on, and another does not.
  if (today.question !== (question as Id<string>) || today.answer !== true || (today.act !== null && today.act !== act))
    return refuse("not_answered", {});
  return accept(
    hold(bench, ctx, work, judged, null, (put) =>
      put(sql`UPDATE ${EXPLORE_ASK} SET act = ${act} WHERE account = ${account} AND day = ${day}`),
    ),
  );
}

// ---- what the owners answer ----

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export async function answerExploring(
  state: UseState,
  ctx: CallContext,
  args: {
    readonly account: Accounts.AiAccountId;
    readonly question: Id<string>;
    readonly day: Catalog.Day;
    readonly explore: boolean;
  },
): Promise<
  Outcome<
    { readonly account: Accounts.AiAccountId; readonly question: Id<string>; readonly explore: boolean },
    Accounts.AccountCode | C.NothingAsked
  >
> {
  const { account, question, day, explore } = args;
  const days = await daysFor(state, ctx);
  const may = await state.accounts.maySet(ctx, account, false);
  if (!may.ok) return may;
  const asked = askedToday(state, { account, owner: may.value }, days.of(state.nowMs()));
  if (asked === null || asked.day !== day || asked.question !== question || asked.answer !== null || !asked.isTold)
    return refuse("nothing_asked");
  state.write(ctx.caller, (put) =>
    put(sql`UPDATE ${EXPLORE_ASK} SET answer = ${explore ? 1 : 0} WHERE account = ${account} AND day = ${day}`),
  );
  return accept({ account, question, explore });
}

type AskedToday = {
  readonly day: Catalog.Day;
  /** When it was put before them; `null` where the row was made before that was kept. */
  readonly at: Instant | null;
  readonly question: Id<string>;
  readonly project: ProjectId | null;
  readonly estimate: Catalog.Estimate;
  readonly answer: boolean | null;
  readonly act: string | null;
  /** Whether it is put before the account's owners: a question in a project hidden since is told neither to
   *  administrators nor to a member who is no more in it, who may not see it. A project's owners see their own. */
  readonly isTold: boolean;
};

/** The question put before an account's owners on a day, or `null` where none was. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function askedToday(
  state: UseState,
  { account, owner }: Pick<Accounts.AccountLine, "account" | "owner">,
  day: Catalog.Day,
): AskedToday | null {
  const row = state.row(sql`SELECT * FROM ${EXPLORE_ASK} WHERE account = ${account} AND day = ${day}`);
  if (row === null) return null;
  const project = row.project === null ? null : (String(row.project) as ProjectId);
  return {
    day,
    at: textOrNull<Instant>(row.asked_at),
    question: String(row.question) as Id<string>,
    project,
    estimate: json(row.estimate),
    answer: row.answer === null ? null : Number(row.answer) === 1,
    act: row.act === null ? null : String(row.act),
    isTold: owner.kind === "project" || project === null || maySee(state, askerFor(owner), project),
  };
}

// ---- a connection's test ----

// canon:7gsw18 — Connect an AI
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export async function chooseToTest(
  state: UseState,
  ctx: CallContext,
  account: Accounts.AiAccountId,
): ReturnType<C.AccountsForWork["chooseToTest"]> {
  const waited = await ready(state, ctx, { project: null, member: null });
  const may = await state.accounts.maySet(ctx, account, false);
  if (!may.ok) return refuse(may.code, {});
  const work: Work = {
    member: ctx.caller,
    answers: ctx.caller,
    act: state.draw("test"),
    part: "ask",
    use: "connection_test",
    project: null,
    unattended: false,
    room: TEST_ROOM,
    reads: TEST_READS,
  };
  const pay = state.accounts.forWork(account, work);
  if (pay === null) return refuse("account_absent", {});
  const detail: C.ChooseDetail = { account, payer: may.value };
  // What its owner switched off or hasn't accepted is no matter: the call only shows whether the connection works.
  const isKept = (what: "not_connected" | "stopped"): boolean => pay.keptBy.some(({ by }) => by === what);
  if (isKept("not_connected")) return refuse("not_connected", detail);
  if (isKept("stopped")) return refuse("account_stopped", detail);
  const bench = benchOf(state, waited.days);
  // Whether the AI may be used for the team's work is not asked: the call is of the connection, and sends none of it.
  const asks = { part: work.part, project: work.project, member: work.answers };
  const served = servedBy(bench.catalog, pay).map((view) => ({
    view,
    why: bench.catalog.offered(view.ai, onPlan(pay), asks),
  }));
  const [view] = served.flatMap((one) =>
    isAsked(one.view) && !one.why.some(({ why }) => UNREACHED.has(why)) ? [one.view] : [],
  );
  if (view === undefined)
    return refuse("no_ai_offered", {
      ...detail,
      notOffered: served.map(({ view: one, why }) => ({ ai: one.ai, why })),
    });
  const room = roomFor(bench, pay, view, work);
  if ("code" in room) return refuse(room.code, { ...detail, ...room.detail });
  const chosen = hold(bench, ctx, work, { ok: true, pay, view, room }, null);
  await wakeFor(state, null, chosen.payer);
  return accept(chosen);
}

/** The reasons an AI is not offered that keep a connection from reaching it, whatever it is used for. */
const UNREACHED: ReadonlySet<Catalog.NotOffered["why"]> = new Set<Catalog.NotOffered["why"]>([
  "lapsed",
  "retired",
  "plan_ended",
  "way_ended",
  "model_gone",
  "needs_newer_release",
]);

/** The room of a connection's test: one short question and its answer. */
const TEST_ROOM = Object.freeze({ tokens: 2000, calls: 1 });
/** More than such a question sends. */
const TEST_READS = 100;

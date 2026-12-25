// Choosing an account for what is not a member's asking: exploring a question worth it, and one call that tests a
// connection. Each names its account, so no list is gone along.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { accountToSet } from "./access.ts";
import { type Account, liveAccount, servedBy } from "./account.ts";
import { askedToday } from "./acts.ts";
import { isAsked } from "./catalog.ts";
import { barred, benchOf, hold, isRoom, isTold, judge, ready, roomFor, type Work, wakeFor } from "./choose.ts";
import { estimateFor } from "./estimates.ts";
import { accept, refuse } from "./outcome.ts";
import { isHidden } from "./owners.ts";
import { said } from "./shapes.ts";
import type { AiState } from "./state.ts";
import { EXPLORE_ASK } from "./tables.ts";
import { ID_MAX } from "./words.ts";

type ExploreAsked = Parameters<C.AccountsForWork["chooseToExplore"]>[1];
type ExploreCode = C.ChooseCode | C.AccountAbsent | C.NotAnswered | C.NotThisAccounts | C.QuestionHidden;

/** The member whose standing the work has: a member's own account's member, whose question it must be. */
const askerFor = (held: Account): Actor | null => (held.owner.kind === "member" ? held.owner.member : null);

/** Whether an account may explore a question at all, whatever its owner set. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
function mayExplore({ owner }: Account, asker: Actor | null, project: ProjectId | null): boolean {
  if (owner.kind === "team") return true;
  return owner.kind === "member" ? asker === owner.member : project === owner.project;
}

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
export async function chooseToExplore(
  state: AiState,
  ctx: CallContext,
  asked: ExploreAsked,
): Promise<Outcome<C.Chosen, ExploreCode, C.ChooseDetail>> {
  const { account, act, question, asker, project, room } = asked;
  if (said(ID_MAX)(act) === undefined || said(ID_MAX)(question) === undefined || !isRoom(room))
    return refuse("arguments_malformed", {});
  const before = liveAccount(state, account);
  if (before === null) return refuse("account_absent", {});
  if (!mayExplore(before, asker, project)) return refuse("not_this_accounts", {});
  const member = askerFor(before);
  // A member's own is explored only where that member may see it; for the team's and a project's no one's place is asked.
  const waited = await ready(state, ctx, { project: member === null ? null : project, member });
  const held = liveAccount(state, account);
  if (held === null) return refuse("account_absent", {});
  const work: Work = {
    member: null,
    answers: member,
    act,
    part: "explore",
    use: "explore",
    project,
    isUnattended: true,
    room,
  };
  const refused = barred(state, ctx, { ...work, member }, waited);
  if (refused !== null) return refused;
  if (held.exploring === "no") return refuse("use_switched_off", { account, payer: held.owner });
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  if (held.exploring === "ask_every_day" && held.owner.kind === "team" && project !== null && isHidden(state, project))
    return refuse("question_hidden", {});
  const bench = benchOf(state, waited.days);
  const judged = judge(bench, held, work);
  if (!judged.ok) {
    const { passes: _, ...refusal } = judged;
    return refusal;
  }
  const { recipient } = judged.view;
  if (!isTold(state, work, held.owner, recipient))
    return refuse("recipient_not_told", { account, payer: held.owner, recipient });
  if (held.exploring === "yes") {
    const chosen = hold(bench, ctx, work, judged, null);
    await wakeFor(state, project);
    return accept(chosen);
  }

  const day = waited.days.of(state.nowMs());
  const today = askedToday(state, held, day);
  if (today === null) {
    const estimate = estimateFor(state, bench.catalog, judged.view, held.plan, "explore");
    state.write(ctx.caller, (put) =>
      put(
        sql`INSERT INTO ${EXPLORE_ASK} (account, day, question, project, estimate) VALUES (${account}, ${day}, ${question}, ${project}, ${JSON.stringify(estimate)})`,
      ),
    );
    await wakeFor(state, project);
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

// canon:7gsw18 — Connect an AI
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export async function chooseToTest(
  state: AiState,
  ctx: CallContext,
  account: C.AiAccountId,
): ReturnType<C.AccountsForWork["chooseToTest"]> {
  const waited = await ready(state, ctx, { project: null, member: null });
  const may = await accountToSet(state, ctx, account);
  if (!may.ok) return refuse(may.code, {});
  const held = may.value;
  const detail: C.ChooseDetail = { account, payer: held.owner };
  if (held.connection !== "held" && held.connection !== "not_needed") return refuse("not_connected", detail);
  if (held.stop !== null) return refuse("account_stopped", detail);
  const work: Work = {
    member: ctx.caller,
    answers: ctx.caller,
    act: state.draw("test"),
    part: "ask",
    use: "connection_test",
    project: null,
    isUnattended: false,
    room: TEST_ROOM,
  };
  const bench = benchOf(state, waited.days);
  // Whether the AI may be used for the team's work is not asked: the call is of the connection, and sends none of it.
  const asks = { part: work.part, project: work.project, member: work.answers };
  const served = servedBy(bench.catalog, held).map((view) => ({
    view,
    why: bench.catalog.offered(view.ai, held, asks),
  }));
  const [view] = served.flatMap((one) =>
    isAsked(one.view) && !one.why.some(({ why }) => UNREACHED.has(why)) ? [one.view] : [],
  );
  if (view === undefined)
    return refuse("no_ai_offered", {
      ...detail,
      notOffered: served.map(({ view: one, why }) => ({ ai: one.ai, why })),
    });
  const room = roomFor(bench, held, view, work);
  if ("code" in room) return refuse(room.code, { ...detail, ...room.detail });
  return accept(hold(bench, ctx, work, { ok: true, held, view, room }, null));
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

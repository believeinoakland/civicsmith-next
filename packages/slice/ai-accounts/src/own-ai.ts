// A team's own AI, which the list does not name: what an administrator states of it, its test in the locked container,
// and the results sent or kept.
import type { KeyholderLimit } from "@civicsmith/fleet-keyholder";
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { PasswordWrong, SignInPaused } from "@civicsmith/kernel-credentials";
import { canonicalJson, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import { type Account, accountsOnPlan } from "./account.ts";
import { notAdministrator } from "./acts.ts";
import { type AiView, Catalog, catalogNow, type OwnStated } from "./catalog.ts";
import { nameFrom, putRemoved } from "./connect.ts";
import { utcDay } from "./days.ts";
import { AI_TEST_ID } from "./declare.ts";
import { together } from "./estimates.ts";
import { boundBy, decimal, isAbove, ZERO } from "./money.ts";
import { accept, refuse } from "./outcome.ts";
import { forgotten } from "./outside.ts";
import { TEAM } from "./owners.ts";
import { addressOf } from "./platform.ts";
import { putChange } from "./settings.ts";
import { byName } from "./shapes.ts";
import { type AiState, json, jsonOrNull, MACHINE, type Put } from "./state.ts";
import { GONE_MODEL, OWN_AI, OWN_AI_TEST } from "./tables.ts";
import { NO_USE } from "./totals.ts";
import { ADDRESS_MAX, isTold, PARTS } from "./words.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
type Admin = NotASession | NotAnAdministrator;

/** The names no public host has: those kept for private networks, for one machine and for examples. */
const PRIVATE =
  /(^|\.)(localhost|local|localdomain|internal|intranet|lan|home|corp|private|arpa|test|example|invalid|onion)$/;

/** Whether an address is a public `https` one, by its form: a name of at least two parts that is not kept for private
 *  use, with no sign-in in it. An address of digits is refused, since nothing public is served by one under `https`
 *  that has no name too. */
function isPublicAddress(given: string): boolean {
  const read = given.length > ADDRESS_MAX ? null : addressOf(given);
  if (read === null) return false;
  const { protocol, hostname, username, password, hash } = read;
  const host = hostname.replace(/\.$/, "");
  return (
    protocol === "https:" &&
    username === "" &&
    password === "" &&
    hash === "" &&
    host.includes(".") &&
    !/^[\d.]+$/.test(host) &&
    !host.includes(":") &&
    !PRIVATE.test(host)
  );
}

/** What a test's result rests on: change it, and the result says nothing of the AI any more. */
const restsOn = ({ address, model, adapter, host }: OwnStated): string =>
  sha256(canonicalJson({ address, model, adapter, host }));

// ---- what an administrator states ----

// canon:jg6v82 — Test an AI that isn't listed
export async function saveOwnAi(
  state: AiState,
  ctx: CallContext,
  { ai, own }: { readonly ai: C.AiId | null; readonly own: OwnStated },
): Answer<C.OwnAi, Admin | C.AiUnknown | C.NameMalformed | C.AddressRefused | C.AdapterUnknown> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = ai === null ? null : ownRow(state, ai);
  if (ai !== null && row === null) return refuse("ai_unknown");
  const name = nameFrom(own.name);
  if (name === null) return refuse("name_malformed");
  if (!isPublicAddress(own.address)) return refuse("address_refused");
  if (!state.given.adapters.some((adapter) => adapter.name === own.adapter)) return refuse("adapter_unknown");
  const stated: OwnStated = { ...own, name };
  const before = row === null ? null : json<OwnStated>(row.own);
  const isSame = before !== null && before.host === stated.host && before.address === stated.address;
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  const recipient =
    isSame && row !== null
      ? String(row.recipient)
      : JSON.stringify({ provider: state.draw("own-provider"), host: state.draw("own-host") });
  const result = before !== null && row !== null && restsOn(before) === restsOn(stated) ? (row.result ?? null) : null;
  const id = ai ?? (state.draw("own") as C.AiId);
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${OWN_AI} (ai, plan, own, recipient, result, saved_at) VALUES (${id}, ${state.draw("own-plan")}, ${JSON.stringify(stated)}, ${recipient}, NULL, ${state.now()})
        ON CONFLICT (ai) DO UPDATE SET own = excluded.own, recipient = excluded.recipient, result = ${result}`,
    );
    // No list says when its host serves the model again: an administrator does, by saving it.
    put(sql`DELETE FROM ${GONE_MODEL} WHERE ai = ${id}`);
    putChange(state, put, TEAM, ctx.caller, "own_ai_saved", null, { ai: id, name });
  });
  return accept(ownNow(state, id));
}

const ownRow = (state: AiState, ai: string): Row | null =>
  state.row(sql`SELECT * FROM ${OWN_AI} WHERE ai = ${ai} AND removed_at IS NULL`);

function ownNow(state: AiState, id: C.AiId): C.OwnAi {
  const own = new Catalog(state).own.find((held) => held.ai.ai === id);
  if (own === undefined) throw new TypeError("ai-accounts: a team's own AI just written is not held");
  return own.ai;
}

export async function removeOwnAi(
  state: AiState,
  ctx: CallContext,
  { ai }: { readonly ai: C.AiId },
): Answer<{ readonly ai: C.AiId }, Admin | C.AiUnknown> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = ownRow(state, ai);
  if (row === null) return refuse("ai_unknown");
  const { name } = json<OwnStated>(row.own);
  const gone: readonly Account[] = accountsOnPlan(state, row.plan as C.AiPlanId);
  const running = state.rows(sql`SELECT test FROM ${OWN_AI_TEST} WHERE ai = ${ai} AND state = ${"running"}`);
  state.write(ctx.caller, (put) => {
    put(sql`UPDATE ${OWN_AI} SET removed_at = ${state.now()} WHERE ai = ${ai}`);
    put(sql`UPDATE ${OWN_AI_TEST} SET state = ${"stopped"} WHERE ai = ${ai} AND state = ${"running"}`);
    for (const held of gone) putRemoved(state, put, held, ctx.caller, name);
    putChange(state, put, TEAM, ctx.caller, "own_ai_removed", null, { ai, name });
  });
  for (const held of gone) await forgotten(state, ctx, held);
  for (const { test } of running) await state.given.reach.tester?.stop(test as C.AiTestId);
  await wake(state);
  return accept({ ai });
}

// ---- testing it ----

/** What a test would take: what the list's AIs typically take for the same parts, at the prices stated. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export async function estimateTest(
  state: AiState,
  ctx: CallContext,
  { ai, parts }: { readonly ai: C.AiId; readonly parts: readonly C.AiPart[] },
): Answer<C.Estimate, Admin | C.AiUnknown> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const catalog = await catalogNow(state);
  const own = catalog.own.find((held) => held.ai.ai === ai)?.ai;
  if (own === undefined) return refuse("ai_unknown");
  const each = parts.map((part) => typicalOf(catalog.views, own, part));
  const known = each.filter((estimate) => estimate !== null);
  return accept(
    known.length < each.length ? { known: false } : together(known.map((estimate) => ({ estimate, times: 1 }))),
  );
}

type Known = Extract<C.Estimate, { readonly known: true }>;

function typicalOf(views: readonly AiView[], own: C.OwnAi, part: C.AiPart): Known | null {
  const typical = views.map((view) => view.typical(part)).filter((one) => one !== null);
  if (typical.length === 0) return null;
  const span = (of: (one: C.TypicalUse) => C.Span): C.Span => ({
    low: Math.min(...typical.map((one) => of(one).low)),
    high: Math.max(...typical.map((one) => of(one).high)),
  });
  const calls = span((one) => one.calls);
  const tokens = span((one) => one.tokens);
  const prices = own.prices.known ? own.prices.value : null;
  const low = boundBy(prices, "least", tokens.low, calls.low);
  const high = boundBy(prices, "most", tokens.high, calls.high);
  const isPriced = low !== null && high !== null;
  return {
    known: true,
    from: "list",
    calls,
    tokens,
    money: isPriced ? [{ low, high }] : [],
    callsWithoutMoney: isPriced ? { low: 0, high: 0 } : calls,
  };
}

type TestCode =
  | C.ArgumentsMalformed
  | Admin
  | PasswordWrong
  | SignInPaused
  | C.AiUnknown
  | C.LimitsNotTold
  | C.TestRunning
  | C.TesterUnavailable;

// canon:jg6v82 — Test an AI that isn't listed
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function startTest(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly ai: C.AiId;
    readonly parts: readonly C.AiPart[];
    readonly withKey: boolean;
    readonly ceiling: C.Money;
    readonly limitsTold: readonly KeyholderLimit[];
    readonly password: string;
  },
): Answer<{ readonly test: C.AiTest; readonly give: C.SecretForm | null }, TestCode> {
  const { ai, parts, withKey, ceiling } = args;
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  if (new Set(parts).size !== parts.length || !isAbove(decimal(ceiling.amount), ZERO))
    return refuse("arguments_malformed");
  if (ownRow(state, ai) === null) return refuse("ai_unknown");
  if (withKey && !isTold("key", args.limitsTold)) return refuse("limits_not_told");
  const confirmed = await state.given.confirmPassword(ctx, args.password);
  if (!confirmed.ok) return confirmed;
  const row = ownRow(state, ai);
  if (row === null) return refuse("ai_unknown");
  if (state.row(sql`SELECT 1 AS held FROM ${OWN_AI_TEST} WHERE ai = ${ai} AND state = ${"running"}`) !== null)
    return refuse("test_running");
  const { tester } = state.given.reach;
  if (tester === null) return refuse("tester_unavailable");
  const own = ownNow(state, ai);
  // Recorded before it starts, so a second is refused meanwhile and one cut short is found and ended.
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  const test = state.write(ctx.caller, (put) => {
    const id = put.issue(AI_TEST_ID);
    put(
      sql`INSERT INTO ${OWN_AI_TEST} (test, ai, rests_on, made_by, at, made_ms, ceiling, state, parts_done, spent, holds)
        VALUES (${id}, ${ai}, ${restsOn(json(row.own))}, ${ctx.caller}, ${state.now()}, ${state.nowMs()}, ${JSON.stringify(ceiling)}, ${"running"}, ${"[]"}, ${JSON.stringify(NO_USE)}, ${"null"})`,
    );
    return id;
  });
  const started = await tester.start({ test, ai: own, withKey, parts, ceiling });
  if (!started.ok) {
    state.write(ctx.caller, (put) => put(sql`DELETE FROM ${OWN_AI_TEST} WHERE test = ${test}`));
    return started;
  }
  await wake(state);
  return accept({ test: testOf(testRow(state, test) as Row), give: started.value });
}

const testRow = (state: AiState, test: string): Row | null =>
  state.row(sql`SELECT * FROM ${OWN_AI_TEST} WHERE test = ${test}`);

const testOf = (row: Row): C.AiTest => ({
  test: row.test as C.AiTestId,
  ai: row.ai as C.AiId,
  by: row.made_by as C.AiTest["by"],
  at: row.at as Instant,
  ceiling: json(row.ceiling),
  state: row.state as C.AiTest["state"],
  partsDone: json(row.parts_done),
  spent: json(row.spent),
  parts: jsonOrNull(row.parts),
  holds: json<JsonValue>(row.holds),
  sent: row.sent === null ? null : Number(row.sent) === 1,
});

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export async function aiTests(state: AiState, ctx: CallContext): Answer<readonly C.AiTest[], Admin> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  return accept(state.rows(sql`SELECT * FROM ${OWN_AI_TEST} ORDER BY made_ms DESC, rowid DESC`).map(testOf));
}

/** How long a test the tester knows nothing of may still be starting. */
const STARTING = 10 * 60_000;

/** Reads a running test and records how far it is, or what it found; one the tester has lost has failed. */
export async function readTest(state: AiState, test: C.AiTestId): Promise<void> {
  const { tester } = state.given.reach;
  if (tester === null) return;
  const read = await tester.read(test);
  const row = testRow(state, test);
  if (row === null || row.state !== "running") return;
  const over = (put: Put, to: "found" | "failed") =>
    put(sql`UPDATE ${OWN_AI_TEST} SET state = ${to} WHERE test = ${test}`);
  state.write(MACHINE, (put) => {
    if (read === null) {
      if (state.nowMs() - Number(row.made_ms) >= STARTING) over(put, "failed");
      return;
    }
    if (read.state === "failed") return over(put, "failed");
    if (read.state === "running")
      return put(
        sql`UPDATE ${OWN_AI_TEST} SET parts_done = ${JSON.stringify(read.partsDone)}, spent = ${JSON.stringify(read.spent)} WHERE test = ${test}`,
      );
    const { parts, spent, sealed, holds } = read.found;
    const done = Object.entries(parts).flatMap(([part, { verdict }]) => (verdict === "not_tested" ? [] : [part]));
    put(
      sql`UPDATE ${OWN_AI_TEST} SET parts_done = ${JSON.stringify(done)}, spent = ${JSON.stringify(spent)}, parts = ${JSON.stringify(parts)}, sealed = ${sealed}, holds = ${JSON.stringify(holds)} WHERE test = ${test}`,
    );
    over(put, "found");
    const own = ownRow(state, String(row.ai));
    // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
    if (own === null || restsOn(json(own.own)) !== row.rests_on) return;
    // A part this test left out keeps what an earlier one found of the same AI.
    const before = jsonOrNull<NonNullable<C.OwnAi["result"]>>(own.result)?.parts;
    const all = byName(PARTS, (part) =>
      parts[part].verdict === "not_tested" ? (before?.[part] ?? parts[part]) : parts[part],
    );
    put(
      sql`UPDATE ${OWN_AI} SET result = ${JSON.stringify({ test, day: utcDay(state.nowMs()), parts: all })} WHERE ai = ${own.ai ?? null}`,
    );
  });
}

export async function stopTest(
  state: AiState,
  ctx: CallContext,
  { test }: { readonly test: C.AiTestId },
): Answer<C.AiTest, Admin | C.TestAbsent> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  if (testRow(state, test)?.state !== "running") return refuse("test_absent");
  // What it spent is read first: a stopped test may have nothing more to tell.
  await readTest(state, test);
  if (testRow(state, test)?.state !== "running") return refuse("test_absent");
  await state.given.reach.tester?.stop(test);
  state.write(ctx.caller, (put) =>
    put(sql`UPDATE ${OWN_AI_TEST} SET state = ${"stopped"} WHERE test = ${test} AND state = ${"running"}`),
  );
  return accept(testOf(testRow(state, test) as Row));
}

// canon:jg6v82 — Test an AI that isn't listed
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function sendTestResults(
  state: AiState,
  ctx: CallContext,
  { test, send }: { readonly test: C.AiTestId; readonly send: boolean },
): Answer<C.AiTest, Admin | C.TestAbsent | C.ServiceUnavailable> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = testRow(state, test);
  // Results already sent can be neither sent again nor taken back.
  if (row === null || row.state !== "found" || row.sealed === null || Number(row.sent) === 1)
    return refuse("test_absent");
  if (send && !((await state.given.reach.send?.({ what: "test_results", sealed: String(row.sealed) })) ?? false))
    return refuse("service_unavailable");
  state.write(ctx.caller, (put) => put(sql`UPDATE ${OWN_AI_TEST} SET sent = ${send ? 1 : 0} WHERE test = ${test}`));
  return accept(testOf(testRow(state, test) as Row));
}

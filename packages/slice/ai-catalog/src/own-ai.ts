// A team's own AI, which the list does not name: what an administrator states of it, its test in the locked container,
// and the results sent or kept.
import { instructionsFor } from "@civicsmith/fleet-agent";
import type { AiTester, Disclosure, Started, TestState } from "@civicsmith/fleet-ai-tester";
import { type GatewayProvider, type KeyholderLimit, keyDoors } from "@civicsmith/fleet-keyholder";
import { type AiPart, drawSet, FULL_SET, readMeasure, sizeOf } from "@civicsmith/found-ai-gate";
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { PasswordWrong, SignInPaused } from "@civicsmith/kernel-credentials";
import {
  type Accepted,
  canonicalJson,
  type Instant,
  type JsonValue,
  type Outcome,
  parseInstant,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { acquireClaim, type Row, releaseClaim, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  hasComeWithCopy,
  isDrawn,
  putToBeTakenAway,
  putToBeTold,
  putTyped,
  takeAway,
  tellGateway,
} from "./at-gateway.ts";
import { Catalog, type OwnMeasured, type OwnStated, partsOf } from "./catalog.ts";
import { dropAnswersOf } from "./checks.ts";
import { AI_TEST_ID } from "./declare.ts";
import { boundBy, decimal, isAbove, ZERO } from "./money.ts";
import { accept, must, refuse } from "./outcome.ts";
import { notAdministrator, TEAM } from "./owners.ts";
import { addressOf } from "./platform.ts";
import { putChange } from "./settings.ts";
import { type AiState, json, jsonOrNull, MACHINE, type Put, textOrNull } from "./state.ts";
import { GONE_MODEL, OWN_AI, OWN_AI_TEST, TEST_TEXT } from "./tables.ts";
import { ADDRESS_MAX, isTold, nameFrom, PARTS } from "./words.ts";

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

/** Whether a name can be one that an administrator gave a custom provider at the gateway: in the form it has there, and
 *  none that Civicsmith makes. */
const isGivenByHand = (gateway: string): boolean =>
  /^custom-[a-z0-9_-]{1,93}$/.test(gateway) && !isDrawn(gateway) && !keyDoors.some((door) => door.gateway === gateway);

/** What a test's result rests on: change it, and the result says nothing of the AI any more. */
const restsOn = ({ address, model, adapter, host }: OwnStated): string =>
  sha256(canonicalJson({ address, model, adapter, host }));

// ---- what an administrator states ----

type SaveCode =
  | Admin
  | C.AiUnknown
  | C.NameMalformed
  | C.AddressRefused
  | C.AddressFixed
  | C.KeyUseFixed
  | C.GatewayNameRefused
  | C.AdapterUnknown;

// canon:jg6v82 — Test an AI that isn't listed
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function saveOwnAi(
  state: AiState,
  ctx: CallContext,
  {
    ai,
    own: { gateway, ...own },
  }: { readonly ai: C.AiId | null; readonly own: OwnStated & { readonly gateway: GatewayProvider | null } },
): Answer<C.OwnAi, SaveCode> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = ai === null ? null : ownRow(state, ai);
  if (ai !== null && row === null) return refuse("ai_unknown");
  const name = nameFrom(own.name);
  if (name === null) return refuse("name_malformed");
  if (!isPublicAddress(own.address)) return refuse("address_refused");
  const before = row === null ? null : json<OwnStated>(row.own);
  if (before !== null && before.address !== own.address) return refuse("address_fixed");
  if (before !== null && before.takesKey !== own.takesKey) return refuse("key_use_fixed");
  const known = ai === null ? null : ownNow(state, ai).atGateway;
  if (gateway !== null && !((known?.state === "to_be_typed" || known?.state === "typed") && isGivenByHand(gateway)))
    return refuse("gateway_name_refused");
  if (!state.given.adapters.some((adapter) => adapter.name === own.adapter)) return refuse("adapter_unknown");
  const stated: OwnStated = { ...own, name };
  const isCorrected = gateway !== null && known?.state === "typed" && known.gateway !== gateway;
  const { accounts } = state;
  if (isCorrected && accounts === null)
    throw new TypeError("ai-catalog: a name at the gateway was corrected before the accounts were registered");
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  const recipient =
    row !== null && before?.host === stated.host
      ? String(row.recipient)
      : JSON.stringify({ provider: state.draw("own-provider"), host: state.draw("own-host") });
  const isTestedAs = before !== null && restsOn(before) === restsOn(stated);
  const result = isTestedAs ? (row?.result ?? null) : null;
  const id = ai ?? (state.draw("own") as C.AiId);
  const isToBeTold = ai === null && stated.takesKey;
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${OWN_AI} (ai, plan, own, recipient, result, saved_at) VALUES (${id}, ${state.draw("own-plan")}, ${JSON.stringify(stated)}, ${recipient}, NULL, ${state.now()})
        ON CONFLICT (ai) DO UPDATE SET own = excluded.own, recipient = excluded.recipient, result = ${result}`,
    );
    if (isToBeTold) putToBeTold(state, put, id);
    if (gateway !== null) putTyped(state, put, id, gateway);
    if (isCorrected && row !== null) accounts?.doorChanged(put.tx, { plan: row.plan as C.AiPlanId, by: ctx.caller });
    // canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
    if (!isTestedAs) dropAnswersOf(put, id);
    // No list says when its host serves the model again: an administrator does, by saving it.
    put(sql`DELETE FROM ${GONE_MODEL} WHERE ai = ${id}`);
    putChange(state, put, TEAM, ctx.caller, "own_ai_saved", { ai: id, name });
  });
  if (isCorrected) await accounts?.settled(ctx);
  if (isToBeTold) {
    // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
    await arm(state.given.scheduler);
    await tellGateway(state, id);
  }
  // Another administrator may have removed it while the rest was waited for.
  return ownRow(state, id) === null ? refuse("ai_unknown") : accept(ownNow(state, id));
}

const ownRow = (state: AiState, ai: string): Row | null =>
  state.row(sql`SELECT * FROM ${OWN_AI} WHERE ai = ${ai} AND removed_at IS NULL`);

function ownNow(state: AiState, id: C.AiId): C.OwnAi {
  const own = new Catalog(state).own.find((held) => held.ai.ai === id);
  if (own === undefined) throw new TypeError("ai-catalog: a team's own AI just written is not held");
  return own.ai;
}

// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function removeOwnAi(
  state: AiState,
  ctx: CallContext,
  { ai }: { readonly ai: C.AiId },
): Answer<
  { readonly ai: C.AiId; readonly atGateway: "nothing" | "not_known" | "gone" | "to_be_taken_away" | "left" },
  Admin | C.AiUnknown
> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = ownRow(state, ai);
  if (row === null) return refuse("ai_unknown");
  const { name, takesKey } = json<OwnStated>(row.own);
  const { accounts } = state;
  if (accounts === null) throw new TypeError("ai-catalog: an AI was removed before the accounts were registered");
  const running = state.rows(
    sql`SELECT test FROM ${OWN_AI_TEST} WHERE ai = ${ai} AND state IN (${"running"}, ${"stopping"})`,
  );
  const cameWithCopy = takesKey && hasComeWithCopy(state, ai);
  const told = state.write(ctx.caller, (put) => {
    put(sql`UPDATE ${OWN_AI} SET removed_at = ${state.now()} WHERE ai = ${ai}`);
    put(sql`UPDATE ${OWN_AI_TEST} SET state = ${"stopping"} WHERE ai = ${ai} AND state = ${"running"}`);
    dropAnswersOf(put, ai);
    accounts.planGone(put.tx, { plan: row.plan as C.AiPlanId, aiName: name, by: ctx.caller });
    putChange(state, put, TEAM, ctx.caller, "own_ai_removed", { ai, name });
    return putToBeTakenAway(state, put, ai);
  });
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  await Promise.all([accounts.settled(ctx), arm(state.given.scheduler)]);
  for (const { test } of running) await followTest(state, test as C.AiTestId);
  // The keys of the accounts are taken out first, as far as they can be now.
  const atGateway = told === null ? (cameWithCopy ? "not_known" : "nothing") : await takeAway(state, told);
  await arm(state.given.scheduler);
  return accept({ ai, atGateway });
}

// ---- testing it ----

/** What the items of a test are drawn from to be measured: they are asked of no AI, and any other set is as long. */
const SIZED_BY = "a set drawn to be measured and asked of no AI";
/** About how many characters come to a token, at most and at least; how many tokens a page's picture is taken for, and
 *  how many an answer runs to, each from least to most. What an AI writes is its own, so the estimate is rough. */
const CHARACTERS = { low: 5, high: 3 };
const PICTURE = { low: 800, high: 3000 };
const WRITTEN = { low: 60, high: 1500 };

/** What a test would take: the size of the items it asks, at the prices stated. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export async function estimateTest(
  state: AiState,
  ctx: CallContext,
  { ai, parts }: { readonly ai: C.AiId; readonly parts: readonly AiPart[] },
): Answer<C.Estimate, Admin | C.AiUnknown> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = ownRow(state, ai);
  if (row === null) return refuse("ai_unknown");
  const drawn = drawSet(SIZED_BY, FULL_SET, sha256, instructionsFor);
  if (!drawn.ok) throw new TypeError(`ai-catalog: no items to measure a test by (${drawn.code})`);
  const { calls, characters, pictures } = sizeOf(drawn.set.items.filter((item) => parts.includes(item.part)));
  const tokensAt = (end: "low" | "high"): number =>
    Math.ceil(characters[end] / CHARACTERS[end]) + pictures[end] * PICTURE[end] + calls[end] * WRITTEN[end];
  const tokens = { low: tokensAt("low"), high: tokensAt("high") };
  const { prices } = json<OwnStated>(row.own);
  const stated = prices.known ? prices.value : null;
  const low = boundBy(stated, "least", tokens.low, calls.low);
  const high = boundBy(stated, "most", tokens.high, calls.high);
  const isPriced = low !== null && high !== null;
  return accept({
    known: true,
    from: "gate",
    calls,
    tokens,
    money: isPriced ? [{ low, high }] : [],
    callsWithoutMoney: isPriced ? { low: 0, high: 0 } : calls,
  });
}

/** What a test has spent before anything is asked. */
const NO_USE: C.UseTotals = Object.freeze({
  calls: 0,
  tokens: 0,
  callsWithoutTokens: 0,
  money: [],
  callsWithoutMoney: 0,
});

/** Whether the prices stated keep a ceiling: what is sent and what is written each has one from its first token, all in
 *  the ceiling's currency. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
const canKeepTo = ({ prices }: OwnStated, { currency }: C.Money): boolean =>
  prices.known &&
  prices.value.every(({ price }) => price.currency === currency) &&
  (["input", "output"] as const).every((metered) =>
    prices.value.some((line) => line.metered === metered && line.aboveInput === null),
  );

type TestCode =
  | C.ArgumentsMalformed
  | Admin
  | PasswordWrong
  | SignInPaused
  | C.AiUnknown
  | C.NameMalformed
  | C.LimitsNotTold
  | C.TestRunning
  | Extract<Started, { readonly ok: false }>["code"];

// canon:jg6v82 — Test an AI that isn't listed
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function startTest(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly ai: C.AiId;
    readonly parts: readonly AiPart[];
    readonly withKey: boolean;
    readonly ceiling: C.Money;
    readonly named: string | null;
    readonly limitsTold: readonly KeyholderLimit[];
    readonly password: string;
  },
): Answer<{ readonly test: C.AiTest; readonly give: C.SecretForm | null }, TestCode> {
  const { ai, parts, withKey, ceiling } = args;
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  if (new Set(parts).size !== parts.length || !isAbove(decimal(ceiling.amount), ZERO))
    return refuse("arguments_malformed");
  const asked = ownRow(state, ai);
  if (asked === null) return refuse("ai_unknown");
  const named = args.named === null ? null : nameFrom(args.named);
  if (args.named !== null && named === null) return refuse("name_malformed");
  if (!canKeepTo(json(asked.own), ceiling)) return refuse("prices_unstated");
  if (withKey && !isTold("key", args.limitsTold)) return refuse("limits_not_told");
  const confirmed = await state.given.confirmPassword(ctx, args.password);
  if (!confirmed.ok) return confirmed;
  const row = ownRow(state, ai);
  if (row === null) return refuse("ai_unknown");
  const own = json<OwnStated>(row.own);
  // They may have been changed while the password was judged.
  if (!canKeepTo(own, ceiling)) return refuse("prices_unstated");
  if (
    state.row(
      sql`SELECT 1 AS held FROM ${OWN_AI_TEST} WHERE ai = ${ai} AND state IN (${"running"}, ${"stopping"}) LIMIT 1`,
    ) !== null
  )
    return refuse("test_running");
  const { tester } = state.given.reach;
  if (tester === null) return refuse("tester_unavailable");
  // Recorded before it starts, so a second is refused meanwhile and one cut short is found and ended.
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  const test = state.write(ctx.caller, (put) => {
    const id = put.issue(AI_TEST_ID);
    put(
      sql`INSERT INTO ${OWN_AI_TEST} (test, ai, rests_on, made_by, at, made_ms, ceiling, named, state, parts_done, spent)
        VALUES (${id}, ${ai}, ${restsOn(own)}, ${ctx.caller}, ${state.now()}, ${state.nowMs()}, ${JSON.stringify(ceiling)}, ${named}, ${"running"}, ${"[]"}, ${JSON.stringify(NO_USE)})`,
    );
    return id;
  });
  const { name, address, model, adapter, host, prices } = own;
  const started = await tester.start({
    test,
    ai: { name, address, model, adapter, host, prices },
    withKey,
    parts,
    ceiling,
    team: named,
  });
  // One that may have begun may be spending, so it stays to be read and stopped.
  if (!started.ok && started.code !== "start_unknown")
    state.write(ctx.caller, (put) => put(sql`DELETE FROM ${OWN_AI_TEST} WHERE test = ${test}`));
  else await arm(state.given.scheduler);
  if (!started.ok) return started;
  const give =
    started.value === null
      ? null
      : { form: started.value.form, lapses: must(parseInstant(started.value.lapses), "when a key's form lapses") };
  return accept({ test: testOf(testRow(state, test) as Row), give });
}

const testRow = (state: AiState, test: string): Row | null =>
  state.row(sql`SELECT * FROM ${OWN_AI_TEST} WHERE test = ${test}`);

const testOf = (row: Row): C.AiTest => ({
  test: row.test as C.AiTestId,
  ai: row.ai as C.AiId,
  by: row.made_by as C.AiTest["by"],
  at: row.at as Instant,
  ceiling: json(row.ceiling),
  named: textOrNull(row.named),
  state: row.state as C.AiTest["state"],
  partsDone: json(row.parts_done),
  spent: json(row.spent),
  because: textOrNull<NonNullable<C.AiTest["because"]>>(row.because),
  disclosure: jsonOrNull(row.disclosure),
  parts: jsonOrNull(row.parts),
  unsealed: textOrNull<NonNullable<C.AiTest["unsealed"]>>(row.unsealed),
  sent: row.sent === null ? null : Number(row.sent) === 1,
});

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export async function aiTests(state: AiState, ctx: CallContext): Answer<readonly C.AiTest[], Admin> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  return accept(state.rows(sql`SELECT * FROM ${OWN_AI_TEST} ORDER BY made_ms DESC, test DESC`).map(testOf));
}

// ---- what is too long for a row ----

/** The most characters of one piece: three bytes each at most, within what a row holds. */
const PIECE = 500_000;

function putText(put: Put, test: string, what: "holds" | "sealed", text: string): void {
  put(sql`DELETE FROM ${TEST_TEXT} WHERE test = ${test} AND what = ${what}`);
  for (let piece = 0, from = 0; from < text.length; piece++) {
    const end = from + PIECE;
    // A character of two halves is kept whole, or neither half could be stored.
    const to = /[\uD800-\uDBFF]/.test(text.charAt(end - 1)) && end < text.length ? end - 1 : end;
    put(
      sql`INSERT INTO ${TEST_TEXT} (test, what, piece, text) VALUES (${test}, ${what}, ${piece}, ${text.slice(from, to)})`,
    );
    from = to;
  }
}

function textHeld(state: AiState, test: string, what: "holds" | "sealed"): string | null {
  const rows = state.rows(sql`SELECT text FROM ${TEST_TEXT} WHERE test = ${test} AND what = ${what} ORDER BY piece`);
  return rows.length === 0 ? null : rows.map((row) => String(row.text)).join("");
}

// canon:jg6v82 — Test an AI that isn't listed
export async function aiTestHolds(
  state: AiState,
  ctx: CallContext,
  { test }: { readonly test: C.AiTestId },
): Answer<{ readonly holds: JsonValue }, Admin | C.TestAbsent> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  if (testRow(state, test)?.state !== "found") return refuse("test_absent");
  return accept({ holds: jsonOrNull<JsonValue>(textHeld(state, test, "holds")) });
}

// ---- following a test ----

/** How long a test the tester knows nothing of may still be starting. */
const STARTING = 10 * 60_000;

const NO_TESTER: Pick<AiTester, "read" | "stop"> = {
  read: async () => ({ state: "unreachable" }),
  stop: async () => false,
};

/** Reads a test that is not over and records how far it is, or what became of it; and has one that is to stop ended
 *  first. While the tester cannot be reached nothing is said of the test, and it is followed again later. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function followTest(state: AiState, test: C.AiTestId): Promise<void> {
  const tester = state.given.reach.tester ?? NO_TESTER;
  const isStopped = testRow(state, test)?.state === "stopping";
  if (isStopped && !(await tester.stop(test))) return;
  const read = await tester.read(test);
  const row = testRow(state, test);
  if (row === null || (row.state !== "running" && row.state !== "stopping")) return;
  // One that was to stop only since it was read has not been asked to, and is followed again for that.
  if (row.state === "stopping" && !isStopped && (read === null || read.state === "running")) return;
  state.write(MACHINE, (put) => putRead(state, put, row, read, isStopped));
}

type Following = "running" | "stopped" | "failed" | "found";

/** Records what the tester said of a test, or that it knows of none; `isStopped` where the tester had been told to stop
 *  it. */
function putRead(state: AiState, put: Put, row: Row, read: TestState | null, isStopped: boolean): void {
  const test = String(row.test);
  const say = (to: Following, because: string | null): void =>
    put(sql`UPDATE ${OWN_AI_TEST} SET state = ${to}, because = ${because} WHERE test = ${test}`);
  const tell = (spent: C.UseTotals, disclosure: Disclosure | null): void =>
    put(
      sql`UPDATE ${OWN_AI_TEST} SET spent = ${JSON.stringify(spent)}, disclosure = ${disclosure === null ? null : JSON.stringify(disclosure)} WHERE test = ${test}`,
    );
  // Asked to stop, one that was over already keeps what it found, so nothing is said of it until it is read.
  if (read?.state === "unreachable") return;
  if (read === null) {
    if (isStopped) say("stopped", "stopped");
    else if (state.nowMs() - Number(row.made_ms) >= STARTING) say("failed", "test_not_known");
    return;
  }
  if (read.state === "found") return putFound(state, put, row, read.found);
  tell(read.spent, read.disclosure);
  if (read.state === "running") {
    put(sql`UPDATE ${OWN_AI_TEST} SET parts_done = ${JSON.stringify(read.partsDone)} WHERE test = ${test}`);
    if (isStopped) say("stopped", "stopped");
  } else say(isStopped || read.because === "stopped" ? "stopped" : "failed", read.because);
}

/** Whether a test is one that marks can judge a part by, whatever marks are in force now: one cut short, or answered by
 *  another model, says nothing against what an earlier one found, while one that waits for a mark, or for
 *  investigating to pass, does. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
function couldRate(state: AiState, part: AiPart, test: NonNullable<OwnMeasured["tried"][AiPart]>): boolean {
  const { because } = partsOf({ [part]: test }, state.given.marks)[part];
  return because === null || because === "no_mark" || because === "after_investigating";
}

function putFound(state: AiState, put: Put, row: Row, found: Extract<TestState, { state: "found" }>["found"]): void {
  const test = String(row.test) as C.AiTestId;
  const { parts, spent, sealed, unsealed, holds, disclosure, endedEarly } = found;
  const done = Object.entries(parts).flatMap(([part, { verdict }]) => (verdict === "not_tested" ? [] : [part]));
  put(
    sql`UPDATE ${OWN_AI_TEST} SET state = ${"found"}, because = ${endedEarly}, parts_done = ${JSON.stringify(done)}, spent = ${JSON.stringify(spent)}, disclosure = ${disclosure === null ? null : JSON.stringify(disclosure)},
      parts = ${JSON.stringify(parts)}, unsealed = ${unsealed} WHERE test = ${test}`,
  );
  if (sealed !== null) putText(put, test, "sealed", sealed);
  if (holds !== null) putText(put, test, "holds", JSON.stringify(holds));
  const own = ownRow(state, String(row.ai));
  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  if (own === null || restsOn(json(own.own)) !== row.rests_on) return;
  // The tester may be of another release, and what it measured is judged for as long as the AI is kept.
  const measured = readMeasure(found.measure);
  if (!measured.ok) return;
  const before = jsonOrNull<OwnMeasured>(own.result)?.tried ?? {};
  // The day it ended, however much later the tester was read.
  const day = found.day as C.Day;
  const tried: { [P in AiPart]?: NonNullable<OwnMeasured["tried"][P]> } = { ...before };
  for (const part of PARTS) {
    const mine = measured.measure.parts[part];
    if (mine === undefined) continue;
    const next = { measure: { ...measured.measure, parts: { [part]: mine } }, day };
    const held = before[part];
    if (held === undefined || couldRate(state, part, next) || !couldRate(state, part, held)) tried[part] = next;
  }
  put(
    sql`UPDATE ${OWN_AI} SET result = ${JSON.stringify({ test, day, tried } satisfies OwnMeasured)} WHERE ai = ${own.ai ?? null}`,
  );
}

export async function stopTest(
  state: AiState,
  ctx: CallContext,
  { test }: { readonly test: C.AiTestId },
): Answer<C.AiTest, Admin | C.TestAbsent> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const goesOn = () => ["running", "stopping"].includes(String(testRow(state, test)?.state));
  if (!goesOn()) return refuse("test_absent");
  // One that is over already keeps what it found.
  await followTest(state, test);
  if (testRow(state, test)?.state === "running") {
    state.write(ctx.caller, (put) =>
      put(sql`UPDATE ${OWN_AI_TEST} SET state = ${"stopping"} WHERE test = ${test} AND state = ${"running"}`),
    );
    await followTest(state, test);
  } else if (!goesOn() && testRow(state, test)?.state !== "stopped") return refuse("test_absent");
  await arm(state.given.scheduler);
  // One whose start was refused meanwhile never was, and has no row.
  const row = testRow(state, test);
  return row === null ? refuse("test_absent") : accept(testOf(row));
}

/** What an administrator does with the results of a test that found something and sent none yet: `does` is given what
 *  records whether they were sent. While one is at it nobody else is, so that they go once. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function settling<Code extends string>(
  state: AiState,
  ctx: CallContext,
  test: C.AiTestId,
  does: (say: (sent: boolean) => Accepted<C.AiTest>) => Accepted<C.AiTest> | Answer<C.AiTest, Code>,
): Answer<C.AiTest, Admin | C.TestAbsent | Code> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = testRow(state, test);
  // Results already sent can be neither sent again nor taken back.
  if (row === null || row.state !== "found" || Number(row.sent) === 1) return refuse("test_absent");
  const claim = acquireClaim(state.store, `send ${test}`, ctx.caller, SEND_TERM);
  if (!claim.ok) return refuse("test_absent");
  try {
    return await does((sent) => {
      state.write(ctx.caller, (put) => put(sql`UPDATE ${OWN_AI_TEST} SET sent = ${sent ? 1 : 0} WHERE test = ${test}`));
      return accept(testOf(testRow(state, test) as Row));
    });
  } finally {
    releaseClaim(state.store, claim.value);
  }
}

// canon:jg6v82 — Test an AI that isn't listed
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export const sendTestResults = (
  state: AiState,
  ctx: CallContext,
  { test }: { readonly test: C.AiTestId },
): Answer<C.AiTest, Admin | C.TestAbsent | C.ResultsUnsealed | C.ServiceUnavailable> =>
  settling<C.ResultsUnsealed | C.ServiceUnavailable>(state, ctx, test, async (say) => {
    const sealed = textHeld(state, test, "sealed");
    if (sealed === null) return refuse("results_unsealed");
    return ((await state.given.reach.send?.({ what: "test_results", sealed })) ?? false)
      ? say(true)
      : refuse("service_unavailable");
  });

/** Records that the results stay here. It reads none of them and asks nobody. */
// canon:jg6v82 — Test an AI that isn't listed
export const keepTestResults = (
  state: AiState,
  ctx: CallContext,
  { test }: { readonly test: C.AiTestId },
): Answer<C.AiTest, Admin | C.TestAbsent> => settling<never>(state, ctx, test, (say) => say(false));

/** Longer than sending one test's results takes. */
const SEND_TERM = 5 * 60_000;

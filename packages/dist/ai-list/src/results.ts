// What teams send and what is found in it: challenges, sealed results, counts, and the results recorded.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { parseSha256, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type AiId, type AiPart, type Day, readAiList } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { endsCounting, pooled } from "./figures.ts";
import { accept, must, refuse } from "./outcome.ts";
import { SEALED_MAX } from "./routes.ts";
import { byPart, day, digest, list, misshapen, orNull, type Reader, record, said, whole } from "./shapes.ts";
import { DAY_MS, dayOf, HOUR_MS, instantOf, json, type Maker, type ServiceState } from "./state.ts";
import { COUNT, FACT, MARKING, RESULT, SEALED } from "./tables.ts";

const hexOf = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

// ---- challenges ----

/** How long a challenge stands: a test runs for hours, and an administrator may take days to look at what it found
 *  before sending it. */
const CHALLENGE_LIFE = 30 * DAY_MS;

function marking(state: ServiceState): string {
  const held = state.row(sql`SELECT secret FROM ${MARKING}`);
  if (held !== null) return String(held.secret);
  const secret = new Uint8Array(32);
  state.given.randomness.fill(secret);
  state.write("rule", (put) => put(sql`INSERT INTO ${MARKING} (one, secret) VALUES (1, ${hexOf(secret)})`));
  return hexOf(secret);
}

async function markOf(state: ServiceState, given: string): Promise<string> {
  const utf8 = (text: string) => new TextEncoder().encode(text);
  const hmac = { name: "HMAC", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("raw", utf8(marking(state)), hmac, false, ["sign"]);
  return hexOf(new Uint8Array(await crypto.subtle.sign("HMAC", key, utf8(given))));
}

/** A challenge carries its own instant and the service's mark, so giving one writes nothing: a flood of askers fills no
 *  table and keeps nobody out. */
export async function newChallenge(state: ServiceState): Promise<C.Challenge> {
  const now = state.nowMs();
  const drawn = new Uint8Array(16);
  state.given.randomness.fill(drawn);
  const given = `${now}.${hexOf(drawn)}`;
  return { challenge: `${given}.${await markOf(state, given)}`, expires: instantOf(now + CHALLENGE_LIFE) };
}

/** When a challenge was given, or `null` where this service gave none such. */
async function givenAt(state: ServiceState, challenge: string): Promise<number | null> {
  const [, given = "", at = "", mark = ""] = /^((\d{1,16})\.[0-9a-f]{32})\.([0-9a-f]{64})$/.exec(challenge) ?? [];
  // Two digests are compared, so that how long it takes tells nothing of the mark.
  return given !== "" && sha256(await markOf(state, given)) === sha256(mark) ? Number(at) : null;
}

// ---- sealed results ----

/** The most sealed results that may wait to be opened: a flood stops here, and the file store has a known limit. */
const WAITING_MAX = 1000;
const placeOf = (receipt: string): string => `sealed/${receipt}`;

const sealedRow = (state: ServiceState, receipt: string): Row | null =>
  state.row(sql`SELECT * FROM ${SEALED} WHERE receipt = ${receipt} AND state IN (${"waiting"}, ${"recorded"})`);

/** Why sealed results were not taken: empty, too long or not plain text; too many wait; or they could not be kept. */
export type NotReceived = "sealed_malformed" | "waiting_full" | C.FilesUnavailable;

// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function receiveSealed(state: ServiceState, sealed: string): Promise<Outcome<Sha256Hex, NotReceived>> {
  if (sealed.trim() === "" || sealed.length > SEALED_MAX || !/^[\t\n\r -~]*$/.test(sealed))
    return refuse("sealed_malformed");
  const receipt = sha256(sealed);
  const held = state.row(sql`SELECT state FROM ${SEALED} WHERE receipt = ${receipt}`);
  if (held !== null && held.state !== "arriving") return accept(receipt);
  const waits = state.row(sql`SELECT COUNT(*) AS n FROM ${SEALED} WHERE state IN (${"arriving"}, ${"waiting"})`);
  if (held === null && Number(waits?.n) >= WAITING_MAX) return refuse("waiting_full");
  // The row comes first, so that a file whose arrival is cut short is found and removed.
  state.write("rule", (put) =>
    put(
      sql`INSERT INTO ${SEALED} (receipt, received_ms, length, state) VALUES (${receipt}, ${state.nowMs()}, ${sealed.length}, ${"arriving"}) ON CONFLICT (receipt) DO UPDATE SET received_ms = excluded.received_ms`,
    ),
  );
  try {
    await state.given.files.put(placeOf(receipt), sealed);
  } catch {
    return refuse("files_unavailable");
  }
  setSealed(state, "rule", receipt, "waiting", "arriving");
  return accept(receipt);
}

const setSealed = (state: ServiceState, maker: Maker, receipt: string, next: string, from: string): void =>
  state.write(maker, (put) =>
    put(sql`UPDATE ${SEALED} SET state = ${next} WHERE receipt = ${receipt} AND state = ${from}`),
  );

export const waitingResults = (state: ServiceState): readonly C.SealedWaiting[] =>
  state
    .rows(
      sql`SELECT receipt, received_ms, length FROM ${SEALED} WHERE state = ${"waiting"} ORDER BY received_ms, receipt LIMIT 100`,
    )
    .map((row) => ({
      receipt: must(parseSha256(row.receipt), "a receipt"),
      received: instantOf(Number(row.received_ms)),
      length: Number(row.length),
    }));

export async function takeSealed(
  state: ServiceState,
  { receipt }: { readonly receipt: Sha256Hex },
): Promise<Outcome<string, C.ReceiptUnknown | C.FilesUnavailable>> {
  if (sealedRow(state, receipt) === null) return refuse("receipt_unknown");
  try {
    const file = await state.given.files.get(placeOf(receipt));
    return file === null ? refuse("files_unavailable") : accept(await file.text());
  } catch {
    return refuse("files_unavailable");
  }
}

export async function discardSealed(
  state: ServiceState,
  maker: Maker,
  { receipt }: { readonly receipt: Sha256Hex },
): Promise<Outcome<null, C.ReceiptUnknown | C.FilesUnavailable>> {
  if (sealedRow(state, receipt) === null) return refuse("receipt_unknown");
  if (!(await removeFile(state, receipt))) return refuse("files_unavailable");
  state.write(maker, (put) => {
    put(sql`UPDATE ${SEALED} SET state = ${"gone"} WHERE receipt = ${receipt}`);
    put(sql`DELETE FROM ${RESULT} WHERE kind = ${"team"} AND source = ${receipt}`);
  });
  return accept(null);
}

const removeFile = (state: ServiceState, receipt: string): Promise<boolean> =>
  state.given.files.delete(placeOf(receipt)).then(
    () => true,
    () => false,
  );

/** Removes sealed results whose result counts no more, and what never finished arriving. */
export async function sweepSealed(state: ServiceState): Promise<void> {
  const old = state
    .rows(
      sql`SELECT s.receipt, r.day FROM ${SEALED} s JOIN ${RESULT} r ON r.kind = ${"team"} AND r.source = s.receipt WHERE s.state = ${"recorded"}`,
    )
    .filter((row) => !counts(state, row.day as Day));
  for (const { receipt } of old)
    if (await removeFile(state, String(receipt))) setSealed(state, "rule", String(receipt), "gone", "recorded");
  const cut = state.rows(
    sql`SELECT receipt FROM ${SEALED} WHERE state = ${"arriving"} AND received_ms < ${state.nowMs() - HOUR_MS}`,
  );
  for (const { receipt } of cut)
    if (await removeFile(state, String(receipt)))
      // Sent again meanwhile, it arrives anew.
      state.write("rule", (put) =>
        put(
          sql`DELETE FROM ${SEALED} WHERE receipt = ${String(receipt)} AND state = ${"arriving"} AND received_ms < ${state.nowMs() - HOUR_MS}`,
        ),
      );
}

// ---- results ----

const figures: Reader<C.PartFigures> = record<C.PartFigures>({
  groups: (value, at) => {
    const read = list(record<C.GroupTried>({ group: said, passed: whole, tried: whole }))(value, at);
    const isTwice = new Set(read.map((group) => group.group)).size !== read.length;
    return isTwice || read.some((group) => group.passed > group.tried) ? misshapen(at) : read;
  },
  limits: list(said),
});

/** The team's source or Civicsmith's own, by its kind. */
const source: Reader<C.ResultSource> = (value, at) => {
  const isTeam = (value as { readonly kind?: unknown } | null)?.kind === "team";
  const kind = (word: string) => (held: unknown, place: string) => (held === word ? held : misshapen(place));
  return isTeam
    ? record<C.ResultSource & { kind: "team" }>({ kind: kind("team") as never, receipt: digest, challenge: said })(
        value,
        at,
      )
    : record<C.ResultSource & { kind: "civicsmith" }>({ kind: kind("civicsmith") as never, run: said })(value, at);
};

/** Jobs and typical costs, read as the list's one reader reads them: a list with nothing else in it. */
const jobs: Reader<C.ResultGiven["jobs"]> = (value, at) => {
  const read = readAiList(
    JSON.stringify({
      format: "civicsmith-ai-list/1",
      number: 1,
      issued: "2026-01-01T00:00:00Z",
      providers: [],
      plans: [],
      ais: [],
      results: [
        {
          ai: null,
          name: "one",
          parts: byPart(() => ({ verdict: "not_tested", limits: [], tested: null })),
          jobs: value,
          tests: [],
        },
      ],
    }),
  );
  const held = read.ok ? read.value.results[0]?.jobs : undefined;
  return held ?? misshapen(at);
};
const typical: Reader<C.ResultGiven["typical"]> = (value, at) => {
  const given = record<{ [P in AiPart]: unknown }>(byPart(() => (held: unknown) => held ?? null))(value, at);
  return byPart((part) =>
    given[part] === null
      ? null
      : (jobs([{ job: part, seconds: { low: 0, high: 0 }, typical: given[part] }], `${at}.${part}`)[0]?.typical ??
        misshapen(at)),
  );
};

export const resultGiven: Reader<C.ResultGiven> = (value, at) => {
  const read = record<C.ResultGiven>({
    source,
    ai: said,
    name: said,
    day,
    version: said,
    team: orNull(said),
    answeredAs: list(said),
    parts: record<C.ResultGiven["parts"]>(byPart(() => orNull(figures))),
    jobs,
    typical,
  })(value, at);
  // A run of Civicsmith's own is named as Civicsmith's.
  return read.source.kind === "civicsmith" && read.team !== null ? misshapen("team") : read;
};

/** The longest result kept, in characters, within what one row may hold. */
const FOUND_MAX = 1_000_000;

export async function recordResult(
  state: ServiceState,
  maker: Maker,
  given: C.ResultGiven,
): Promise<
  Outcome<
    null,
    C.ArgumentsMalformed | C.ReceiptUnknown | C.ChallengeUnknown | C.ChallengeLate | C.ChallengeUsed,
    { readonly at?: string }
  >
> {
  const { source: from, ai, name, version, team, answeredAs, parts } = given;
  if (given.day > state.today()) return refuse("arguments_malformed", { at: "day" });
  const id = from.kind === "team" ? from.receipt : from.run;
  const challenge = from.kind === "team" ? from.challenge : null;
  const at = challenge === null ? null : await givenAt(state, challenge);
  if (from.kind === "team") {
    const sealed = sealedRow(state, id);
    if (sealed === null) return refuse("receipt_unknown");
    if (at === null) return refuse("challenge_unknown");
    const received = Number(sealed.received_ms);
    if (received < at || received > at + CHALLENGE_LIFE) return refuse("challenge_late");
    const other = state.row(sql`SELECT source FROM ${RESULT} WHERE challenge = ${challenge} AND source <> ${id}`);
    if (other !== null) return refuse("challenge_used");
  }
  const found = JSON.stringify({ answeredAs, parts, jobs: given.jobs, typical: given.typical } satisfies Found);
  if (found.length > FOUND_MAX) return refuse("arguments_malformed", { at: "" });
  state.write(maker, (put) => {
    put(
      sql`INSERT OR REPLACE INTO ${RESULT} (source, kind, ai, name, day, version, team, found, challenge, recorded) VALUES (${id}, ${from.kind}, ${ai}, ${name}, ${given.day}, ${version}, ${team}, ${found}, ${challenge}, ${state.nowMs()})`,
    );
    if (from.kind === "team") put(sql`UPDATE ${SEALED} SET state = ${"recorded"} WHERE receipt = ${id}`);
  });
  return accept(null);
}

export function withdrawName(
  state: ServiceState,
  maker: Maker,
  { receipt }: { readonly receipt: Sha256Hex },
): Outcome<null, C.ReceiptUnknown> {
  const held = state.row(sql`SELECT 1 FROM ${RESULT} WHERE kind = ${"team"} AND source = ${receipt}`);
  if (held === null) return refuse("receipt_unknown");
  state.write(maker, (put) =>
    put(sql`UPDATE ${RESULT} SET team = NULL WHERE kind = ${"team"} AND source = ${receipt}`),
  );
  return accept(null);
}

type Found = Pick<C.ResultGiven, "answeredAs" | "parts" | "jobs" | "typical">;
/** A result as recorded. */
export type Test = Found & {
  readonly source: string;
  readonly kind: C.ResultSource["kind"];
  readonly ai: AiId;
  readonly name: string;
  readonly day: Day;
  readonly version: string;
  readonly team: string | null;
};

const testOf = (row: Row): Test =>
  ({
    source: row.source,
    kind: row.kind,
    ai: row.ai,
    name: row.name,
    day: row.day,
    version: row.version,
    team: row.team,
    ...json<Found>(row.found),
  }) as Test;

/** Civicsmith's own tests of an AI, the newest first. */
export const ownTests = (state: ServiceState, ai: AiId): readonly Test[] =>
  state
    .rows(
      sql`SELECT * FROM ${RESULT} WHERE ai = ${ai} AND kind = ${"civicsmith"} ORDER BY day DESC, recorded DESC, source DESC`,
    )
    .map(testOf);

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
const counts = (state: ServiceState, tested: Day): boolean => state.today() < endsCounting(tested);

/** Every result that counts, the newest test first. */
export const countingTests = (state: ServiceState): readonly Test[] =>
  state
    .rows(
      sql`SELECT * FROM ${RESULT} WHERE day > ${dayOf(state.nowMs() - 190 * DAY_MS)} ORDER BY day DESC, recorded DESC, source DESC`,
    )
    .map(testOf)
    .filter((test) => counts(state, test.day));

/** What teams' counting results at one version of the gate together found of an AI in each part, `null` for a part none
 *  tested. */
export function teamsFigures(state: ServiceState, ai: AiId): (part: AiPart, version: string) => C.PartFigures | null {
  const tests = countingTests(state).filter((test) => test.ai === ai && test.kind === "team");
  return (part, version) => {
    const found = tests.flatMap((test) => (test.version === version ? (test.parts[part] ?? []) : []));
    return found.length === 0 ? null : pooled(found);
  };
}

// ---- counts ----

/** How far back a day's counts are taken: a copy that could not reach the service catches up over a month. */
const COUNT_DAYS = 40;
/** The most one day's sum is kept to, so that sums stay whole numbers a reader can hold. */
const SUM_MAX = Number.MAX_SAFE_INTEGER;

export const countsGiven: Reader<readonly C.CountsOfDay[]> = list((value, at) => {
  const read = record<C.CountsOfDay>({
    ai: said,
    day,
    calls: whole,
    errors: whole,
    refusals: whole,
    otherModel: whole,
  })(value, at);
  const isMore = read.errors > read.calls || read.refusals > read.calls || read.otherModel > read.calls;
  return isMore ? misshapen(at) : read;
});

/** Adds counts to their AI's day. One of an AI the facts lack, of a day still to end or of one long past is passed over
 *  rather than refused, so that a copy with an older list goes on to its next days. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export function receiveCounts(state: ServiceState, given: readonly C.CountsOfDay[]): void {
  const known = new Set(state.rows(sql`SELECT id FROM ${FACT} WHERE of = ${"ai"}`).map((row) => row.id));
  const [from, today] = [dayOf(state.nowMs() - COUNT_DAYS * DAY_MS), state.today()];
  const taken = given.filter((count) => known.has(count.ai) && count.day >= from && count.day < today);
  if (taken.length === 0) return;
  state.write("rule", (put) => {
    for (const { ai, day: on, calls, errors, refusals, otherModel } of taken)
      put(
        sql`INSERT INTO ${COUNT} AS held (ai, day, calls, errors, refusals, other_model) VALUES (${ai}, ${on}, ${calls}, ${errors}, ${refusals}, ${otherModel})
          ON CONFLICT (ai, day) DO UPDATE SET calls = MIN(${SUM_MAX}, held.calls + excluded.calls), errors = MIN(${SUM_MAX}, held.errors + excluded.errors), refusals = MIN(${SUM_MAX}, held.refusals + excluded.refusals), other_model = MIN(${SUM_MAX}, held.other_model + excluded.other_model)`,
      );
  });
}

export const sharedCounts = (
  state: ServiceState,
  { from, to }: { readonly from: Day; readonly to: Day },
): readonly C.CountsOfDay[] =>
  state.rows(sql`SELECT * FROM ${COUNT} WHERE day >= ${from} AND day <= ${to} ORDER BY day, ai`).map((row) => ({
    ai: row.ai as AiId,
    day: row.day as Day,
    calls: Number(row.calls),
    errors: Number(row.errors),
    refusals: Number(row.refusals),
    otherModel: Number(row.other_model),
  }));

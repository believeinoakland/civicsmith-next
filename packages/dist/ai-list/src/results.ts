// What teams send and what is found in it: challenges, sealed results, counts, and the results recorded.
import { type AiPart, readMeasure } from "@civicsmith/found-ai-gate";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Instant, parseSha256, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type AiId, type Day, type ListedAi, readAiList } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { endsCounting } from "./figures.ts";
import { accept, must, refuse } from "./outcome.ts";
import { SEALED_MAX } from "./routes.ts";
import { byPart, bytesOf, day, digest, list, misshapen, orNull, type Reader, record, said, whole } from "./shapes.ts";
import { DAY_MS, dayOf, HOUR_MS, instantOf, json, type Maker, type ServiceState } from "./state.ts";
import { COUNT, FACT, MARKING, NAME_CHECK, RESULT, SEALED, USED } from "./tables.ts";
import { NOT_TESTED } from "./verdicts.ts";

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

/** What is held of sealed results, whatever became of them since they arrived. */
const arrival = (state: ServiceState, receipt: string): Row | null =>
  state.row(sql`SELECT * FROM ${SEALED} WHERE receipt = ${receipt} AND state <> ${"dropped"}`);
/** The sealed results themselves, where they are kept. */
const sealedRow = (state: ServiceState, receipt: string): Row | null => {
  const row = arrival(state, receipt);
  return row?.state === "waiting" || row?.state === "recorded" ? row : null;
};

// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function receiveSealed(state: ServiceState, sealed: string): Promise<C.OpenAnswers["results"]> {
  if (sealed.trim() === "" || sealed.length > SEALED_MAX || !/^[\t\n\r -~]*$/.test(sealed))
    return refuse("sealed_malformed");
  const receipt = sha256(sealed);
  const held = arrival(state, receipt);
  if (held !== null && held.state !== "arriving") return accept(receipt);
  const waits = state.row(sql`SELECT COUNT(*) AS n FROM ${SEALED} WHERE state IN (${"arriving"}, ${"waiting"})`);
  if (held === null && Number(waits?.n) >= WAITING_MAX) return refuse("waiting_full");
  const drawn = new Uint8Array(8);
  state.given.randomness.fill(drawn);
  const place = held === null ? `sealed/${receipt}/${hexOf(drawn)}` : String(held.place);
  // The row comes first, so that a file whose arrival is cut short is found and removed.
  state.write("rule", (put) =>
    put(
      sql`INSERT INTO ${SEALED} (place, receipt, received_ms, length, state, nameless) VALUES (${place}, ${receipt}, ${state.nowMs()}, ${sealed.length}, ${"arriving"}, 0) ON CONFLICT (place) DO UPDATE SET received_ms = excluded.received_ms`,
    ),
  );
  try {
    await state.given.files.put(place, sealed);
  } catch {
    return refuse("files_unavailable");
  }
  setSealed(state, place, "waiting", "arriving");
  const kept = arrival(state, receipt);
  const isDropped = kept?.place !== place;
  // Dropped or discarded while it was written: the file is nobody's.
  if (isDropped || kept.state === "gone") await removeFile(state, place);
  return isDropped ? refuse("files_unavailable") : accept(receipt);
}

const setSealed = (state: ServiceState, place: string, next: string, from: string): void =>
  state.write("rule", (put) =>
    put(sql`UPDATE ${SEALED} SET state = ${next} WHERE place = ${place} AND state = ${from}`),
  );

/** Those that wait, after the one named where one is. */
export function waitingResults(
  state: ServiceState,
  after: { readonly receipt: Sha256Hex } | null,
): Outcome<readonly C.SealedWaiting[], C.ReceiptUnknown> {
  const from = after === null ? null : arrival(state, after.receipt);
  if (after !== null && from === null) return refuse("receipt_unknown");
  const waiting = state.rows(
    sql`SELECT receipt, received_ms, length FROM ${SEALED} WHERE state = ${"waiting"} AND (received_ms, receipt) > (${Number(from?.received_ms ?? -1)}, ${String(from?.receipt ?? "")}) ORDER BY received_ms, receipt LIMIT 100`,
  );
  return accept(
    waiting.map((row) => ({
      receipt: must(parseSha256(row.receipt), "a receipt"),
      received: instantOf(Number(row.received_ms)),
      length: Number(row.length),
    })),
  );
}

export async function takeSealed(
  state: ServiceState,
  { receipt }: { readonly receipt: Sha256Hex },
): Promise<Outcome<string, C.ReceiptUnknown | C.FilesUnavailable>> {
  const sealed = sealedRow(state, receipt);
  if (sealed === null) return refuse("receipt_unknown");
  try {
    const file = await state.given.files.get(String(sealed.place));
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
  const sealed = sealedRow(state, receipt);
  if (sealed === null) return refuse("receipt_unknown");
  if (!(await removeFile(state, String(sealed.place)))) return refuse("files_unavailable");
  // Judged again after the wait: another may have discarded them, and a result recorded meanwhile goes with them.
  if (sealedRow(state, receipt) === null) return refuse("receipt_unknown");
  state.write(maker, (put) => {
    put(sql`UPDATE ${SEALED} SET state = ${"gone"} WHERE place = ${String(sealed.place)}`);
    put(sql`DELETE FROM ${RESULT} WHERE kind = ${"team"} AND source = ${receipt}`);
  });
  return accept(null);
}

const removeFile = (state: ServiceState, place: string): Promise<boolean> =>
  state.given.files.delete(place).then(
    () => true,
    () => false,
  );

/** Removes sealed results whose result counts no more, and what never finished arriving. */
export async function sweepSealed(state: ServiceState): Promise<void> {
  const old = state
    .rows(
      sql`SELECT s.place, r.day FROM ${SEALED} s JOIN ${RESULT} r ON r.kind = ${"team"} AND r.source = s.receipt WHERE s.state = ${"recorded"}`,
    )
    .filter((row) => !counts(state, row.day as Day));
  for (const { place } of old)
    if (await removeFile(state, String(place))) setSealed(state, String(place), "gone", "recorded");
  state.write("rule", (put) =>
    put(
      sql`UPDATE ${SEALED} SET state = ${"dropped"} WHERE state = ${"arriving"} AND received_ms < ${state.nowMs() - HOUR_MS}`,
    ),
  );
  for (const { place } of state.rows(sql`SELECT place FROM ${SEALED} WHERE state = ${"dropped"}`))
    if (await removeFile(state, String(place)))
      state.write("rule", (put) => put(sql`DELETE FROM ${SEALED} WHERE place = ${String(place)}`));
}

// ---- results ----

/** The most of anything one test counts, so that what any number of tests add up to stays a whole number a reader can
 *  hold. */
const TRIED_MAX = 1_000_000_000;
/** What the gate measured, held to its form by the gate. One scored without all its answers is never judged, so it is not
 *  taken. */
const measure: Reader<C.ResultGiven["measure"]> = (value, at) => {
  const read = readMeasure(value);
  if (!read.ok) return misshapen(read.at === "" ? at : `${at}.${read.at}`);
  return read.measure.partial ? misshapen(`${at}.partial`) : read.measure;
};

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
          adapter: "any",
          parts: NOT_TESTED,
          jobs: value,
          tests: [],
        },
      ],
    }),
  );
  const held = read.ok ? read.value.results[0]?.jobs : undefined;
  return held?.every((job) => job.typical.over <= TRIED_MAX) ? held : misshapen(at);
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
    provider: said,
    host: said,
    model: said,
    adapter: said,
    day,
    team: orNull(said),
    answeredAs: list(said),
    measure,
    jobs,
    typical,
  })(value, at);
  if (read.source.kind === "team" && read.measure.source !== "invented") return misshapen("measure.source");
  // A run of Civicsmith's own is named as Civicsmith's.
  return read.source.kind === "civicsmith" && read.team !== null ? misshapen("team") : read;
};

/** An AI is the same one while its provider, its host and its exact version are. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
type Exact = Pick<ListedAi, "provider" | "host" | "model">;
export const isSame = (one: Exact, other: Exact): boolean =>
  one.provider === other.provider && one.host === other.host && one.model === other.model;

/** The longest result kept, in bytes, within what one row may hold. */
const FOUND_MAX = 1_000_000;

/** Keeps a result, unless `fits` says of the AI that what is then held makes no list a copy takes. */
export async function recordResult(
  state: ServiceState,
  maker: Maker,
  given: C.ResultGiven,
  fits: (ai: AiId) => boolean,
): Promise<
  Outcome<
    null,
    | C.ArgumentsMalformed
    | C.VersionDiffers
    | C.ListTooLong
    | C.ReceiptUnknown
    | C.ChallengeUnknown
    | C.ChallengeLate
    | C.ChallengeUsed,
    { readonly at?: string }
  >
> {
  const { source: from, ai, name, provider, host, model, adapter, answeredAs, measure: measured } = given;
  if (given.day > state.today()) return refuse("arguments_malformed", { at: "day" });
  const id = from.kind === "team" ? from.receipt : from.run;
  const challenge = from.kind === "team" ? from.challenge : null;
  const at = challenge === null ? null : await givenAt(state, challenge);
  // Nothing is awaited from here on.
  const fact = state.row(sql`SELECT fact FROM ${FACT} WHERE of = ${"ai"} AND id = ${ai}`);
  if (fact !== null && !isSame(json<C.AiFacts>(fact.fact), given)) return refuse("version_differs");
  const sealed = from.kind === "team" ? sealedRow(state, id) : null;
  if (from.kind === "team") {
    if (sealed === null) return refuse("receipt_unknown");
    if (at === null) return refuse("challenge_unknown");
    const received = Number(sealed.received_ms);
    if (received < at || received > at + CHALLENGE_LIFE) return refuse("challenge_late");
    const other = state.row(sql`SELECT 1 FROM ${USED} WHERE challenge = ${challenge} AND receipt <> ${id}`);
    if (other !== null) return refuse("challenge_used");
  }
  const found = JSON.stringify({
    answeredAs,
    measure: measured,
    jobs: given.jobs,
    typical: given.typical,
  } satisfies Found);
  if (bytesOf(found) > FOUND_MAX) return refuse("arguments_malformed", { at: "" });
  const team = Number(sealed?.nameless ?? 0) === 1 ? null : given.team;
  const isKept = state.writeIf(
    maker,
    (put) => {
      put(
        sql`INSERT OR REPLACE INTO ${RESULT} (source, kind, ai, name, provider, host, model, adapter, day, version, team, found, recorded) VALUES (${id}, ${from.kind}, ${ai}, ${name}, ${provider}, ${host}, ${model}, ${adapter}, ${given.day}, ${measured.version}, ${team}, ${found}, ${state.nowMs()})`,
      );
      if (sealed === null) return;
      put(sql`UPDATE ${SEALED} SET state = ${"recorded"} WHERE place = ${String(sealed.place)}`);
      put(sql`INSERT OR IGNORE INTO ${USED} (challenge, receipt) VALUES (${challenge}, ${id})`);
    },
    () => fits(ai),
  );
  return isKept ? accept(null) : refuse("list_too_long");
}

export function withdrawName(
  state: ServiceState,
  maker: Maker,
  { receipt }: { readonly receipt: Sha256Hex },
): Outcome<null, C.ReceiptUnknown> {
  const held = state.row(sql`SELECT 1 FROM ${RESULT} WHERE kind = ${"team"} AND source = ${receipt}`);
  if (held === null) return refuse("receipt_unknown");
  state.write(maker, (put) => {
    put(sql`UPDATE ${RESULT} SET team = NULL WHERE kind = ${"team"} AND source = ${receipt}`);
    put(sql`UPDATE ${SEALED} SET nameless = 1 WHERE receipt = ${receipt}`);
  });
  return accept(null);
}

/** The most names one look answers. */
const NAMES_MAX = 100;

// canon:npzxaq — Results other teams sent
export const claimedNames = (state: ServiceState): readonly C.NameClaimed[] =>
  state
    .rows(
      sql`SELECT r.source, r.team, r.ai, r.name, r.day, n.checked_by, n.at FROM ${RESULT} AS r LEFT JOIN ${NAME_CHECK} AS n ON n.receipt = r.source AND n.team = r.team WHERE r.kind = ${"team"} AND r.team IS NOT NULL ORDER BY n.at IS NOT NULL, r.day DESC, r.recorded DESC, r.source`,
    )
    .filter((row) => counts(state, row.day as Day))
    .slice(0, NAMES_MAX)
    .map((row) => ({
      receipt: must(parseSha256(row.source), "a receipt"),
      team: String(row.team),
      ai: row.ai as AiId,
      name: String(row.name),
      day: row.day as Day,
      checked: row.at === null ? null : { by: row.checked_by as "bob", at: row.at as Instant },
    }));

// canon:npzxaq — Results other teams sent
export function checkName(
  state: ServiceState,
  maker: Maker,
  { receipt, team }: { readonly receipt: Sha256Hex; readonly team: string },
): Outcome<null, C.ReceiptUnknown | C.NameDiffers> {
  const held = state.row(sql`SELECT team FROM ${RESULT} WHERE kind = ${"team"} AND source = ${receipt}`);
  if (held === null) return refuse("receipt_unknown");
  if (held.team !== team) return refuse("name_differs");
  // The first check of a name on a result stands.
  if (state.row(sql`SELECT 1 FROM ${NAME_CHECK} WHERE receipt = ${receipt} AND team = ${team}`) === null)
    state.write(maker, (put) => put.add(NAME_CHECK, { receipt, team, checked_by: maker, at: state.now() }));
  return accept(null);
}

type Found = Pick<C.ResultGiven, "answeredAs" | "measure" | "jobs" | "typical">;
/** A result as recorded. */
export type Test = Found &
  Exact & {
    readonly source: string;
    readonly kind: C.ResultSource["kind"];
    readonly ai: AiId;
    readonly name: string;
    /** The adapter it was asked through. */
    readonly adapter: string;
    readonly day: Day;
    /** The name the team asked to be shown under, and whether it was checked with that team. */
    readonly team: string | null;
    readonly isNameChecked: boolean;
  };

const testOf = (row: Row): Test =>
  ({
    source: row.source,
    kind: row.kind,
    ai: row.ai,
    name: row.name,
    provider: row.provider,
    host: row.host,
    model: row.model,
    adapter: row.adapter,
    day: row.day,
    team: row.team,
    isNameChecked: Number(row.name_checked) === 1,
    ...json<Found>(row.found),
  }) as Test;

/** The tests of an AI at its exact version that Civicsmith made, or that teams did, the newest first. */
const testsOf = (state: ServiceState, ai: C.AiFacts, kind: Test["kind"]): readonly Test[] =>
  state
    .rows(
      sql`SELECT r.*, EXISTS (SELECT 1 FROM ${NAME_CHECK} AS n WHERE n.receipt = r.source AND n.team = r.team) AS name_checked FROM ${RESULT} AS r WHERE ai = ${ai.ai} AND kind = ${kind} ORDER BY day DESC, recorded DESC, source DESC`,
    )
    .map(testOf)
    .filter((test) => isSame(test, ai));

/** The adapters an AI's plans ask it through, each once: the forms in which something is found of it. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export const formsOf = ({ plans }: Pick<ListedAi, "plans">): readonly string[] => [
  ...new Set(plans.flatMap(({ asked }) => asked.map((one) => one.adapter.name))),
];
export const inForm = (tests: readonly Test[], adapter: string): readonly Test[] =>
  tests.filter((test) => test.adapter === adapter);

export const ownTests = (state: ServiceState, ai: C.AiFacts): readonly Test[] => testsOf(state, ai, "civicsmith");
/** Teams' tests of an AI that count. */
export const teamsTests = (state: ServiceState, ai: C.AiFacts): readonly Test[] =>
  testsOf(state, ai, "team").filter((test) => counts(state, test.day));

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
const counts = (state: ServiceState, tested: Day): boolean => state.today() < endsCounting(tested);

/** Every result that counts, the newest test first. */
export const countingTests = (state: ServiceState): readonly Test[] =>
  state
    .rows(
      sql`SELECT r.*, EXISTS (SELECT 1 FROM ${NAME_CHECK} AS n WHERE n.receipt = r.source AND n.team = r.team) AS name_checked FROM ${RESULT} AS r WHERE day > ${dayOf(state.nowMs() - 190 * DAY_MS)} ORDER BY day DESC, recorded DESC, source DESC`,
    )
    .map(testOf)
    .filter((test) => counts(state, test.day));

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

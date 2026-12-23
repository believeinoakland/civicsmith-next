// Teams' sealed results: which are taken up, and what comes of each.
import type { ListFacts, ResultGiven, SealedWaiting } from "@civicsmith/dist-ai-list";
import { GATE_VERSION } from "@civicsmith/found-ai-gate";
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { AiId, AiProviderId } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import type { ResultsKey } from "./open.ts";
import { accept, refuse } from "./outcome.ts";
import { FORMAT, isName, type Scoring, scored } from "./score.ts";
import { DAY_MS, instantOf, json, type ScorerState } from "./state.ts";
import { JUDGED, RUN } from "./tables.ts";
import { usesOf } from "./uses.ts";

/** How many results one go takes up: each may take seconds of work. */
const TAKEN_MOST = 25;
/** How many times scoring one may be begun without an end, as where it takes more memory than there is. */
const TRIES_MOST = 3;
/** How many results this release can't read may wait: half the places the service has for all that do. */
const UNREAD_MOST = 500;
/** Longer than any result counts from the day of its test, which is never after it arrived. */
const COUNTS_MS = 190 * DAY_MS;
const LISTED_MOST = 100;

/** What decides whether results can be read: a change of any of these is a reason to try again those that waited. */
const readerOf = (state: ScorerState, key: ResultsKey): string =>
  [FORMAT, GATE_VERSION, key.id, state.given.build ?? ""].join(" ");

/** Results taken up, and when they arrived at the service, `null` where that is not known. */
type Taken = { readonly receipt: Sha256Hex; readonly received: number | null };
type Came =
  | { readonly came: "recorded"; readonly ai: AiId; readonly model: string }
  | { readonly came: "discarded"; readonly because: C.Discarded }
  | { readonly came: "waits"; readonly because: C.Waits; readonly service: string | null };
const waits = (because: C.Waits, service: string | null = null): Came => ({ came: "waits", because, service });
const judgedAs = (state: ScorerState, receipt: Sha256Hex, came: Came): C.Judged => ({
  receipt,
  at: instantOf(state.nowMs()),
  ...came,
});

/** Notes that scoring is begun, so that results which bring this program down each time are told from the rest. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function begin(state: ScorerState, { receipt, received }: Taken, reader: string): void {
  const said = JSON.stringify(judgedAs(state, receipt, waits("not_finished")));
  const now = state.nowMs();
  state.write(
    sql`INSERT INTO ${JUDGED} AS held (receipt, came, said, reader, tries, tried_ms, again, received_ms, judged_ms) VALUES (${receipt}, ${"waits"}, ${said}, ${reader}, 1, ${now}, 0, ${received}, ${now})
      ON CONFLICT (receipt) DO UPDATE SET tries = CASE WHEN held.reader = excluded.reader THEN held.tries + 1 ELSE 1 END, reader = excluded.reader, tried_ms = excluded.tried_ms, received_ms = COALESCE(held.received_ms, excluded.received_ms), said = CASE WHEN held.came = ${"waits"} THEN excluded.said ELSE held.said END`,
  );
}

const RECORDING = "recording";
/** Notes what the service is about to be asked to record. Its answer may be lost or this program stopped, and then only
 *  this tells that it may be done. From here on, a test of Civicsmith's own that makes the AI known asks for them again. */
const recording = (state: ScorerState, receipt: Sha256Hex, { at, model }: Scoring, ai: AiId): void =>
  state.write(
    sql`UPDATE ${JUDGED} SET doing = ${RECORDING}, host = ${at}, model = ${model}, ai = ${ai}, again = 0 WHERE receipt = ${receipt}`,
  );

/** Keeps what came of results; what was recorded or discarded stands where they could not be read or handed on this
 *  time. */
function end(state: ScorerState, receipt: Sha256Hex, came: Came): C.Judged {
  const judged = judgedAs(state, receipt, came);
  const said = JSON.stringify(judged);
  if (came.came !== "waits")
    state.write(
      sql`UPDATE ${JUDGED} SET came = ${came.came}, said = ${said}, doing = NULL, tries = 0, again = again * ${came.came === "recorded" ? 1 : 0}, judged_ms = ${state.nowMs()} WHERE receipt = ${receipt}`,
    );
  else {
    // Only what the service did not do is worth asking again for those recorded.
    const kept =
      came.because === "not_taken"
        ? sql`UPDATE ${JUDGED} SET tries = 0, again = 1 WHERE receipt = ${receipt} AND came = ${"recorded"}`
        : sql`UPDATE ${JUDGED} SET tries = 0, again = 0, doing = NULL WHERE receipt = ${receipt} AND came = ${"recorded"}`;
    state.write(
      kept,
      sql`UPDATE ${JUDGED} SET tries = 0, said = ${said} WHERE receipt = ${receipt} AND came = ${"waits"}`,
    );
  }
  return judged;
}

/** Answers what came of results the service holds no more: they were discarded, where it was asked to; or else nothing,
 *  and no more is told of them. */
function gone(state: ScorerState, receipt: Sha256Hex): C.Judged | null {
  const row = state.row(sql`SELECT came, doing FROM ${JUDGED} WHERE receipt = ${receipt}`);
  if (row === null || row.came === "discarded") return null;
  if (row.doing !== null && row.doing !== RECORDING)
    return end(state, receipt, { came: "discarded", because: row.doing as C.Discarded });
  state.write(sql`DELETE FROM ${JUDGED} WHERE receipt = ${receipt}`);
  return null;
}

/** Settles one that waited here and waits no more with the service: it was recorded, where the service was asked to
 *  record it, and is asked for once more to be sure of it. */
function settle(state: ScorerState, receipt: Sha256Hex): void {
  const row = state.row(sql`SELECT came, doing, ai, model FROM ${JUDGED} WHERE receipt = ${receipt}`);
  if (row?.came !== "waits") return;
  if (row.doing !== RECORDING) {
    gone(state, receipt);
    return;
  }
  const said = judgedAs(state, receipt, { came: "recorded", ai: row.ai as AiId, model: String(row.model) });
  state.write(
    sql`UPDATE ${JUDGED} SET came = ${"recorded"}, said = ${JSON.stringify(said)}, again = 1, judged_ms = ${state.nowMs()} WHERE receipt = ${receipt}`,
  );
}

/** Which AI a team tested: a listed one, where it asked the same host for the same model as a recorded test of
 *  Civicsmith's own; or else one known by its host and model alone. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
function testedAi(
  state: ScorerState,
  { ais }: ListFacts,
  { at, model, measure, under }: Scoring,
): Pick<ResultGiven, "ai" | "name" | "provider" | "host" | "measure"> {
  const own = state.rows(
    sql`SELECT ai FROM ${RUN} WHERE host = ${at} AND model = ${model} AND recorded = 1 ORDER BY started_ms DESC`,
  );
  const listed = own.flatMap(({ ai }) => ais.find((fact) => fact.ai === ai && fact.model === model) ?? [])[0];
  if (listed !== undefined) {
    const { ai, name, provider, host } = listed;
    return { ai, name, provider, host, measure: under(namesOf(listed)) };
  }
  const host = at as AiProviderId;
  // Named by the model asked for: what the team calls it may tell whose it is.
  return { ai: `unlisted:${sha256(`${at}\n${model}`)}` as AiId, name: model, provider: host, host, measure };
}

/** The names an AI is to answer under; none, by which any is taken, where the list knows of none, as for a provider that
 *  never says. */
export const namesOf = ({ model, answersAs }: Pick<ListFacts["ais"][number], "model" | "answersAs">): string[] =>
  answersAs.length === 0 ? [] : [model, ...answersAs];

/** Discards results with the service, and answers what came of it: nothing, where it held them no more. */
async function discard(state: ScorerState, receipt: Sha256Hex, because: C.Discarded): Promise<Came | null> {
  state.write(sql`UPDATE ${JUDGED} SET doing = ${because} WHERE receipt = ${receipt}`);
  const done = await state.given.list.discardSealed({ receipt });
  if (done.ok) return { came: "discarded", because };
  return done.code === "receipt_unknown" ? null : waits("not_taken", done.code);
}

/** Leaves waiting what this release can't read, unless as many wait as may: those that came last make room. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
async function leave(state: ScorerState, receipt: Sha256Hex, because: C.Waits): Promise<Came | null> {
  const held = state.row(
    sql`SELECT COUNT(*) FILTER (WHERE receipt <> ${receipt} AND came = ${"waits"} AND json_extract(said, '$.because') <> ${"not_taken"}) AS others, COUNT(*) FILTER (WHERE receipt = ${receipt} AND came = ${"recorded"}) AS kept FROM ${JUDGED}`,
  );
  const isFull = Number(held?.others) >= UNREAD_MOST && Number(held?.kept) === 0;
  return isFull ? discard(state, receipt, "no_room") : waits(because);
}

/** Opens, scores and records one sealed results, and answers what came of it, or `null` where the service holds none. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
async function scoreOne(state: ScorerState, key: ResultsKey, facts: ListFacts, taken: Taken): Promise<C.Judged | null> {
  const { list } = state.given;
  const { receipt } = taken;
  begin(state, taken, readerOf(state, key));
  const judge = async (): Promise<Came | null> => {
    const sealed = await list.takeSealed({ receipt });
    if (!sealed.ok) return sealed.code === "receipt_unknown" ? null : waits("not_taken", sealed.code);
    const opened = await key.open(sealed.value);
    if (!opened.ok)
      return opened.code === "other_key" ? leave(state, receipt, "other_key") : discard(state, receipt, opened.code);
    const latest = taken.received === null ? state.today() : instantOf(taken.received).slice(0, 10);
    const read = scored(parsed(opened.text), [], latest);
    if (!read.ok) {
      const { code } = read;
      return code === "other_format" || code === "other_version"
        ? leave(state, receipt, code)
        : discard(state, receipt, code);
    }
    const { scoring } = read;
    const { challenge, model, adapter, day, team, answeredAs, set } = scoring;
    // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
    if (state.row(sql`SELECT 1 FROM ${RUN} WHERE set_name = ${set.name}`) !== null)
      return discard(state, receipt, "set_given_out");
    // None the service gave is empty or longer than a name.
    if (!isName(challenge)) return discard(state, receipt, "challenge_unknown");
    const tested = testedAi(state, facts, scoring);
    const source = { kind: "team", receipt, challenge } as const;
    const uses = usesOf(tested.measure, null, null);
    recording(state, receipt, scoring, tested.ai);
    const recorded = await list.recordResult({ source, ...tested, model, adapter, day, team, answeredAs, ...uses });
    if (recorded.ok) return { came: "recorded", ai: tested.ai, model };
    switch (recorded.code) {
      case "receipt_unknown":
        return null;
      case "challenge_unknown":
      case "challenge_late":
      case "challenge_used":
        return discard(state, receipt, recorded.code);
      default:
        return waits("not_taken", recorded.code);
    }
  };
  const came = await judge();
  return came === null ? gone(state, receipt) : end(state, receipt, came);
}

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

type NoKey = C.ResultsKeyAbsent | C.ResultsKeyMalformed;
type NoList = { readonly service: string };

/** Every sealed results that wait with the service, the oldest first. */
async function allWaiting(state: ScorerState): Promise<Outcome<readonly SealedWaiting[], C.ListUnavailable, NoList>> {
  const { list } = state.given;
  const all: SealedWaiting[] = [];
  for (;;) {
    const last = all.at(-1);
    const page = await list.waitingResults(last === undefined ? undefined : { receipt: last.receipt });
    if (!page.ok) return refuse("list_unavailable", { service: page.code });
    if (page.value.length === 0) return accept(all);
    all.push(...page.value);
  }
}

/** Takes up results that wait: first those never taken up, then those tried longest ago, so that each has its turn
 *  whatever becomes of the others. */
export async function scoreWaiting(
  state: ScorerState,
): Promise<Outcome<C.Scored, NoKey | C.ListUnavailable, { readonly service?: string }>> {
  const { list, key } = state.given;
  if (typeof key === "string") return refuse(key);
  const facts = await list.statedFacts();
  if (!facts.ok) return refuse("list_unavailable", { service: facts.code });
  // Read first: one that is taken up while the service is asked would seem to wait there no more.
  const held = state.rows(sql`SELECT receipt FROM ${JUDGED} WHERE came = ${"waits"}`);
  const waiting = await allWaiting(state);
  if (!waiting.ok) return waiting;
  const reader = readerOf(state, key);
  const oldest = state.nowMs() - COUNTS_MS;
  const due = waiting.value.flatMap((one) => {
    const { receipt } = one;
    const received = Date.parse(one.received);
    const isOld = received < oldest;
    const row = state.row(sql`SELECT said, reader, tries, tried_ms FROM ${JUDGED} WHERE receipt = ${receipt}`);
    if (row === null) return [{ receipt, received, isOld, tried: -1 }];
    const said = json<C.Judged>(row.said);
    const tries = Number(row.tries);
    // Whatever this same program could not read it will not read now; what the service did not take, it may.
    const isStuck =
      row.reader === reader &&
      (tries >= TRIES_MOST || (tries === 0 && said.came === "waits" && said.because !== "not_taken"));
    return isStuck && !isOld ? [] : [{ receipt, received, isOld, tried: Number(row.tried_ms) }];
  });
  const stillWait = new Set<unknown>(waiting.value.map(({ receipt }) => receipt));
  for (const { receipt } of held) if (!stillWait.has(receipt)) settle(state, receipt as Sha256Hex);
  const again = state
    .rows(
      sql`SELECT receipt, received_ms, tried_ms FROM ${JUDGED} WHERE came = ${"recorded"} AND (again = 1 OR doing IS NOT NULL) AND (tries < ${TRIES_MOST} OR reader <> ${reader})`,
    )
    .map((row) => ({
      receipt: row.receipt as Sha256Hex,
      received: row.received_ms === null ? null : Number(row.received_ms),
      isOld: false,
      tried: Number(row.tried_ms),
    }));
  const all = [...due, ...again].sort((a, b) => a.tried - b.tried);
  const judged: C.Judged[] = [];
  for (const { isOld, ...taken } of all.slice(0, TAKEN_MOST)) {
    const came = isOld ? await tooOld(state, reader, taken) : await scoreOne(state, key, facts.value, taken);
    if (came !== null) judged.push(came);
  }
  return accept({ judged, left: Math.max(0, all.length - TAKEN_MOST) });
}

async function tooOld(state: ScorerState, reader: string, taken: Taken): Promise<C.Judged | null> {
  const { receipt } = taken;
  begin(state, taken, reader);
  const came = await discard(state, receipt, "too_old");
  return came === null ? gone(state, receipt) : end(state, receipt, came);
}

export async function scoreAgain(
  state: ScorerState,
  { receipt }: { readonly receipt: Sha256Hex },
): Promise<Outcome<C.Judged, NoKey | C.ListUnavailable | "receipt_unknown", { readonly service?: string }>> {
  const { list, key } = state.given;
  if (typeof key === "string") return refuse(key);
  const facts = await list.statedFacts();
  if (!facts.ok) return refuse("list_unavailable", { service: facts.code });
  const row = state.row(sql`SELECT received_ms FROM ${JUDGED} WHERE receipt = ${receipt}`);
  let received = row === null || row.received_ms === null ? null : Number(row.received_ms);
  if (received === null) {
    const waiting = await allWaiting(state);
    if (!waiting.ok) return waiting;
    const one = waiting.value.find((held) => held.receipt === receipt);
    received = one === undefined ? null : Date.parse(one.received);
  }
  const judged = await scoreOne(state, key, facts.value, { receipt, received });
  return judged === null ? refuse("receipt_unknown") : accept(judged);
}

/** Has teams' results of a host and model that were recorded under another id, or are being, scored again, once that AI
 *  is known. */
export const nowKnownAs = (host: string, model: string, ai: string) =>
  sql`UPDATE ${JUDGED} SET again = 1, tries = 0 WHERE came <> ${"discarded"} AND host = ${host} AND model = ${model} AND ai <> ${ai}`;

/** Drops what is told of results that count no more. */
export const pruneJudged = (state: ScorerState): void =>
  state.write(sql`DELETE FROM ${JUDGED} WHERE came <> ${"waits"} AND judged_ms < ${state.nowMs() - COUNTS_MS}`);

/** What is held, the longest first, and what was recorded or discarded last. */
export const told = (state: ScorerState): Pick<C.ScorerState, "held" | "judged"> => {
  const said = (rows: ReturnType<ScorerState["rows"]>) => rows.map((row) => json<C.Judged>(row.said));
  return {
    held: said(
      state.rows(
        sql`SELECT said FROM ${JUDGED} WHERE came = ${"waits"} ORDER BY judged_ms, receipt LIMIT ${LISTED_MOST}`,
      ),
    ),
    judged: said(
      state.rows(
        sql`SELECT said FROM ${JUDGED} WHERE came <> ${"waits"} ORDER BY judged_ms DESC, receipt LIMIT ${LISTED_MOST}`,
      ),
    ),
  };
};

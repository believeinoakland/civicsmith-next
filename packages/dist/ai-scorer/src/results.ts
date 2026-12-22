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
/** Longer than any result counts from the day of its test, which is never after it arrived. */
const COUNTS_MS = 190 * DAY_MS;
const LISTED_MOST = 100;

/** What decides whether results can be read: a change of any of these is a reason to try again those that waited. */
const readerOf = (state: ScorerState, key: ResultsKey): string =>
  [FORMAT, GATE_VERSION, key.id, state.given.build ?? ""].join(" ");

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
function begin(state: ScorerState, receipt: Sha256Hex, reader: string): void {
  const said = JSON.stringify(judgedAs(state, receipt, waits("not_finished")));
  state.write(
    sql`INSERT INTO ${JUDGED} AS held (receipt, came, said, reader, tries, again, judged_ms) VALUES (${receipt}, ${"waits"}, ${said}, ${reader}, 1, 0, ${state.nowMs()})
      ON CONFLICT (receipt) DO UPDATE SET tries = CASE WHEN held.reader = excluded.reader THEN held.tries + 1 ELSE 1 END, reader = excluded.reader, said = CASE WHEN held.came = ${"waits"} THEN excluded.said ELSE held.said END`,
  );
}

/** Keeps what came of results; what was recorded stands where they could not be read or handed on this time. */
function end(state: ScorerState, receipt: Sha256Hex, came: Came, scoring: Scoring | null): C.Judged {
  const judged = judgedAs(state, receipt, came);
  const isKept = state.row(sql`SELECT came FROM ${JUDGED} WHERE receipt = ${receipt}`)?.came === "recorded";
  // Only what the service did not do is worth asking again for those.
  const asks = came.came === "waits" && came.because === "not_taken" ? 1 : 0;
  if (came.came === "waits" && isKept)
    state.write(sql`UPDATE ${JUDGED} SET tries = 0, again = again * ${asks} WHERE receipt = ${receipt}`);
  else
    state.write(
      sql`UPDATE ${JUDGED} SET came = ${came.came}, said = ${JSON.stringify(judged)}, host = ${scoring?.at ?? null}, model = ${scoring?.model ?? null}, ai = ${came.came === "recorded" ? came.ai : null}, tries = 0, again = 0, judged_ms = ${state.nowMs()} WHERE receipt = ${receipt}`,
    );
  return judged;
}

const forget = (state: ScorerState, receipt: Sha256Hex): null => {
  state.write(sql`DELETE FROM ${JUDGED} WHERE receipt = ${receipt}`);
  return null;
};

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
  const done = await state.given.list.discardSealed({ receipt });
  if (done.ok) return { came: "discarded", because };
  return done.code === "receipt_unknown" ? null : waits("not_taken", done.code);
}

/** Opens, scores and records one sealed results, and answers what came of it, or `null` where the service holds none. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
async function scoreOne(
  state: ScorerState,
  key: ResultsKey,
  facts: ListFacts,
  receipt: Sha256Hex,
): Promise<C.Judged | null> {
  const { list } = state.given;
  begin(state, receipt, readerOf(state, key));
  let scoring: Scoring | null = null;
  const judge = async (): Promise<Came | null> => {
    const sealed = await list.takeSealed({ receipt });
    if (!sealed.ok) return sealed.code === "receipt_unknown" ? null : waits("not_taken", sealed.code);
    const opened = await key.open(sealed.value);
    if (!opened.ok) return opened.code === "other_key" ? waits("other_key") : discard(state, receipt, opened.code);
    const read = scored(parsed(opened.text), [], state.today());
    if (!read.ok) {
      const { code } = read;
      return code === "other_format" || code === "other_version" ? waits(code) : discard(state, receipt, code);
    }
    scoring = read.scoring;
    const { challenge, model, day, team, answeredAs } = scoring;
    // None the service gave is empty or longer than a name.
    if (!isName(challenge)) return discard(state, receipt, "challenge_unknown");
    const tested = testedAi(state, facts, scoring);
    const source = { kind: "team", receipt, challenge } as const;
    const uses = usesOf(tested.measure, null, null);
    const recorded = await list.recordResult({ source, ...tested, model, day, team, answeredAs, ...uses });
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
  return came === null ? forget(state, receipt) : end(state, receipt, came, scoring);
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

/** Takes up results that wait: first those never taken up, then those whose turn comes again. */
export async function scoreWaiting(
  state: ScorerState,
): Promise<Outcome<C.Scored, NoKey | C.ListUnavailable, { readonly service?: string }>> {
  const { list, key } = state.given;
  if (typeof key === "string") return refuse(key);
  const facts = await list.statedFacts();
  if (!facts.ok) return refuse("list_unavailable", { service: facts.code });
  const waiting = await allWaiting(state);
  if (!waiting.ok) return waiting;
  const reader = readerOf(state, key);
  const oldest = state.nowMs() - COUNTS_MS;
  const due = waiting.value.flatMap(({ receipt, received }) => {
    const isOld = Date.parse(received) < oldest;
    const row = state.row(sql`SELECT said, reader, tries FROM ${JUDGED} WHERE receipt = ${receipt}`);
    if (row === null) return [{ receipt, isOld, tries: 0 }];
    const isRead = row.reader === reader;
    const tries = isRead ? Number(row.tries) : 0;
    const said = json<C.Judged>(row.said);
    // Whatever this same program could not read it will not read now; what the service did not take, it may.
    const isStuck =
      isRead && (tries >= TRIES_MOST || (tries === 0 && said.came === "waits" && said.because !== "not_taken"));
    return isStuck && !isOld ? [] : [{ receipt, isOld, tries: tries + 1 }];
  });
  const stillWait = new Set<unknown>(waiting.value.map(({ receipt }) => receipt));
  // What someone else recorded or discarded meanwhile is held no more.
  for (const row of state.rows(sql`SELECT receipt FROM ${JUDGED} WHERE came = ${"waits"}`))
    if (!stillWait.has(row.receipt)) forget(state, row.receipt as Sha256Hex);
  const again = state
    .rows(sql`SELECT receipt FROM ${JUDGED} WHERE again = 1 AND tries < ${TRIES_MOST} ORDER BY judged_ms`)
    .filter(({ receipt }) => !stillWait.has(receipt))
    .map((row) => ({ receipt: row.receipt as Sha256Hex, isOld: false, tries: 1 }));
  const all = [...due, ...again].sort((a, b) => a.tries - b.tries);
  const judged: C.Judged[] = [];
  for (const { receipt, isOld } of all.slice(0, TAKEN_MOST)) {
    const came = isOld ? await tooOld(state, reader, receipt) : await scoreOne(state, key, facts.value, receipt);
    if (came !== null) judged.push(came);
  }
  return accept({ judged, left: Math.max(0, all.length - TAKEN_MOST) });
}

async function tooOld(state: ScorerState, reader: string, receipt: Sha256Hex): Promise<C.Judged | null> {
  begin(state, receipt, reader);
  const came = await discard(state, receipt, "too_old");
  return came === null ? forget(state, receipt) : end(state, receipt, came, null);
}

export async function scoreAgain(
  state: ScorerState,
  { receipt }: { readonly receipt: Sha256Hex },
): Promise<Outcome<C.Judged, NoKey | C.ListUnavailable | "receipt_unknown", { readonly service?: string }>> {
  const { list, key } = state.given;
  if (typeof key === "string") return refuse(key);
  const facts = await list.statedFacts();
  if (!facts.ok) return refuse("list_unavailable", { service: facts.code });
  const judged = await scoreOne(state, key, facts.value, receipt);
  return judged === null ? refuse("receipt_unknown") : accept(judged);
}

/** Has teams' results of a host and model that were recorded under another id scored again, once that AI is known. */
export const nowKnownAs = (host: string, model: string, ai: string) =>
  sql`UPDATE ${JUDGED} SET again = 1, tries = 0 WHERE came = ${"recorded"} AND host = ${host} AND model = ${model} AND ai <> ${ai}`;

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

// What the team's gateway is told of the team's own AIs, by the keyholder, and how that is taken away again. How far
// each is stands in its row, written before anything is asked, so that what an act began and was cut short is found
// there by the upkeep. An AI's name at the gateway is drawn once, so an ask made again makes no second.
import type { GatewayProvider, Keyholder, OwnAiName } from "@civicsmith/fleet-keyholder";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { OwnStated } from "./catalog.ts";
import { DAY_MS } from "./days.ts";
import { type AiState, json, MACHINE, type Put, textOrNull } from "./state.ts";
import { AT_GATEWAY, OWN_AI } from "./tables.ts";

/** How long after an ask to tell was made it may still make something at the gateway, where its answer isn't known
 *  (`tellGateway` of `fleet/keyholder`). */
const LANDS_WITHIN = 5 * 60_000;
/** How soon what could not be done is tried again. */
const RETRY = 15 * 60_000;
/** How long after an AI was removed the keys of its accounts are waited for. */
const KEYS_WITHIN = DAY_MS;

type Because = Extract<C.AtGateway, { readonly state: "to_be_typed" }>["because"];
/** How far an AI is with the gateway. Of one `to_be_typed` something may stand there all the same (`mayStand`). */
type Stage = "to_be_told" | "told" | "to_be_typed" | "to_be_taken_away" | "left";

type Kept = {
  readonly name: OwnAiName;
  readonly ai: C.AiId;
  readonly stage: Stage;
  readonly since: Instant;
  readonly because: Because | null;
  /** When each ask to tell was made that is out or was left unanswered, in milliseconds. */
  readonly asks: readonly number[];
  /** Whether something was found to stand there under the name. */
  readonly stands: boolean;
  /** The gateway's name for the AI that an administrator gave. */
  readonly typed: GatewayProvider | null;
};

const keptOf = (row: Row): Kept => ({
  name: row.name as OwnAiName,
  ai: row.ai as C.AiId,
  stage: row.state as Stage,
  since: row.since as Instant,
  because: row.because as Because | null,
  asks: json(row.asks),
  stands: Number(row.stands) === 1,
  typed: textOrNull(row.typed),
});

const keptBy = (state: AiState, name: OwnAiName): Kept | null => {
  const row = state.row(sql`SELECT * FROM ${AT_GATEWAY} WHERE name = ${name}`);
  return row === null ? null : keptOf(row);
};

const keptFor = (state: AiState, ai: C.AiId): Kept | null => {
  const row = state.row(sql`SELECT * FROM ${AT_GATEWAY} WHERE ai = ${ai}`);
  return row === null ? null : keptOf(row);
};

/** Whether anything Civicsmith put there may stand at the gateway: it does, or an ask that was not answered may have
 *  made it. */
const mayStand = ({ asks, stands }: Kept): boolean => stands || asks.length > 0;

/** The gateway's name for what it was told of, or is to be, by a name drawn here. */
const known = (name: OwnAiName): GatewayProvider => `custom-${name}` as GatewayProvider;

/** Whether a name is one that Civicsmith makes at a gateway for a team's own AI, in any installation. */
export const isDrawn = (gateway: string): boolean => /^custom-civicsmith-own-[0-9a-f]{32}$/.test(gateway);

// ---- as it is answered ----

/** How far each AI is, by its id. */
export const rowsAtGateway = (state: AiState): ReadonlyMap<string, Kept> =>
  new Map(state.rows(sql`SELECT * FROM ${AT_GATEWAY}`).map((row) => [String(row.ai), keptOf(row)]));

/** What the gateway knows of an AI: by the name an administrator gave, where one did, or by what it was told. No row
 *  travels in a team's copy, so an AI that takes a key and has none came with one. */
export function atGatewayOf(takesKey: boolean, kept: Kept | null): C.AtGateway {
  if (!takesKey) return { state: "not_needed" };
  if (kept !== null && kept.typed !== null) return { state: "typed", gateway: kept.typed };
  if (kept?.stage === "to_be_told") return { state: "to_be_told", since: kept.since };
  if (kept?.stage === "told") return { state: "told", gateway: known(kept.name) };
  return { state: "to_be_typed", because: kept?.because ?? "put_back" };
}

/** What Civicsmith made at the gateway, or may have, and could not take away, in the order the AIs were removed. */
export const leftAtGateway = (state: AiState): readonly Extract<C.GatewayByHand, { readonly needs: "left" }>[] =>
  state
    .rows(
      sql`SELECT g.name, o.own FROM ${AT_GATEWAY} g JOIN ${OWN_AI} o ON o.ai = g.ai WHERE g.state = ${"left"} ORDER BY o.removed_at, g.name`,
    )
    .map((row) => ({
      needs: "left",
      gateway: known(row.name as OwnAiName),
      aiName: json<OwnStated>(row.own).name,
    }));

// ---- telling it ----

/** Records that the gateway is to be told of an AI just added, by a name drawn now. */
export const putToBeTold = (state: AiState, put: Put, ai: C.AiId): void =>
  put(
    sql`INSERT INTO ${AT_GATEWAY} (name, ai, state, since, because, asks, stands, next_ms)
      VALUES (${state.draw("civicsmith-own")}, ${ai}, ${"to_be_told"}, ${state.now()}, NULL, ${"[]"}, 0, ${state.nowMs() + RETRY})`,
  );

/** Records the name an administrator gave. One that came with a team's copy has a row only from then on, by a name
 *  drawn here that nothing is told. */
export const putTyped = (state: AiState, put: Put, ai: C.AiId, typed: GatewayProvider): void =>
  put(
    sql`INSERT INTO ${AT_GATEWAY} (name, ai, state, since, because, asks, stands, next_ms, typed)
      VALUES (${state.draw("civicsmith-own")}, ${ai}, ${"to_be_typed"}, ${state.now()}, ${"put_back"}, ${"[]"}, 0, 0, ${typed})
      ON CONFLICT (ai) DO UPDATE SET typed = excluded.typed`,
  );

type Told = Awaited<ReturnType<Keyholder["tellGateway"]>>;
type Answered = "ok" | Extract<Told, { readonly ok: false }>["code"];

/** What each answer says: that it is done; why it cannot be; that Cloudflare or the keyholder did not say, so that it
 *  may have been done; or that nothing was done now. */
function saidBy(answer: Answered): "done" | Because | "unanswered" | "not_now" {
  switch (answer) {
    case "ok":
      return "done";
    case "gateway-not-granted":
      return "declined";
    case "store-not-installed":
    case "lasting-key-absent":
    case "not-installed":
    case "keyholder-absent":
      return "not_installed";
    case "gateway-refused":
    case "address-not-public":
      return "refused";
    case "gateway-changed":
      return "changed_there";
    case "gateway-unavailable":
    case "keyholder-unreachable":
    case "answer-unreadable":
      return "unanswered";
    case "request-unknown":
      return "not_now";
    case "own-ai-name-malformed":
      throw new TypeError("ai-catalog: the keyholder did not take a name drawn here");
  }
}

/** Has the keyholder tell the gateway of an AI that is still to be told of, and records what came of it. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function tellGateway(state: AiState, ai: C.AiId): Promise<void> {
  const kept = keptFor(state, ai);
  const row = state.row(sql`SELECT own FROM ${OWN_AI} WHERE ai = ${ai}`);
  if (kept === null || kept.stage !== "to_be_told" || row === null) return;
  const { name } = kept;
  const { gateway } = state.given.reach;
  if (gateway === null) return putAnswer(state, name, null, "keyholder-absent");
  const asked = state.nowMs();
  // Of those that can make nothing any more, one says as much as all: that something may stand there.
  const old = kept.asks.filter((ask) => ask + LANDS_WITHIN < asked);
  const asks = [...old.slice(-1), ...kept.asks.filter((ask) => ask + LANDS_WITHIN >= asked), asked];
  // Written before it is asked, so that one whose answer is never recorded is known to have been made.
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  state.write(MACHINE, (put) =>
    put(sql`UPDATE ${AT_GATEWAY} SET asks = ${JSON.stringify(asks)}, next_ms = ${asked + RETRY} WHERE name = ${name}`),
  );
  const { address } = json<OwnStated>(row.own);
  const told = await gateway.tellGateway({ name, address });
  putAnswer(state, name, asked, told.ok ? "ok" : told.code);
}

/** Records the answer to an ask made at `asked`, `null` where nothing was asked. The AI may have been removed, and
 *  another ask answered, since. */
function putAnswer(state: AiState, name: OwnAiName, asked: number | null, answer: Answered): void {
  const said = saidBy(answer);
  const kept = keptBy(state, name);
  if (kept === null || said === "unanswered") return;
  const at = asked === null ? -1 : kept.asks.indexOf(asked);
  const now: Kept = {
    ...kept,
    asks: kept.asks.filter((_, place) => place !== at),
    stands: kept.stands || said === "done" || said === "changed_there",
  };
  const [stage, because] = after(now, said);
  state.write(MACHINE, (put) => {
    // Nothing of an AI removed meanwhile can stand there after all.
    if (stage === "to_be_taken_away" && !mayStand(now)) put(sql`DELETE FROM ${AT_GATEWAY} WHERE name = ${name}`);
    else
      put(
        sql`UPDATE ${AT_GATEWAY} SET state = ${stage}, because = ${because}, asks = ${JSON.stringify(now.asks)}, stands = ${now.stands ? 1 : 0} WHERE name = ${name}`,
      );
  });
}

/** Where an answer leaves an AI. That it was told outweighs another ask's refusal, whichever came first. */
function after({ stage, because }: Kept, said: "done" | Because | "not_now"): readonly [Stage, Because | null] {
  if (said === "done" && (stage === "to_be_told" || stage === "to_be_typed")) return ["told", null];
  if (said !== "done" && said !== "not_now" && stage === "to_be_told") return ["to_be_typed", said];
  return [stage, because];
}

// ---- taking it away ----

/** Whether an AI that takes a key came with a team's copy, so that what its earlier Civicsmith told isn't known. */
export function hasComeWithCopy(state: AiState, ai: C.AiId): boolean {
  const kept = keptFor(state, ai);
  return kept === null || kept.because === "put_back";
}

/** Records, as an AI is removed, that what the gateway was told of it is to be taken away, and answers its name; or
 *  `null` where nothing can have been told. */
export function putToBeTakenAway(state: AiState, put: Put, ai: C.AiId): OwnAiName | null {
  const kept = keptFor(state, ai);
  if (kept === null) return null;
  const { name } = kept;
  if (!mayStand(kept)) {
    put(sql`DELETE FROM ${AT_GATEWAY} WHERE name = ${name}`);
    return null;
  }
  put(
    sql`UPDATE ${AT_GATEWAY} SET state = ${"to_be_taken_away"}, since = ${state.now()}, because = NULL, next_ms = ${state.nowMs() + RETRY} WHERE name = ${name}`,
  );
  return name;
}

/** Has the keyholder take away what a removed AI's name stands for at the gateway, once no key is left that goes by it
 *  and no ask to tell of it can still arrive; and answers how far that is. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export async function takeAway(state: AiState, name: OwnAiName): Promise<"gone" | "to_be_taken_away" | "left"> {
  const kept = keptBy(state, name);
  if (kept === null) return "gone";
  if (kept.stage !== "to_be_taken_away") return "left";
  const now = state.nowMs();
  const wait = (until: number): "to_be_taken_away" => {
    state.write(MACHINE, (put) => put(sql`UPDATE ${AT_GATEWAY} SET next_ms = ${until} WHERE name = ${name}`));
    return "to_be_taken_away";
  };
  const leave = (): "left" => {
    state.write(MACHINE, (put) => put(sql`UPDATE ${AT_GATEWAY} SET state = ${"left"} WHERE name = ${name}`));
    return "left";
  };
  /** How far it is now, since the act and the upkeep may be at it together. */
  const howFar = () => {
    const stage = keptBy(state, name)?.stage ?? "gone";
    return stage === "gone" || stage === "left" ? stage : "to_be_taken_away";
  };
  const { gateway } = state.given.reach;
  if (gateway === null) return leave();
  const landed = Math.max(...kept.asks, Number.NEGATIVE_INFINITY) + LANDS_WITHIN;
  if (landed >= now) return wait(landed + 1);
  const { accounts } = state;
  if (accounts === null) return wait(now + RETRY);
  const plan = state.row(sql`SELECT plan FROM ${OWN_AI} WHERE ai = ${kept.ai}`)?.plan as C.AiPlanId;
  if (!accounts.keysGone(plan)) return Date.parse(kept.since) + KEYS_WITHIN <= now ? leave() : wait(now + RETRY);
  wait(now + RETRY);
  const done = await gateway.forgetAtGateway(name);
  const said = saidBy(done.ok ? "ok" : done.code);
  if (said === "unanswered" || said === "not_now" || howFar() === "gone") return howFar();
  if (said !== "done") return leave();
  state.write(MACHINE, (put) => put(sql`DELETE FROM ${AT_GATEWAY} WHERE name = ${name}`));
  return "gone";
}

// ---- for the upkeep ----

/** When there is next one to tell the gateway of, or to take away there, or `null`. */
export function nextAtGateway(state: AiState): number | null {
  const next = state.row(
    sql`SELECT MIN(next_ms) AS ms FROM ${AT_GATEWAY} WHERE state IN (${"to_be_told"}, ${"to_be_taken_away"})`,
  )?.ms;
  return next == null ? null : Number(next);
}

/** Goes on with every one that is due. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function goOnAtGateway(state: AiState): Promise<void> {
  const due = state.rows(
    sql`SELECT * FROM ${AT_GATEWAY} WHERE state IN (${"to_be_told"}, ${"to_be_taken_away"}) AND next_ms <= ${state.nowMs()} ORDER BY next_ms, name`,
  );
  for (const { ai, name, stage } of due.map(keptOf))
    if (stage === "to_be_told") await tellGateway(state, ai);
    else await takeAway(state, name);
}

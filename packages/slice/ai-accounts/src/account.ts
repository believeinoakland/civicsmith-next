// An account as its row stands, and an owner's list of accounts. What another owner's account needs to stand on a list
// (that it is opened, and its project not hidden) is judged at every look, from the instants kept.
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AiView, Catalog } from "./catalog.ts";
import { AI_ACCOUNT_ID } from "./declare.ts";
import { keyOf, memberOf, type OwnerKey, ownerOf, sameOwner } from "./owners.ts";
import { byName } from "./shapes.ts";
import { type AiState, json, jsonOrNull, type Put, textOrNull } from "./state.ts";
import { ACCOUNT, LISTED, ORDER_RULE } from "./tables.ts";
import { PAID_USES } from "./words.ts";

/** What a provider was last said to be doing, and the instant from which it is tried again. */
export type HealthHeld = {
  readonly state: "at_provider_limit" | "down";
  readonly since: Instant;
  readonly until: Instant | null;
  readonly over: number;
};

export type Account = {
  readonly account: C.AiAccountId;
  readonly owner: C.AccountOwner;
  readonly name: string;
  readonly plan: C.AiPlanId;
  readonly way: C.ConnectWay;
  readonly reference: C.SecretReference | null;
  readonly place: C.KeyPlace | null;
  readonly keyDue: C.KeyPlace | null;
  readonly secret: string | null;
  readonly secretEnds: Instant | null;
  readonly connection: C.Connection;
  readonly refusedAt: Instant | null;
  readonly generation: number;
  readonly connectedBy: Actor | null;
  readonly connected: Instant;
  readonly isOn: boolean;
  readonly wasEverOn: boolean;
  readonly uses: C.AccountUses;
  readonly exploring: C.Exploring;
  readonly openProjects: Instant | null;
  readonly openMembers: Instant | null;
  readonly limits: readonly C.AccountLimit[];
  readonly ais: readonly C.AiId[] | null;
  readonly warning: { readonly version: string; readonly by: Actor; readonly at: Instant } | null;
  readonly stop: C.AccountStop | null;
  readonly health: HealthHeld | null;
  readonly tested: { readonly at: Instant; readonly worked: boolean } | null;
  readonly removed: Instant | null;
  readonly removedWith: string | null;
};

function accountOf(state: AiState, row: Row): Account {
  const owner = ownerOf(String(row.owner));
  const connected = row.connected_at as Instant;
  // Their leaving destroyed what a member's sign-in was sealed as, and ends every way of theirs alike.
  // canon:szpcqh — A member is never deleted
  const left = owner.kind === "member" ? memberOf(state, owner.member).left : null;
  const hasLeft = left !== null && Date.parse(left) >= Date.parse(connected) && row.connection !== "not_needed";
  return {
    account: row.account as C.AiAccountId,
    owner,
    name: String(row.name),
    plan: row.plan as C.AiPlanId,
    way: row.way as C.ConnectWay,
    reference: jsonOrNull(row.reference),
    place: textOrNull(row.place),
    keyDue: textOrNull(row.key_due),
    secret: textOrNull(row.secret),
    secretEnds: textOrNull(row.secret_ends),
    connection: hasLeft ? "refused" : (row.connection as C.Connection),
    refusedAt: hasLeft ? (left as Instant) : textOrNull(row.refused_at),
    generation: Number(row.generation),
    connectedBy: textOrNull(row.connected_by),
    connected,
    isOn: Number(row.is_on) === 1,
    wasEverOn: row.first_on_at !== null,
    uses: json(row.uses),
    exploring: row.exploring as C.Exploring,
    openProjects: textOrNull(row.open_projects),
    openMembers: textOrNull(row.open_members),
    limits: json(row.limits),
    ais: jsonOrNull(row.ais),
    warning: jsonOrNull(row.warning),
    stop: jsonOrNull(row.stop),
    health: jsonOrNull(row.health),
    tested: jsonOrNull(row.tested),
    removed: textOrNull(row.removed_at),
    removedWith: textOrNull(row.removed_with),
  };
}

/** The account of the id, a removed one among them; `null` where there is none. */
export function heldAccount(state: AiState, id: string): Account | null {
  const row = state.row(sql`SELECT * FROM ${ACCOUNT} WHERE account = ${id}`);
  return row === null ? null : accountOf(state, row);
}

export function liveAccount(state: AiState, id: string): Account | null {
  const held = heldAccount(state, id);
  return held === null || held.removed !== null ? null : held;
}

const accountsWhere = (state: AiState, owner: C.AccountOwner): readonly Account[] =>
  state
    .rows(sql`SELECT * FROM ${ACCOUNT} WHERE owner = ${keyOf(owner)} ORDER BY connected_at, account`)
    .map((row) => accountOf(state, row));

export const liveAccounts = (state: AiState, owner: C.AccountOwner): readonly Account[] =>
  accountsWhere(state, owner).filter((held) => held.removed === null);

export const removedAccounts = (state: AiState, owner: C.AccountOwner): readonly C.RemovedAccount[] =>
  accountsWhere(state, owner).flatMap((held) =>
    held.removed === null ? [] : [{ account: held.account, name: held.name, plan: held.plan, removed: held.removed }],
  );

export const accountsOnPlan = (state: AiState, plan: C.AiPlanId): readonly Account[] =>
  state
    .rows(sql`SELECT * FROM ${ACCOUNT} WHERE plan = ${plan} AND removed_at IS NULL ORDER BY account`)
    .map((row) => accountOf(state, row));

/** Every live account of any owner but the team. */
export const accountsBeyondTeam = (state: AiState): readonly Account[] =>
  state
    .rows(sql`SELECT * FROM ${ACCOUNT} WHERE owner <> ${"team"} AND removed_at IS NULL ORDER BY account`)
    .map((row) => accountOf(state, row));

// ---- opened to others ----

/** Since when an account has stood open to other projects or to members, or `null` where it does not: it was never
 *  opened to them, it is a member's own, or its project is hidden now or was after it was opened. */
// canon:g9d4dd — A member's own subscription serves only that member
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function openFor(state: AiState, held: Account, to: "projects" | "members"): Instant | null {
  const opened = to === "projects" ? held.openProjects : held.openMembers;
  if (opened === null || held.owner.kind !== "project") return held.owner.kind === "member" ? null : opened;
  const hiding = state.given.hidden(held.owner.project);
  if (hiding === null || hiding.hidden) return null;
  return hiding.lastHidden !== null && Date.parse(opened) <= Date.parse(hiding.lastHidden) ? null : opened;
}

/** Since when a live account has stood open to another owner, or `null`. */
function openSince(state: AiState, held: Account, to: C.AccountOwner): Instant | null {
  if (to.kind === "team" || held.removed !== null || sameOwner(held.owner, to)) return null;
  return openFor(state, held, to.kind === "project" ? "projects" : "members");
}

/** Every account opened to an owner that they may add to their list. */
export const openedTo = (state: AiState, to: C.AccountOwner): readonly Account[] =>
  state
    .rows(
      sql`SELECT * FROM ${ACCOUNT} WHERE removed_at IS NULL AND (open_projects IS NOT NULL OR open_members IS NOT NULL) ORDER BY account`,
    )
    .map((row) => accountOf(state, row))
    .filter((held) => openSince(state, held, to) !== null);

// ---- an owner's list ----

type OwnersList = {
  readonly accounts: readonly Account[];
  readonly carriesOn: boolean;
  /** Rows of others' accounts that no longer stand on it, as what tells one leaving from another. */
  readonly left: readonly string[];
};

// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export function ownersList(state: AiState, owner: C.AccountOwner): OwnersList {
  const key = keyOf(owner);
  const accounts: Account[] = [];
  const left: string[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${LISTED} WHERE owner = ${key} ORDER BY place, account`)) {
    const held = heldAccount(state, String(row.account));
    const since = held === null ? null : openSince(state, held, owner);
    const isOwn = held !== null && sameOwner(held.owner, owner) && held.removed === null;
    if (held !== null && (isOwn || (since !== null && Date.parse(String(row.added_at)) >= Date.parse(since))))
      accounts.push(held);
    else left.push(sha256(`${key} ${row.account} ${row.added_at}`));
  }
  const rule = state.row(sql`SELECT carries_on FROM ${ORDER_RULE} WHERE owner = ${key}`);
  return { accounts, carriesOn: rule !== null && Number(rule.carries_on) === 1, left };
}

export const orderOf = (state: AiState, owner: C.AccountOwner): C.AccountOrder => {
  const { accounts, carriesOn } = ownersList(state, owner);
  return { owner, accounts: accounts.map((held) => held.account), carriesOn };
};

/** Puts an account last on an owner's list, or, on the team's while no administrator has ordered it, before the
 *  built-in AI's account the team was given. */
export function putLast(state: AiState, put: Put, owner: C.AccountOwner, account: C.AiAccountId): void {
  const key: OwnerKey = keyOf(owner);
  const isOrdered = state.row(sql`SELECT 1 AS held FROM ${ORDER_RULE} WHERE owner = ${key}`) !== null;
  put(
    sql`INSERT INTO ${LISTED} (owner, account, place, added_at) VALUES (${key}, ${account}, (SELECT COALESCE(MAX(place), 0) + 1 FROM ${LISTED} WHERE owner = ${key}), ${state.now()})
      ON CONFLICT (owner, account) DO UPDATE SET place = excluded.place, added_at = excluded.added_at`,
  );
  if (owner.kind === "team" && !isOrdered)
    put(
      sql`UPDATE ${LISTED} SET place = (SELECT MAX(place) + 1 FROM ${LISTED} WHERE owner = ${key})
        WHERE owner = ${key} AND account <> ${account} AND account IN (SELECT account FROM ${ACCOUNT} WHERE connected_by IS NULL)`,
    );
}

// ---- making and connecting ----

/** What an account presents to its provider, once connected. */
export type Presents =
  | { readonly way: "key" | "key_at_gateway" | "sign_in"; readonly place: C.KeyPlace }
  | { readonly way: "key_at_gateway"; readonly due: C.KeyPlace }
  | { readonly way: "sign_in"; readonly secret: string; readonly ends: Instant | null }
  | { readonly way: "reference"; readonly reference: C.SecretReference }
  | { readonly way: "built_in" };

const NEW_USES: string = JSON.stringify(byName(PAID_USES, (use) => use !== "standing"));

/** Records a new account, last on its owner's list, and answers its id. */
// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
export function putAccount(
  state: AiState,
  put: Put,
  made: {
    readonly owner: C.AccountOwner;
    readonly name: string;
    readonly plan: C.AiPlanId;
    readonly presents: Presents;
    readonly by: Actor | null;
    readonly isOn: boolean;
  },
): C.AiAccountId {
  const account: Id<"AIACCT"> = put.issue(AI_ACCOUNT_ID);
  const now = state.now();
  put(
    sql`INSERT INTO ${ACCOUNT} (account, owner, name, plan, way, connection, generation, connected_by, connected_at, is_on, first_on_at, uses, exploring, limits)
      VALUES (${account}, ${keyOf(made.owner)}, ${made.name}, ${made.plan}, ${made.presents.way}, ${"awaited"}, 0, ${made.by}, ${now}, ${made.isOn ? 1 : 0}, ${made.isOn ? now : null}, ${NEW_USES}, ${"no"}, ${"[]"})`,
  );
  putPresents(state, put, account, made.presents, made.by);
  putLast(state, put, made.owner, account);
  return account;
}

/** Records what an account presents now, in place of whatever it did; a key still to be entered is waited for, and what
 *  the account presented before goes on. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export function putPresents(state: AiState, put: Put, account: C.AiAccountId, presents: Presents, by: Actor | null) {
  if ("due" in presents) return put(sql`UPDATE ${ACCOUNT} SET key_due = ${presents.due} WHERE account = ${account}`);
  const place = "place" in presents ? presents.place : null;
  const secret = "secret" in presents ? presents.secret : null;
  const ends = "ends" in presents ? presents.ends : null;
  const reference = "reference" in presents ? JSON.stringify(presents.reference) : null;
  put(
    sql`UPDATE ${ACCOUNT} SET way = ${presents.way}, place = ${place}, key_due = NULL, secret = ${secret}, secret_ends = ${ends}, reference = ${reference},
        connection = ${presents.way === "built_in" ? "not_needed" : "held"}, refused_at = NULL, generation = generation + 1,
        connected_by = ${by}, connected_at = ${state.now()}, health = NULL
      WHERE account = ${account}`,
  );
}

// ---- as it is answered ----

/** The AIs an account serves, in its order: the order set, or every one its plan reaches, those listed since among
 *  them. */
export function servedBy(catalog: Catalog, held: Account): readonly AiView[] {
  const reached = catalog.reachedBy(held.plan);
  return held.ais === null ? reached : held.ais.flatMap((id) => reached.find((view) => view.ai === id) ?? []);
}

export const lineOf = (catalog: Catalog, held: Account): C.AccountLine => ({
  account: held.account,
  owner: held.owner,
  name: held.name,
  plan: held.plan,
  ais: servedBy(catalog, held).map((view) => view.ai),
  on: held.isOn,
});

/** How an account's provider stands at an instant: what was said of it holds only until it is tried again. */
export function healthOf(held: Account, now: number): C.AccountHealth {
  if (held.health === null || held.health.over <= now) return { state: "answering" };
  const { state, since, until } = held.health;
  return state === "down" ? { state, since } : { state, since, until };
}

export const wholeOf = (
  state: AiState,
  catalog: Catalog,
  held: Account,
  limits: readonly C.LimitStanding[],
): C.AiAccount => ({
  ...lineOf(catalog, held),
  way: held.way,
  reference: held.reference,
  place: held.place,
  keyDue: held.keyDue,
  connection: held.connection,
  connectedBy: held.connectedBy,
  connected: held.connected,
  uses: held.uses,
  exploring: held.exploring,
  openedTo: {
    projects: openFor(state, held, "projects") !== null,
    members: openFor(state, held, "members") !== null,
  },
  limits,
  warningAccepted: held.warning,
  stopped: held.stop,
  health: healthOf(held, state.nowMs()),
  tested: held.tested,
});

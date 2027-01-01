// An account as its row stands, and an owner's list of accounts. What another owner's account needs to stand on a list
// (that it is opened, and its project not hidden) is judged at every look, from the instants kept.
import type { ConnectionName } from "@civicsmith/fleet-keyholder";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { AI_ACCOUNT_ID } from "./declare.ts";
import { loanTo } from "./loans.ts";
import { openingGiven } from "./openings.ts";
import { keyOf, memberOf, type OwnerKey, ownerOf, sameOwner } from "./owners.ts";
import { json, jsonOrNull, MACHINE, type Put, textOrNull } from "./running.ts";
import { byName } from "./shapes.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, LISTED, LOAN, ORDER_RULE } from "./tables.ts";
import { type KeyWay, PAID_USES } from "./words.ts";

/** What a provider was said to be doing: since when, when that was last said, and the instant from which it is tried
 *  again. An account holds one of each state, since each ends in its own way and none ends another. */
export type HealthHeld = {
  readonly state: "at_provider_limit" | "no_credit" | "down";
  readonly since: Instant;
  readonly noted: Instant;
  readonly until: Instant | null;
  readonly over: number;
};

export type Account = {
  readonly account: C.AiAccountId;
  readonly owner: C.AccountOwner;
  readonly name: string;
  readonly plan: Catalog.AiPlanId;
  readonly way: Catalog.ConnectWay;
  readonly reference: C.SecretReference | null;
  readonly place: C.KeyPlace | null;
  readonly keyDue: C.KeyPlace | null;
  readonly dueWay: KeyWay | null;
  /** The provider's program, or the keyholder's provider, that its sign-in is with. */
  readonly route: string | null;
  /** The sealed secret that opens its sign-in in a provider's program. */
  readonly secret: string | null;
  /** The same sealed to the team, while the account is lent. */
  readonly loanSecret: string | null;
  readonly connectionName: ConnectionName | null;
  readonly federated: string | null;
  /** When what the keyholder holds for it ends by itself, where it said. */
  readonly endsAt: Instant | null;
  readonly connection: C.Connection;
  readonly refusedAt: Instant | null;
  readonly generation: number;
  readonly connectedBy: Actor | null;
  readonly connected: Instant;
  readonly isOn: boolean;
  readonly wasEverOn: boolean;
  /** The uses its owner, or its connecting, said something of. What stands of each is `usesOf`'s to say. */
  readonly said: Partial<C.AccountUses>;
  readonly exploring: C.Exploring;
  readonly openProjects: Instant | null;
  readonly openMembers: Instant | null;
  readonly limits: readonly C.AccountLimit[];
  readonly paysPastFree: C.FreeAmount["agreed"];
  readonly ais: readonly Catalog.AiId[] | null;
  readonly warning: { readonly version: string; readonly by: Actor; readonly at: Instant } | null;
  readonly stop: C.AccountStop | null;
  readonly health: readonly HealthHeld[];
  readonly tested: { readonly at: Instant; readonly worked: boolean } | null;
  readonly removed: Instant | null;
  readonly removedWith: string | null;
};

const NO_USES: C.AccountUses = byName(PAID_USES, () => false);

/** Which uses an account pays for now. One that nothing was said of, as by an account connected before there was such a
 *  use, is off, but for the looks through documents limited to some projects: those are on until its owner says
 *  otherwise, save on a member's own subscription, or on a member's own whose plan the list held doesn't tell of. */
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export function usesOf(catalog: Catalog.CatalogNow, { said, owner, plan }: Account): C.AccountUses {
  const kind = catalog.plan(plan)?.kind;
  const looks = owner.kind !== "member" || (kind !== undefined && kind !== "subscription");
  return { ...NO_USES, limited_look: looks, ...said };
}

function accountOf(state: AiState, row: Row): Account {
  const owner = ownerOf(String(row.owner));
  const connected = row.connected_at as Instant;
  // Their leaving destroyed what a member's sign-in was sealed as, and ends every way of theirs alike.
  // canon:szpcqh — A member is never deleted
  const left = owner.kind === "member" ? memberOf(state, owner.member).left : null;
  const hasLeft = left !== null && Date.parse(left) >= Date.parse(connected) && row.connection !== "not_needed";
  // A federated account is there for as long as the deployment names it for this owner.
  const isUnnamed =
    row.federated !== null && row.connection === "held" && federatedAs(state, owner, String(row.federated)) === null;
  const endsAt = textOrNull<Instant>(row.ends_at);
  const hasEnded = endsAt !== null && row.connection === "held" && Date.parse(endsAt) <= state.nowMs();
  const brokenAt = hasLeft
    ? (left as Instant)
    : isUnnamed
      ? (textOrNull<Instant>(row.unnamed_at) ?? connected)
      : hasEnded
        ? endsAt
        : null;
  return {
    account: row.account as C.AiAccountId,
    owner,
    name: String(row.name),
    plan: row.plan as Catalog.AiPlanId,
    way: row.way as Catalog.ConnectWay,
    reference: jsonOrNull(row.reference),
    place: textOrNull(row.place),
    keyDue: textOrNull(row.key_due),
    secret: textOrNull(row.secret),
    loanSecret: textOrNull(row.loan_secret),
    dueWay: textOrNull(row.due_way),
    route: textOrNull(row.route),
    connectionName: textOrNull(row.connection_name),
    federated: textOrNull(row.federated),
    endsAt,
    connection: brokenAt !== null ? "refused" : (row.connection as C.Connection),
    refusedAt: brokenAt ?? textOrNull(row.refused_at),
    generation: Number(row.generation),
    connectedBy: textOrNull(row.connected_by),
    connected,
    isOn: Number(row.is_on) === 1,
    wasEverOn: row.first_on_at !== null,
    said: json(row.uses),
    exploring: row.exploring as C.Exploring,
    openProjects: textOrNull(row.open_projects),
    openMembers: textOrNull(row.open_members),
    limits: json(row.limits),
    paysPastFree: jsonOrNull(row.pays_past_free),
    ais: jsonOrNull(row.ais),
    warning: jsonOrNull(row.warning),
    stop: jsonOrNull(row.stop),
    health: jsonOrNull(row.health) ?? [],
    tested: jsonOrNull(row.tested),
    removed: textOrNull(row.removed_at),
    removedWith: textOrNull(row.removed_with),
  };
}

/** The federated account the deployment names so for an owner, or `null`. */
export const federatedAs = (state: AiState, owner: C.AccountOwner, name: string): C.FederatedAccount | null =>
  state.given.reach.federated.find((one) => one.name === name && sameOwner(one.owner, owner)) ?? null;

/** Keeps, at a start, since when each federated account is named no more, and forgets it of one named again: what the
 *  deployment names changes with nothing but a start. */
export function noteUnnamed(state: AiState): void {
  for (const row of state.rows(
    sql`SELECT account, owner, federated, unnamed_at FROM ${ACCOUNT} WHERE federated IS NOT NULL AND removed_at IS NULL`,
  )) {
    const isNamed = federatedAs(state, ownerOf(String(row.owner)), String(row.federated)) !== null;
    if (isNamed !== (row.unnamed_at === null))
      state.write(MACHINE, (put) =>
        put(
          sql`UPDATE ${ACCOUNT} SET unnamed_at = ${isNamed ? null : state.now()} WHERE account = ${row.account ?? null}`,
        ),
      );
  }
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

export const accountsOnPlan = (state: AiState, plan: Catalog.AiPlanId): readonly Account[] =>
  state
    .rows(sql`SELECT * FROM ${ACCOUNT} WHERE plan = ${plan} AND removed_at IS NULL ORDER BY account`)
    .map((row) => accountOf(state, row));

/** Every live account of any owner but the team. */
export const accountsBeyondTeam = (state: AiState): readonly Account[] =>
  state
    .rows(sql`SELECT * FROM ${ACCOUNT} WHERE owner <> ${"team"} AND removed_at IS NULL ORDER BY account`)
    .map((row) => accountOf(state, row));

/** Every live account that is on and that its owner has explore. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const accountsExploring = (state: AiState): readonly Account[] =>
  state
    .rows(
      sql`SELECT * FROM ${ACCOUNT} WHERE is_on = 1 AND exploring <> ${"no"} AND removed_at IS NULL ORDER BY account`,
    )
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

/** Since when a live account has stood open to another owner, or `null`: a member's own to a project it is lent to. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
function openSince(state: AiState, held: Account, to: C.AccountOwner): Instant | null {
  if (to.kind === "team" || held.removed !== null || sameOwner(held.owner, to)) return null;
  if (held.owner.kind === "member")
    return to.kind === "project" ? (loanTo(state, held, to.project)?.since ?? null) : null;
  return openFor(state, held, to.kind === "project" ? "projects" : "members");
}

/** Every account opened to an owner that they may add to their list. */
export const openedTo = (state: AiState, to: C.AccountOwner): readonly Account[] =>
  state
    .rows(
      sql`SELECT * FROM ${ACCOUNT} WHERE removed_at IS NULL AND (open_projects IS NOT NULL OR open_members IS NOT NULL OR account IN (SELECT account FROM ${LOAN})) ORDER BY account`,
    )
    .map((row) => accountOf(state, row))
    .filter((held) => openSince(state, held, to) !== null);

// ---- an owner's list ----

/** One of others' that no longer stands on a list: what tells this leaving from another, the account, `null` once nothing
 *  is held of it, and whoever had it leave. */
type Left = { readonly left: string; readonly held: Account | null; readonly by: string | null };
type OwnersList = {
  readonly accounts: readonly Account[];
  readonly left: readonly Left[];
};

// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function ownersList(state: AiState, owner: C.AccountOwner): OwnersList {
  const key = keyOf(owner);
  const accounts: Account[] = [];
  const left: Left[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${LISTED} WHERE owner = ${key} ORDER BY place, account`)) {
    const held = heldAccount(state, String(row.account));
    const since = held === null ? null : openSince(state, held, owner);
    const isOwn = held !== null && sameOwner(held.owner, owner) && held.removed === null;
    if (held !== null && (isOwn || (since !== null && Date.parse(String(row.added_at)) >= Date.parse(since))))
      accounts.push(held);
    else left.push({ left: sha256(`${key} ${row.account} ${row.added_at}`), held, by: textOrNull(row.left_by) });
  }
  return { accounts, left };
}

/** Every account opened to an owner that isn't on its list. */
export function addable(state: AiState, owner: C.AccountOwner): readonly Account[] {
  const listed = new Set(ownersList(state, owner).accounts.map((held) => held.account));
  return openedTo(state, owner).filter((held) => !listed.has(held.account));
}

/** Keeps who had an account leave the lists of other owners: every one, those of one kind of owner, or one project's. One
 *  that had left before keeps whoever it was. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const putLeft = (put: Put, account: string, by: Actor, from: string = "%"): void =>
  put(
    sql`UPDATE ${LISTED} SET left_by = ${by} WHERE account = ${account} AND left_by IS NULL AND owner LIKE ${from} AND owner <> (SELECT owner FROM ${ACCOUNT} WHERE account = ${account})`,
  );

export const orderOf = (state: AiState, owner: C.AccountOwner): C.AccountOrder => ({
  owner,
  accounts: ownersList(state, owner).accounts.map((held) => held.account),
});

/** Puts an account last on an owner's list, or, on the team's while no administrator has ordered it, before the
 *  built-in AI's account the team was given. */
export function putLast(state: AiState, put: Put, owner: C.AccountOwner, account: C.AiAccountId): void {
  const key: OwnerKey = keyOf(owner);
  const isOrdered = state.row(sql`SELECT 1 AS held FROM ${ORDER_RULE} WHERE owner = ${key}`) !== null;
  put(
    sql`INSERT INTO ${LISTED} (owner, account, place, added_at) VALUES (${key}, ${account}, (SELECT COALESCE(MAX(place), 0) + 1 FROM ${LISTED} WHERE owner = ${key}), ${state.now()})
      ON CONFLICT (owner, account) DO UPDATE SET place = excluded.place, added_at = excluded.added_at, left_by = NULL`,
  );
  if (owner.kind === "team" && !isOrdered)
    put(
      sql`UPDATE ${LISTED} SET place = (SELECT MAX(place) + 1 FROM ${LISTED} WHERE owner = ${key})
        WHERE owner = ${key} AND account <> ${account} AND account IN (SELECT account FROM ${ACCOUNT} WHERE connected_by IS NULL)`,
    );
}

// ---- making and connecting ----

/** What an account presents to its provider, once connected, or the place its key is due in. */
export type Presents =
  | { readonly way: KeyWay; readonly place: C.KeyPlace }
  | { readonly way: KeyWay; readonly due: C.KeyPlace }
  | {
      readonly way: "program" | "program_key";
      readonly route: string;
      readonly secret: string;
      readonly loanSecret: string | null;
    }
  | {
      readonly way: "keyholder" | "keyholder_token";
      readonly route: string;
      readonly connectionName: ConnectionName;
      readonly endsAt: Instant | null;
    }
  | { readonly way: "federated"; readonly federated: string }
  | { readonly way: "reference"; readonly reference: C.SecretReference }
  | { readonly way: "built_in" };

/** The uses no account pays for until its owner switches them on, and those of which nothing is said as it is connected,
 *  since whether they are on goes by its plan (`usesOf`). */
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
const OFF_AT_FIRST: ReadonlySet<keyof C.AccountUses> = new Set(["standing", "reply"]);
const UNSAID: ReadonlySet<keyof C.AccountUses> = new Set(["limited_look"]);
const NEW_USES: string = JSON.stringify(
  byName(
    PAID_USES.filter((use) => !UNSAID.has(use)),
    (use) => !OFF_AT_FIRST.has(use),
  ),
);

/** Records a new account, last on its owner's list, and answers its id. */
// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
export function putAccount(
  state: AiState,
  put: Put,
  made: {
    readonly owner: C.AccountOwner;
    readonly name: string;
    readonly plan: Catalog.AiPlanId;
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
 *  the account presented before goes on. The built-in AI's account the team was given stays one that nobody connected,
 *  whoever connects it again, since an outside account goes before it for that. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export function putPresents(state: AiState, put: Put, account: C.AiAccountId, presents: Presents, by: Actor | null) {
  if ("due" in presents)
    return put(
      sql`UPDATE ${ACCOUNT} SET key_due = ${presents.due}, due_way = ${presents.way} WHERE account = ${account}`,
    );
  const place = "place" in presents ? presents.place : null;
  const route = "route" in presents ? presents.route : null;
  const secret = "secret" in presents ? presents.secret : null;
  const loanSecret = "loanSecret" in presents ? presents.loanSecret : null;
  const connection = "connectionName" in presents ? presents.connectionName : null;
  const endsAt = "endsAt" in presents ? presents.endsAt : null;
  const federated = "federated" in presents ? presents.federated : null;
  const reference = "reference" in presents ? JSON.stringify(presents.reference) : null;
  put(
    sql`UPDATE ${ACCOUNT} SET way = ${presents.way}, place = ${place}, key_due = NULL, due_way = NULL, route = ${route}, secret = ${secret}, loan_secret = ${loanSecret}, connection_name = ${connection}, ends_at = ${endsAt}, federated = ${federated}, unnamed_at = NULL, reference = ${reference},
        connection = ${presents.way === "built_in" ? "not_needed" : "held"}, refused_at = NULL, generation = generation + 1,
        connected_by = CASE WHEN connected_by IS NULL THEN NULL ELSE ${by} END, connected_at = ${state.now()}, health = NULL, tested = NULL
      WHERE account = ${account}`,
  );
}

/** Has an account whose key the gateway holds, or is to be given, wait to be connected again; what it presented is done
 *  away with by the caller, and answers whether it was one. */
export function putRefused(state: AiState, put: Put, { account, place, keyDue }: Account): boolean {
  if (place === null && keyDue === null) return false;
  put(
    sql`UPDATE ${ACCOUNT} SET connection = ${"refused"}, refused_at = ${state.now()}, place = NULL, key_due = NULL, due_way = NULL WHERE account = ${account}`,
  );
  return true;
}

// ---- as it is answered ----

/** The AIs an account serves, each as it asks it, in its order: the order set, or every one its plan reaches, those
 *  listed since among them. */
export function servedBy(catalog: Catalog.CatalogNow, held: Account): readonly Catalog.AskedAi[] {
  const reached = catalog.asked(held);
  return held.ais === null ? reached : held.ais.flatMap((id) => reached.find((one) => one.ai === id) ?? []);
}

export const lineOf = (catalog: Catalog.CatalogNow, held: Account): C.AccountLine => ({
  account: held.account,
  owner: held.owner,
  name: held.name,
  plan: held.plan,
  ais: servedBy(catalog, held).map((one) => one.ai),
  on: held.isOn,
});

// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export function isWarningAccepted(catalog: Catalog.CatalogNow, held: Account): boolean {
  const warning = catalog.plan(held.plan)?.trainsOnContent ?? null;
  return warning === null || warning.version === held.warning?.version;
}

/** Of several troubles at once, which is told: the one that waiting for the provider ends last. */
const TOLD_FIRST: readonly HealthHeld["state"][] = ["no_credit", "at_provider_limit", "down"];

/** How an account's provider stands at an instant: what was said of it holds only until it is tried again. */
export function healthOf(held: Account, now: number): C.AccountHealth {
  const [told] = held.health
    .filter(({ over }) => over > now)
    .sort((a, b) => TOLD_FIRST.indexOf(a.state) - TOLD_FIRST.indexOf(b.state));
  if (told === undefined) return { state: "answering" };
  const { state, since, until } = told;
  return state === "at_provider_limit" ? { state, since, until } : { state, since };
}

export const wholeOf = (
  state: AiState,
  catalog: Catalog.CatalogNow,
  held: Account,
  { limits, free, lentTo }: Pick<C.AiAccount, "limits" | "free" | "lentTo">,
): C.AiAccount => ({
  ...lineOf(catalog, held),
  way: held.way,
  reference: held.reference,
  federated: held.federated,
  endsAt: held.endsAt,
  place: held.place,
  keyDue: held.keyDue,
  connection: held.connection,
  connectedBy: held.connectedBy,
  connected: held.connected,
  uses: usesOf(catalog, held),
  exploring: held.exploring,
  unattended: catalog.unattended(held),
  openedTo: {
    projects: openFor(state, held, "projects") !== null,
    members: openFor(state, held, "members") !== null,
  },
  lentTo,
  limits,
  free,
  warningAccepted: held.warning,
  stopped: held.stop,
  health: healthOf(held, state.nowMs()),
  tested: held.tested,
  opening: openingGiven(state, held),
});

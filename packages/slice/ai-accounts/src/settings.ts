// An owner's settings, each by name, and the record of every change: the team's in a table that travels to
// administrators, a project's in one that goes with the project, a member's in their own.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf, TEAM } from "./owners.ts";
import { type AiState, json, type Put, textOrNull } from "./state.ts";
import { CHANGE, MEMBER_SETTING, PROJECT_CHANGE, PROJECT_SETTING, TEAM_SETTING } from "./tables.ts";
import { CHECKS } from "./words.ts";

/** Each setting's name and what it holds; one never set has no row. */
type Settings = {
  readonly assistant: C.AssistantReach;
  readonly allowed: readonly C.AiId[] | null;
  readonly counts: boolean;
  readonly retests: boolean;
  readonly kept_away: { readonly on: boolean; readonly reason: string | null };
  readonly prefers: C.AiId | null;
  readonly ranking: readonly C.AiAccountId[] | null;
  readonly suggestions: boolean;
} & { readonly [K in C.PrivacyCheck]: boolean };

export type Held<T> = { readonly value: T; readonly by: Actor; readonly at: Instant };

const placeOf = (owner: C.AccountOwner): { readonly table: TableDeclaration; readonly owner: string } =>
  owner.kind === "team"
    ? { table: TEAM_SETTING, owner: "team" }
    : owner.kind === "project"
      ? { table: PROJECT_SETTING, owner: owner.project }
      : { table: MEMBER_SETTING, owner: owner.member };

export function setting<K extends keyof Settings>(
  state: AiState,
  of: C.AccountOwner,
  name: K,
): Held<Settings[K]> | null {
  const { table, owner } = placeOf(of);
  const row = state.row(sql`SELECT value, set_by, set_at FROM ${table} WHERE owner = ${owner} AND name = ${name}`);
  return row === null ? null : { value: json(row.value), by: row.set_by as Actor, at: row.set_at as Instant };
}

export function putSetting<K extends keyof Settings>(
  state: AiState,
  put: Put,
  of: C.AccountOwner,
  name: K,
  value: Settings[K],
  by: Actor,
): void {
  const { table, owner } = placeOf(of);
  put(
    sql`INSERT INTO ${table} (owner, name, value, set_by, set_at) VALUES (${owner}, ${name}, ${JSON.stringify(value)}, ${by}, ${state.now()})
      ON CONFLICT (owner, name) DO UPDATE SET value = excluded.value, set_by = excluded.set_by, set_at = excluded.set_at`,
  );
}

/** Records one change to an owner's AI, never with a secret. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export function putChange(
  state: AiState,
  put: Put,
  of: C.AccountOwner,
  by: Actor,
  what: C.AiChange["what"],
  account: C.AiAccountId | null,
  set: JsonValue,
): void {
  const { table, owner } =
    of.kind === "project" ? { table: PROJECT_CHANGE, owner: of.project } : { table: CHANGE, owner: keyOf(of) };
  put.add(table, {
    change: state.draw("change"),
    owner,
    made_by: by,
    at: state.now(),
    what,
    account,
    set_to: JSON.stringify(set),
  });
}

/** A page of an owner's changes, the newest first; a position no change of theirs has is malformed. */
export function changesOf(state: AiState, of: C.AccountOwner, after: C.ChangesAfter | null, limit: number) {
  const { table, owner } =
    of.kind === "project" ? { table: PROJECT_CHANGE, owner: of.project } : { table: CHANGE, owner: keyOf(of) };
  const from =
    after === null
      ? null
      : state.row(sql`SELECT write_order FROM ${table} WHERE change = ${after} AND owner = ${owner}`);
  if (after !== null && from === null) return refuse("arguments_malformed");
  const before = from === null ? Number.MAX_SAFE_INTEGER : Number(from.write_order);
  const rows = state.rows(
    sql`SELECT * FROM ${table} WHERE owner = ${owner} AND write_order < ${before} ORDER BY write_order DESC LIMIT ${limit + 1}`,
  );
  const shown = rows.slice(0, limit);
  return accept({
    changes: shown.map(
      (row): C.AiChange => ({
        by: row.made_by as Actor,
        at: row.at as Instant,
        what: row.what as C.AiChange["what"],
        account: textOrNull<C.AiAccountId>(row.account),
        set: json<JsonValue>(row.set_to),
      }),
    ),
    next: rows.length > limit ? (textOrNull<C.ChangesAfter>(shown.at(-1)?.change) ?? null) : null,
  });
}

// ---- keeping away ----

/** Whether an owner's material is kept away, by whom, when and why. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export function keptAway(state: AiState, of: C.AccountOwner): C.KeptAway {
  const held = setting(state, of, "kept_away");
  if (held === null) return { on: false, by: null, at: null, reason: null };
  // A row that does not say so in so many words cannot be read, and is not taken as "no".
  if (typeof held.value.on !== "boolean") throw new TypeError("ai-accounts: a keep-away setting does not read");
  return { on: held.value.on, by: held.by, at: held.at, reason: held.value.reason };
}

/** Everything kept from AI now, or `null` when it cannot be read. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function keptNow(state: AiState): { readonly team: boolean; readonly projects: readonly ProjectId[] } | null {
  try {
    const projects = state
      .rows(sql`SELECT owner FROM ${PROJECT_SETTING} WHERE name = ${"kept_away"} ORDER BY owner`)
      .map((row) => String(row.owner) as ProjectId)
      .filter((project) => keptAway(state, { kind: "project", project }).on);
    return { team: keptAway(state, TEAM).on, projects };
  } catch {
    return null;
  }
}

// ---- checks ----

/** The checks in force for some work: the team's bind everyone, a project's what is done in it, a member's their own.
 *  All are the team's until an administrator says otherwise. */
// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export function checksFor(state: AiState, project: ProjectId | null, member: Actor | null): readonly C.CheckStanding[] {
  return CHECKS.map((check) => {
    const by: ("team" | "project" | "member")[] = [];
    if (setting(state, TEAM, check)?.value !== false) by.push("team");
    if (project !== null && setting(state, { kind: "project", project }, check)?.value === true) by.push("project");
    if (member !== null && setting(state, { kind: "member", member }, check)?.value === true) by.push("member");
    return { check, required: by.length > 0, by };
  });
}

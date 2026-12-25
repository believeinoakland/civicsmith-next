// An owner's settings, each by name, and the record of every change: the team's and the projects' in tables that travel
// to administrators, a project's going with it in a purge, a member's in their own.
import type { ProjectId } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TEAM } from "./owners.ts";
import { type AiState, json, type Put } from "./state.ts";
import { CHANGE, MEMBER_SETTING, PROJECT_CHANGE, PROJECT_SETTING, TEAM_SETTING } from "./tables.ts";

/** Each setting's name and what it holds; one never set has no row. */
type Settings = {
  readonly allowed: readonly C.AiId[] | null;
  readonly retests: boolean;
  readonly kept_away: { readonly on: boolean; readonly reason: string | null };
};

type Held<T> = { readonly value: T; readonly by: Actor; readonly at: Instant };

export const placeOf = (owner: C.SettingsOwner): { readonly table: TableDeclaration; readonly owner: string } =>
  owner.kind === "team"
    ? { table: TEAM_SETTING, owner: "team" }
    : owner.kind === "project"
      ? { table: PROJECT_SETTING, owner: owner.project }
      : { table: MEMBER_SETTING, owner: owner.member };

export function setting<K extends keyof Settings>(
  state: AiState,
  of: C.SettingsOwner,
  name: K,
): Held<Settings[K]> | null {
  const { table, owner } = placeOf(of);
  const row = state.row(sql`SELECT value, set_by, set_at FROM ${table} WHERE owner = ${owner} AND name = ${name}`);
  return row === null ? null : { value: json(row.value), by: row.set_by as Actor, at: row.set_at as Instant };
}

export function putSetting<K extends keyof Settings>(
  state: AiState,
  put: Put,
  of: C.SettingsOwner,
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

// ---- the record of changes ----

/** Where an owner's changes are recorded, and by what key. */
const changesTo = (of: C.SettingsOwner): { readonly table: TableDeclaration; readonly owner: string } =>
  of.kind === "project"
    ? { table: PROJECT_CHANGE, owner: of.project }
    : { table: CHANGE, owner: of.kind === "team" ? "team" : `member:${of.member}` };

/** Records one change to an owner's AI, never with a secret. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export function putChange(
  state: AiState,
  put: Put,
  of: C.SettingsOwner,
  by: Actor,
  what: C.CatalogChange["what"],
  set: JsonValue,
): void {
  const { table, owner } = changesTo(of);
  put.add(table, {
    change: state.draw("change"),
    owner,
    made_by: by,
    at: state.now(),
    what,
    set_to: JSON.stringify(set),
  });
}

/** A page of an owner's changes, the newest first; `null` from a change none of theirs has the name of. Their instants
 *  are written alike, so they are in order as text. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export function changesOf(
  state: AiState,
  of: C.SettingsOwner,
  from: C.ChangesFrom,
  limit: number,
): readonly C.CatalogChange[] | null {
  const { table, owner } = changesTo(of);
  let [until, before]: readonly [string | null, number] = [null, 0];
  if (from !== "newest" && "noLaterThan" in from)
    [until, before] = [instantAt(Date.parse(from.noLaterThan), "millisecond"), Number.MAX_SAFE_INTEGER];
  else if (from !== "newest") {
    const row = state.row(sql`SELECT at, write_order FROM ${table} WHERE change = ${from.after} AND owner = ${owner}`);
    if (row === null) return null;
    [until, before] = [String(row.at), Number(row.write_order)];
  }
  const rows =
    until === null
      ? state.rows(sql`SELECT * FROM ${table} WHERE owner = ${owner} ORDER BY at DESC, write_order DESC LIMIT ${limit}`)
      : state.rows(
          sql`SELECT * FROM ${table} WHERE owner = ${owner} AND at <= ${until} AND (at < ${until} OR write_order < ${before})
            ORDER BY at DESC, write_order DESC LIMIT ${limit}`,
        );
  return rows.map((row) => ({
    change: String(row.change),
    by: row.made_by as Actor,
    at: row.at as Instant,
    what: row.what as C.CatalogChange["what"],
    set: json<JsonValue>(row.set_to),
  }));
}

// ---- keeping away ----

/** Whether an owner's material is kept away, by whom, when and why. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export function keptAway(state: AiState, of: C.SettingsOwner): C.KeptAway {
  const held = setting(state, of, "kept_away");
  if (held === null) return { on: false, by: null, at: null, reason: null };
  // A row that does not say so in so many words cannot be read, and is not taken as "no".
  if (typeof held.value.on !== "boolean") throw new TypeError("ai-catalog: a keep-away setting does not read");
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

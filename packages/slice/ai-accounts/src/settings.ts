// The settings of the team and of members, each by name; and the record of every change, a project's going with it in a
// purge. What an owner allows, requires and keeps away is the catalog's, and a page of changes holds its beside these.
import { compareInstants, type Instant, type JsonValue, parseInstant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf } from "./owners.ts";
import { json, type Put, textOrNull } from "./running.ts";
import type { AiState } from "./state.ts";
import { CHANGE, MEMBER_SETTING, PROJECT_CHANGE, TEAM_SETTING } from "./tables.ts";

/** Each setting's name and what it holds; one never set has no row. */
type Settings = {
  readonly assistant: C.AssistantReach;
  readonly prefers: Catalog.AiId | null;
  readonly ranking: readonly C.AiAccountId[] | null;
  readonly suggestions: boolean;
};

export type Held<T> = { readonly value: T; readonly by: Actor; readonly at: Instant };

/** Whose a setting is: a project has none here. */
type SettingOf = Exclude<C.AccountOwner, { readonly kind: "project" }>;
const placeOf = (owner: SettingOf): { readonly table: TableDeclaration; readonly owner: string } =>
  owner.kind === "team" ? { table: TEAM_SETTING, owner: "team" } : { table: MEMBER_SETTING, owner: owner.member };

export function setting<K extends keyof Settings>(state: AiState, of: SettingOf, name: K): Held<Settings[K]> | null {
  const { table, owner } = placeOf(of);
  const row = state.row(sql`SELECT value, set_by, set_at FROM ${table} WHERE owner = ${owner} AND name = ${name}`);
  return row === null ? null : { value: json(row.value), by: row.set_by as Actor, at: row.set_at as Instant };
}

export function putSetting<K extends keyof Settings>(
  state: AiState,
  put: Put,
  of: SettingOf,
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

// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const wantsSuggestions = (state: AiState, member: Actor): boolean =>
  setting(state, { kind: "member", member }, "suggestions")?.value === true;

/** Where an owner's changes are kept, and by which key. */
const changesOn = (of: C.AccountOwner): { readonly table: TableDeclaration; readonly owner: string } =>
  of.kind === "project" ? { table: PROJECT_CHANGE, owner: of.project } : { table: CHANGE, owner: keyOf(of) };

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
  const { table, owner } = changesOn(of);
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

/** The member who last set whether an owner's account explores, or `null` where a purge took the record of it. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export function exploringSetBy(state: AiState, of: C.AccountOwner, account: C.AiAccountId): Actor | null {
  const { table, owner } = changesOn(of);
  const row = state.row(
    sql`SELECT made_by FROM ${table} WHERE owner = ${owner} AND account = ${account} AND what = ${"exploring_set"} ORDER BY write_order DESC LIMIT 1`,
  );
  return row === null ? null : (row.made_by as Actor);
}

/** The last change of a page: when it was made, which package holds it, and its name there. */
type Last = { readonly at: Instant; readonly holder: "accounts" | "catalog"; readonly name: string };
type Placed = Last & { readonly change: C.AiChange };

const markOf = ({ holder, at, name }: Last): C.ChangesAfter => `${holder} ${at} ${name}` as C.ChangesAfter;
function lastIn(mark: C.ChangesAfter): Last | null {
  const [holder, given, name, ...more] = mark.split(" ");
  const at = parseInstant(given);
  if ((holder !== "accounts" && holder !== "catalog") || !at.ok || name === undefined || more.length > 0) return null;
  return { holder, at: at.value, name };
}

/** This package's changes to an owner's AI made after none of a mark's, the newest first, or `null` where the mark names
 *  one of this package's that is none of the owner's. Their instants are written alike, so they are in order as text. */
function ownAfter(
  state: AiState,
  of: C.AccountOwner,
  { at, holder, name }: Last | { readonly at: null; readonly holder: null; readonly name: null },
  limit: number,
): readonly Placed[] | null {
  const { table, owner } = changesOn(of);
  // Of one instant this package's come first, so after one of the catalog's only those made before are left.
  let before = 0;
  if (holder === "accounts") {
    const row = state.row(
      sql`SELECT write_order FROM ${table} WHERE change = ${name} AND owner = ${owner} AND at = ${at}`,
    );
    if (row === null) return null;
    before = Number(row.write_order);
  }
  return state
    .rows(
      sql`SELECT * FROM ${table} WHERE owner = ${owner} AND (${at} IS NULL OR at < ${at} OR (at = ${at} AND write_order < ${before}))
        ORDER BY at DESC, write_order DESC LIMIT ${limit}`,
    )
    .map((row) => ({
      at: row.at as Instant,
      holder: "accounts",
      name: String(row.change),
      change: {
        by: row.made_by as Actor,
        at: row.at as Instant,
        what: row.what as C.AiChange["what"],
        account: textOrNull<C.AiAccountId>(row.account),
        set: json<JsonValue>(row.set_to),
      },
    }));
}

/** A page of the changes to an owner's AI, this package's and the catalog's in one order, the newest first: of one
 *  instant this package's before the other's. A mark no change of theirs has is malformed. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export function changesOf(state: AiState, of: C.AccountOwner, after: C.ChangesAfter | null, limit: number) {
  const last = after === null ? null : lastIn(after);
  if (after !== null && last === null) return refuse("arguments_malformed");
  const own = ownAfter(state, of, last ?? { at: null, holder: null, name: null }, limit + 1);
  const from = last === null ? "newest" : last.holder === "catalog" ? { after: last.name } : { noLaterThan: last.at };
  const theirs = state.catalog.changes(of, from, limit + 1);
  if (own === null || theirs === null) return refuse("arguments_malformed");
  const all = [
    ...own,
    ...theirs.map(
      ({ change, ...one }): Placed => ({
        at: one.at,
        holder: "catalog",
        name: change,
        change: { ...one, account: null },
      }),
    ),
    // Each side's stand in order already, and a sort leaves those that compare alike as they stood.
  ].sort((a, b) => compareInstants(b.at, a.at));
  const page = all.slice(0, limit);
  const end = page.at(-1);
  return accept({
    changes: page.map(({ change }) => change),
    next: all.length > limit && end !== undefined ? markOf(end) : null,
  });
}

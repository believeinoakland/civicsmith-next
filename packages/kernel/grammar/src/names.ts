// Object type names, schema stamps and the team slug.
import type {
  ObjectTypeName,
  Outcome,
  SchemaStamp,
  StampMalformed,
  TeamSlug,
  TeamSlugMalformed,
  TypeNameMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const TYPE_NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const STAMP = /^([a-z0-9]+(?:_[a-z0-9]+)*)@([1-9]\d*)$/;
const TEAM_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseObjectTypeName(value: unknown): Outcome<ObjectTypeName, TypeNameMalformed> {
  return typeof value === "string" && TYPE_NAME.test(value)
    ? accept(value as ObjectTypeName)
    : refuse("type_name_malformed");
}

// canon:a7ncz0 — The id grammar
const LEGACY_SPELLINGS: ReadonlyMap<string, string> = new Map([
  ["focus", "inquiry"],
  ["problem", "inquiry"],
]);

// canon:a7ncz0 — The id grammar
export function normalizeObjectType(name: ObjectTypeName): ObjectTypeName {
  return (LEGACY_SPELLINGS.get(name) ?? name) as ObjectTypeName;
}

// canon:8hnf6q — Schema stamp
export function parseSchemaStamp(value: unknown): Outcome<SchemaStamp, StampMalformed> {
  const m = typeof value === "string" ? STAMP.exec(value) : null;
  const version = m === null ? Number.NaN : Number(m[2]);
  if (m === null || !Number.isSafeInteger(version)) return refuse("stamp_malformed");
  return accept({ type: m[1] as ObjectTypeName, version });
}

// canon:8hnf6q — Schema stamp
export function writeSchemaStamp(stamp: SchemaStamp): string {
  return `${stamp.type}@${stamp.version}`;
}

export function parseTeamSlug(value: unknown): Outcome<TeamSlug, TeamSlugMalformed> {
  return typeof value === "string" && TEAM_SLUG.test(value) ? accept(value as TeamSlug) : refuse("team_slug_malformed");
}

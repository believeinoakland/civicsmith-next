// A reader's own lens, read from outside: every field of its form, and none beside.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { AppliedStatement, Axis } from "@civicsmith/slice-basis";
import type { LensStatement } from "@civicsmith/slice-case-document";
import type { Lens, LensMalformed, OwnApplication, StatementRef } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** Answers `null` for a value of the form, or the path of the first field that is not. */
type Form = (value: unknown, at: string) => string | null;
type Row = Readonly<Record<string, unknown>>;

const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);
const below = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);
const holds =
  (test: (value: unknown) => boolean): Form =>
  (value, at) =>
    test(value) ? null : at;

const text = holds((value) => typeof value === "string");
const filled = holds((value) => typeof value === "string" && value.trim() !== "");
const place = holds((value) => Number.isSafeInteger(value) && (value as number) >= 0);
const oneOf = <T extends string>(words: Readonly<Record<T, true>>): Form =>
  holds((value) => typeof value === "string" && Object.hasOwn(words, value));

const object =
  <T>(fields: { readonly [K in keyof T]-?: Form }): Form =>
  (value, at) => {
    if (!isRow(value)) return at;
    for (const [name, form] of Object.entries(fields) as [string, Form][]) {
      const bad = Object.hasOwn(value, name) ? form(value[name], below(at, name)) : below(at, name);
      if (bad !== null) return bad;
    }
    for (const name of Object.keys(value)) if (!Object.hasOwn(fields, name)) return below(at, name);
    return null;
  };

/** A list, no two of whose entries have one key. */
const list =
  (form: Form, keyOf: ((one: Row) => unknown) | null = null): Form =>
  (value, at) => {
    if (!Array.isArray(value)) return at;
    const seen = new Set<unknown>();
    for (const [i, one] of (value as readonly unknown[]).entries()) {
      const bad = form(one, `${at}[${i}]`);
      if (bad !== null) return bad;
      if (keyOf === null) continue;
      const key = keyOf(one as Row);
      if (seen.has(key)) return `${at}[${i}]`;
      seen.add(key);
    }
    return null;
  };

const EFFECTS: Readonly<Record<AppliedStatement["effect"]["did"], Form>> = {
  lowered: object<Extract<AppliedStatement["effect"], { did: "lowered" }>>({
    did: text,
    axis: oneOf<Axis>({ capture: true, connection: true, testimony: true }),
    to: oneOf({ A: true, B: true, C: true, D: true }),
  }),
  excluded: object<{ did: "excluded" }>({ did: text }),
  inference_refused: object<{ did: "inference_refused" }>({ did: text }),
};
const effect: Form = (value, at) => {
  if (!isRow(value)) return at;
  const did = value["did"];
  return typeof did === "string" && Object.hasOwn(EFFECTS, did)
    ? EFFECTS[did as keyof typeof EFFECTS](value, at)
    : below(at, "did");
};

type OwnLens = Extract<Lens, { is: "own" }>;
const LENSES: Readonly<Record<Lens["is"], Form>> = {
  as_published: object<{ is: "as_published" }>({ is: text }),
  removed: object<{ is: "removed" }>({ is: text }),
  own: object<OwnLens>({
    is: text,
    keeps: list(filled, (one) => one),
    statements: list(
      object<OwnLens["statements"][number]>({
        id: filled,
        kind: oneOf<LensStatement["kind"]>({ scrutiny: true, inference: true, pattern: true }),
        subject: text,
        text,
      }),
      (one) => one["id"],
    ),
    applications: list(
      object<OwnApplication>({
        finding: filled,
        leg: place,
        by: object<StatementRef>({ of: oneOf<StatementRef["of"]>({ case: true, reader: true }), statement: filled }),
        effect,
      }),
    ),
  }),
};

export function readLens(value: unknown): Outcome<Lens, LensMalformed, { readonly at: string }> {
  const is = isRow(value) ? value["is"] : null;
  if (typeof is !== "string" || !Object.hasOwn(LENSES, is)) return refuse("lens_malformed", { at: "is" });
  const at = LENSES[is as Lens["is"]](value, "");
  return at === null ? accept(value as Lens) : refuse("lens_malformed", { at });
}

// The shapes every answer shares: a refusal, an undetermined answer with its reason, and a note.
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type {
  EdtfFeature,
  Note,
  NoteCode,
  Reason,
  ReasonCode,
  Refusal,
  RefusalCode,
  Undetermined,
  UndeterminedCode,
} from "../contract.ts";

export function refuse<C extends RefusalCode>(
  code: C,
  value?: string,
  more?: { readonly feature?: EdtfFeature; readonly part?: string },
): Refusal<C> {
  return { refused: code, ...(value === undefined ? {} : { value }), ...(more ?? {}) };
}

export const reason = (code: ReasonCode, fills: Record<string, string> = {}): Reason => ({ code, fills });
export const note = (code: NoteCode, fills: Record<string, string> = {}): Note => ({ code, fills });

/** An undetermined answer; reasons after the first ride in `also`. */
export function undetermined<C extends UndeterminedCode>(
  code: C,
  why: Reason,
  more: readonly Reason[] = [],
  field?: string,
): Undetermined<C> {
  return {
    undetermined: true,
    code,
    why,
    ...(more.length ? { also: more } : {}),
    ...(field === undefined ? {} : { field }),
  };
}

export const isRefusal = (r: unknown): r is Refusal =>
  typeof r === "object" && r !== null && typeof (r as { refused?: unknown }).refused === "string";

export const isUndetermined = (r: unknown): r is Undetermined =>
  typeof r === "object" && r !== null && (r as { undetermined?: unknown }).undetermined === true;

export const isNo = (r: unknown): r is Refusal | Undetermined => isRefusal(r) || isUndetermined(r);

/** A plain JSON object read from a view, or null. */
export type Obj = { readonly [k: string]: unknown };
export const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
export const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);
export const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** A value read from a view, as JSON; a field not stated is null. */
export const json = (v: unknown): JsonValue => (v === undefined ? null : (v as JsonValue));

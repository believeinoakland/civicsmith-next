// Reading the combined view: its sections are plain JSON of any shape, so every read here checks the shape it needs
// and treats anything else as absent. Nothing is cached between calls (a compiled pattern lives for one call).
import { type IdSpace, idSpaces, type JsonValue } from "@civicsmith/found-jurisdictions";
import type { Jurisdiction } from "../contract.ts";

export type Obj = { readonly [key: string]: JsonValue };
type Rec = { readonly [key: string]: JsonValue | undefined };

export const isObj = (v: JsonValue | undefined): v is Obj => v != null && typeof v === "object" && !Array.isArray(v);
export const arr = (v: JsonValue | undefined): readonly JsonValue[] => (Array.isArray(v) ? v : []);
export const objs = (v: JsonValue | undefined): readonly Obj[] => arr(v).filter(isObj);
export const own = (o: Rec, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
export const field = (o: Rec, k: string): JsonValue | undefined => (own(o, k) ? o[k] : undefined);
export const str = (v: JsonValue | undefined): string | null => (typeof v === "string" ? v : null);

export const isSpace = (space: string): space is IdSpace => (idSpaces as readonly string[]).includes(space);

/** The view's entry for one space, or an empty entry when the view gives none. */
export function spaceEntry(j: Jurisdiction, space: IdSpace): Obj {
  const all = field(j.view, "spaces");
  if (!isObj(all)) return {};
  const s = field(all, space);
  return isObj(s) ? s : {};
}

/** A space's forms that name themselves, in the view's order. */
export const formsOf = (j: Jurisdiction, space: IdSpace): readonly Obj[] =>
  objs(field(spaceEntry(j, space), "forms")).filter((f) => typeof field(f, "form") === "string");

/** How a pattern is applied: to the whole value, as a prefix to remove, or anywhere (as over an address's path). */
export type Mode = "whole" | "start" | "find" | "all";

/** A profile's pattern `{re, flags?}` compiled for one use, or null when it is not one or does not compile. Only the
 *  flags `i` and `u` are honored, as the profile's validator allows. */
export function compile(p: JsonValue | undefined, mode: Mode): RegExp | null {
  if (!isObj(p)) return null;
  const re = str(field(p, "re"));
  if (re === null) return null;
  const flags = (str(field(p, "flags")) ?? "").replace(/[^iu]/g, "");
  const source = mode === "whole" ? `^(?:${re})$` : mode === "start" ? `^(?:${re})` : re;
  try {
    return new RegExp(source, mode === "all" ? `g${[...new Set(flags)].join("")}` : [...new Set(flags)].join(""));
  } catch {
    return null;
  }
}

/** The value a form reads, with its cleaning applied: prefixes stripped, white space removed or collapsed, upper case
 *  when asked. */
function cleaned(form: Obj, value: string): string {
  let v = value.trim();
  const c = isObj(field(form, "clean")) ? (field(form, "clean") as Obj) : {};
  for (const p of arr(field(c, "strip"))) {
    const re = compile(p, "start");
    if (re) v = v.replace(re, "").trim();
  }
  v = field(c, "spaces") === "remove" ? v.replace(/\s+/g, "") : v.replace(/\s+/g, " ");
  if (field(c, "upper") === true) v = v.toUpperCase();
  return v;
}

/** The normal form a match gives: the listed parts, each a literal or a capture group with its padding or case removed,
 *  so only formatting is removed and no digit is ever changed. Null when a part is malformed or the result is empty. */
export function normalOf(parts: JsonValue | undefined, m: RegExpExecArray): string | null {
  const list = Array.isArray(parts) && parts.length ? parts : [{ group: 0 }];
  let out = "";
  for (const part of list) {
    if (typeof part === "string") {
      out += part;
      continue;
    }
    if (!isObj(part)) return null;
    const g = field(part, "group");
    let s = typeof g === "number" ? m[g] : typeof g === "string" ? m.groups?.[g] : undefined;
    if (s === undefined) s = str(field(part, "default")) ?? "";
    if (field(part, "unpad") === true) s = s.replace(/^0+(?=.)/, "");
    if (field(part, "upper") === true) s = s.toUpperCase();
    out += s;
  }
  return out || null;
}

/** A value read in one form: its normal form when it has the form's whole shape, else null. */
export function matchForm(form: Obj, value: string): string | null {
  const re = compile(field(form, "pattern"), "whole");
  if (!re) return null;
  const m = re.exec(cleaned(form, value));
  return m ? normalOf(field(form, "normal"), m) : null;
}

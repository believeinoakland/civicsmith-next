// Whether an address asks by a person's name: its path and its query, decoded and folded, read for the names the
// registry holds for people. Pure.
import { decoded } from "./address.ts";

/** A text's words, folded: without accents, in small letters, parted at whatever is no letter or digit. */
export const wordsOf = (text: string): readonly string[] =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");

/** What an address asks by: the words of each part of its path and of each value of its query. */
export type Asks = { readonly parts: readonly (readonly string[])[]; readonly values: readonly (readonly string[])[] };

export function asksOf(address: string): Asks {
  const [, path = "", query = ""] = /^[a-z]+:\/\/[^/?#]*([^?#]*)(?:\?([^#]*))?/i.exec(address) ?? [];
  const values = query.split("&").map((pair) => pair.slice(pair.indexOf("=") + 1));
  const read = (parts: readonly string[]) =>
    parts.map((part) => wordsOf(decoded(part))).filter(({ length }) => length > 0);
  return { parts: read(path.split("/")), values: read(values) };
}

const same = (one: readonly string[], other: readonly string[]): boolean =>
  one.length === other.length && [...one].sort().join(" ") === [...other].sort().join(" ");

/** Whether an address asks by one name. Where it is a register's answer for one identifier, a name may stand beside
 *  that identifier, unless it is a whole value of the query. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export function asksByName({ parts, values }: Asks, name: readonly string[], besideIdentifier: boolean): boolean {
  if (name.length === 0) return false;
  if (besideIdentifier) return values.some((value) => same(value, name));
  const all = [...parts, ...values];
  if (name.length === 1) return all.some((part) => same(part, name));
  const words = new Set(all.flat());
  return name.every((word) => words.has(word));
}

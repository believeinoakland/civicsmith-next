// What an address is made of: its host, the parts of its path, and the values and the fields of its query. Pure.

/** The platform's own reader of addresses, the part of it used here. */
declare const URL: {
  new (address: string): { readonly host: string; readonly pathname: string; readonly search: string };
  canParse(address: string): boolean;
};
const parsedAs = (address: string) => (URL.canParse(address) ? new URL(address) : null);
export const isAddress = (text: string): boolean => parsedAs(text) !== null;
/** An address's host; of a text that is none, the text itself. */
export const hostOf = (address: string): string => parsedAs(address)?.host ?? address;

/** Undoes what an address escapes, a value escaped twice too; what is no escape stays as it stands. */
export function unescaped(part: string): string {
  let now = part;
  for (let i = 0; i < 2; i += 1)
    now = now.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) => {
      try {
        return decodeURIComponent(escaped);
      } catch {
        return escaped;
      }
    });
  return now;
}

/** What an address asks: the parts of its path; the values of its query, one with no name counted as a value; and the
 *  names of the query's fields. */
export function askedBy(address: string): {
  readonly path: readonly string[];
  readonly query: readonly string[];
  readonly fields: readonly string[];
} {
  const parsed = parsedAs(address);
  if (parsed === null) return { path: [], query: [], fields: [] };
  const { pathname, search } = parsed;
  const pairs = search
    .slice(1)
    .split("&")
    .filter((pair) => pair !== "")
    .map((pair) => pair.replaceAll("+", " "));
  const values = pairs.map((pair) => pair.slice(pair.indexOf("=") + 1));
  const fields = pairs.filter((pair) => pair.includes("=")).map((pair) => pair.slice(0, pair.indexOf("=")));
  return {
    path: pathname
      .split("/")
      .filter((part) => part !== "")
      .map(unescaped),
    query: values.map(unescaped),
    fields: fields.map(unescaped),
  };
}

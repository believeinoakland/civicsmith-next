// What the program that keeps keys and sign-ins sends the browser back with, in the query of the team's own address.

import type { KeyReturned, ProgramReturned, Returned } from "@civicsmith/fleet-keyholder";

type NamesOf<T> = T extends unknown ? keyof T : never;
type Name = NamesOf<Returned | KeyReturned | ProgramReturned>;
/** What each name of such a query says: what it is of, or what came of it. */
const NAMES: Readonly<Record<Name, "of" | "came">> = {
  connection: "of",
  place: "of",
  test: "of",
  lasting: "of",
  signIn: "of",
  receipt: "came",
  given: "came",
  refused: "came",
};
const isName = (name: string): name is Name => Object.hasOwn(NAMES, name);
/** The longest such a query may be. */
const QUERY_MOST = 2_000;

/** The query without its `?`, where it is one that program writes, by its names alone: one thing that came, of one thing at
 *  most; `null` for any other. Whether what it says is so, nothing here can tell. */
export function broughtIn(search: string): string | null {
  const query = search.replace(/^\?/, "");
  const names = [...new URLSearchParams(query).keys()];
  if (query.length > QUERY_MOST || !names.every(isName)) return null;
  const count = (what: "of" | "came"): number => names.filter((name) => NAMES[name] === what).length;
  // Only a refusal can be of nothing that program could tell.
  const isWhole = count("came") === 1 && (count("of") === 1 || (count("of") === 0 && names.includes("refused")));
  return isWhole ? query : null;
}

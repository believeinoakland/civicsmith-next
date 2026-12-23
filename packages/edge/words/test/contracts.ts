// What the other packages' contracts declare, read from their text: each exported type, and the codes written in it. The
// compiler checks the types this package binds; this finds the ones it was never told of.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PACKAGES = fileURLToPath(new URL("../../../", import.meta.url));

/** A package: its tier and folder, its name, whether it has code, and its contract's text. */
export type Pkg = { readonly at: string; readonly name: string; readonly hasCode: boolean; readonly contract: string };

/** Whether any contract item is bound to code: a contract whose items are only declared has none yet. */
const isBuilt = (folder: string, contract: string): boolean =>
  existsSync(`${folder}/src`) && /from "\.\/src\//.test(contract);

/** Every package below the edge. */
export const packages: readonly Pkg[] = readdirSync(PACKAGES)
  .filter((tier) => tier !== "edge")
  .flatMap((tier) =>
    readdirSync(`${PACKAGES}${tier}`)
      .map((folder) => ({ tier, folder, path: `${PACKAGES}${tier}/${folder}` }))
      .filter(({ path }) => existsSync(`${path}/contract.ts`))
      .map(({ tier, folder, path }) => {
        const contract = readFileSync(`${path}/contract.ts`, "utf8");
        return {
          at: `${tier}/${folder}`,
          name: `@civicsmith/${tier}-${folder}`,
          hasCode: isBuilt(path, contract),
          contract,
        };
      }),
  );

/** The text with every comment taken out, its strings left alone. */
const uncommented = (text: string): string =>
  text.replace(/"(?:[^"\\\n]|\\.)*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (one) => (one.startsWith('"') ? one : " "));

/** Where the bracket opened at `from` closes. */
function closing(text: string, from: number): number {
  let depth = 0;
  for (let at = from; at < text.length; at++) {
    const one = text[at] as string;
    if ("<([{".includes(one)) depth++;
    else if (")]}".includes(one) || (one === ">" && text[at - 1] !== "=")) depth--;
    if (depth === 0) return at;
  }
  return text.length;
}

/** The arguments of a generic, by the commas at its own depth. */
function argumentsOf(inner: string): string[] {
  const found: string[] = [];
  let one = "";
  for (let at = 0; at < inner.length; at++) {
    if ("<([{".includes(inner[at] as string)) {
      const end = closing(inner, at);
      one += inner.slice(at, end + 1);
      at = end;
    } else if (inner[at] === ",") {
      found.push(one);
      one = "";
    } else one += inner[at];
  }
  return [...found, one];
}

/** A type's text without the names that are written as text and are no codes: a brand, an id's prefix, a property
 *  picked, left out or read by name, and what is taken from or kept of another type. */
function withoutNames(text: string): string {
  const named = /\b(Branded|Named|Id|IdKind|Pick|Omit|Extract|Exclude|At)</g;
  let made = "";
  let from = 0;
  for (let match = named.exec(text); match !== null; match = named.exec(text)) {
    const open = match.index + match[0].length - 1;
    if (match.index < from) continue;
    const end = closing(text, open);
    const [first = ""] = argumentsOf(text.slice(open + 1, end));
    made += text.slice(from, match.index);
    if (match[1] !== "Id" && match[1] !== "IdKind" && match[1] !== "Named") made += ` ${withoutNames(first)} `;
    from = end + 1;
    named.lastIndex = from;
  }
  return (made + text.slice(from)).replace(/\[\s*"[^"]*"(?:\s*\|\s*"[^"]*")*\s*\]/g, " ").replace(/`[^`]*`/g, " ");
}

/** Each exported type of a contract that writes codes, with them. */
export function codeTypes(contract: string): ReadonlyMap<string, readonly string[]> {
  const found = new Map<string, readonly string[]>();
  const text = uncommented(contract);
  const starts = [...text.matchAll(/^(?:export|declare|type|interface|const|import)\b/gm)].map(({ index }) => index);
  for (const [n, start] of starts.entries()) {
    const statement = text.slice(start, starts[n + 1] ?? text.length);
    const [head, name] = /^export (?:type|interface) (\w+)/.exec(statement) ?? [];
    if (head === undefined || name === undefined) continue;
    const codes = [...withoutNames(statement.slice(head.length)).matchAll(/"([^"]*)"/g)].map(
      ([, code]) => code as string,
    );
    if (codes.length > 0) found.set(name, [...new Set(codes)]);
  }
  return found;
}

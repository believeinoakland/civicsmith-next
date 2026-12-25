// What the other packages' contracts declare, read from their text: each exported type, and the codes written in it. The
// compiler checks the types this package binds; this finds the ones it was never told of.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PACKAGES = fileURLToPath(new URL("../../../", import.meta.url));

/** A package: its tier and folder, its name, whether its contract stands whole, with its code, and its contract's text. */
export type Pkg = { readonly at: string; readonly name: string; readonly hasCode: boolean; readonly contract: string };

/** Whether a contract stands whole: an item is bound to code, or it holds types of its own and nothing that waits for
 *  code. One whose items are only declared has none yet, and one that only passes items on writes no code of its own. */
const isBuilt = (contract: string): boolean =>
  /from "\.\/src\//.test(contract) || (/^export type \w/m.test(contract) && !/^export declare /m.test(contract));

/** The folders of the tier `edges`: the composition root and the browser tool's entry, distribution, the walks, the
 *  words and the interface. Nothing below them imports one, and this package neither; one that says anything asks this
 *  package for the words, and binds its own codes to them itself. */
// canon:5nqts2 — Edge packages
// canon:shz139 — Edges: words, the interface, the composition root and distribution; nothing imports them
const EDGES: readonly string[] = ["app", "dist", "e2e", "edge", "ui"];

/** The one package of the edges worded as those below them are: it runs beside the record, and has ops, refusals and
 *  kinds of item, as a slice has. */
// canon:epwtsj — `ui/feed`: the feed and the task inbox
const FEED = "ui/feed";

/** Whether a package whose folder lies in `tier` stands below the edges, so that its codes get their words here. */
export const isBelowTheEdges = (tier: string): boolean => !EDGES.includes(tier);

/** Every package below the edges, and the feed. */
export const packages: readonly Pkg[] = readdirSync(PACKAGES).flatMap((tier) =>
  readdirSync(`${PACKAGES}${tier}`)
    .filter((folder) => isBelowTheEdges(tier) || `${tier}/${folder}` === FEED)
    .map((folder) => ({ tier, folder, path: `${PACKAGES}${tier}/${folder}` }))
    .filter(({ path }) => existsSync(`${path}/contract.ts`))
    .map(({ tier, folder, path }) => {
      const contract = readFileSync(`${path}/contract.ts`, "utf8");
      return {
        at: `${tier}/${folder}`,
        name: `@civicsmith/${tier}-${folder}`,
        hasCode: isBuilt(contract),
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

/** What one type of a contract writes itself: its codes, and the names of the types it is made of. */
export type Written = { readonly codes: readonly string[]; readonly names: readonly string[] };

/** Every type of a contract, exported or not, and every op, whose answer may write codes of its own: by its name, with
 *  what is written in it. An op stands under its item's name. */
export function writtenIn(contract: string): ReadonlyMap<string, Written> {
  const found = new Map<string, Written>();
  const text = uncommented(contract);
  const starts = [...text.matchAll(/^(?:export|declare|type|interface|const|import)\b/gm)].map(({ index }) => index);
  for (const [n, start] of starts.entries()) {
    const statement = text.slice(start, starts[n + 1] ?? text.length);
    const [head, type] = /^(?:export |declare )*(?:type|interface) (\w+)/.exec(statement) ?? [];
    const [opHead, op] = /^export (?:declare )?const (\w+): Op(?=<)/.exec(statement) ?? [];
    const name = type ?? op;
    if (name === undefined) continue;
    const body =
      head === undefined
        ? (argumentsOf(statement.slice((opHead?.length ?? 0) + 1, closing(statement, opHead?.length ?? 0)))[1] ?? "")
        : statement.slice(head.length);
    const codes = [...withoutNames(body).matchAll(/"([^"]*)"/g)].map(([, code]) => code as string);
    found.set(name, { codes: [...new Set(codes)], names: [...body.matchAll(/\b[A-Z]\w*/g)].map(([one]) => one) });
  }
  return found;
}

/** The types of a contract that a source names, as `Standing.State`, and those they are made of; one that another
 *  package passes on is named through that package too. */
export function namedBy(source: string, { name }: Pkg, written: ReadonlyMap<string, Written>): ReadonlySet<string> {
  const found = new Set<string>();
  const passers = packages.filter(({ contract }) =>
    new RegExp(`^export (?:type )?\\{[^}]*\\} from "${name}";`, "m").test(contract),
  );
  const open: string[] = [];
  for (const from of [name, ...passers.map((one) => one.name)]) {
    const [, alias] = new RegExp(`import type \\* as (\\w+) from "${from}"`).exec(source) ?? [];
    if (alias === undefined) continue;
    for (const [, one] of source.matchAll(new RegExp(`\\b${alias}\\.(\\w+)`, "g"))) open.push(one as string);
  }
  for (let one = open.pop(); one !== undefined; one = open.pop()) {
    const of = written.get(one);
    if (of === undefined || found.has(one)) continue;
    found.add(one);
    open.push(...of.names);
  }
  return found;
}

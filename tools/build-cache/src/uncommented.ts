// The code of a contract without its comments, and without the space and line breaks between its parts that say nothing,
// so that a contract that is only reworded reruns no test (harvest map §6 item 470).

type Node = {
  readonly kind: number;
  readonly end: number;
  readonly getChildren: (of: Node) => readonly Node[];
  readonly getStart: (of: Node) => number;
};
type Compiler = {
  readonly SyntaxKind: Readonly<Record<string, number>>;
  readonly createScanner: (target: number, skipTrivia: boolean, variant: number, text: string) => Scanner;
};
type Scanner = { readonly scan: () => number; readonly getTokenText: () => string };
type Tree = string | readonly Tree[];

const { compiler, parse } = (await import(new URL("../../canon/cli/extract.mjs", import.meta.url).href)) as {
  compiler: () => Compiler;
  parse: (text: string, path: string) => Node;
};

const known = new Map<string, string>();

/** What a text of TypeScript says but for its comments: its words and signs as the parser finds and groups them, those
 *  within quotes as they are written. A group is told apart from the same words in two, which a line break may part. */
export function uncommented(text: string): string {
  const before = known.get(text);
  if (before !== undefined) return before;
  const { SyntaxKind: kinds, createScanner } = compiler();
  const within = (kind: number, first: string, last: string): boolean =>
    kind >= (kinds[first] ?? Number.NaN) && kind <= (kinds[last] ?? Number.NaN);
  const file = parse(text, "contract.ts");
  let read = 0;
  // What the parser passed over beside comments and space, such as the sign that stands for a body left out.
  const passedOver = (to: number): string[] => {
    const scanner = createScanner(99, false, 0, text.slice(read, to));
    const found: string[] = [];
    for (let kind = scanner.scan(); kind !== kinds.EndOfFileToken; kind = scanner.scan())
      if (!within(kind, "FirstTriviaToken", "LastTriviaToken")) found.push(scanner.getTokenText());
    return found;
  };
  const treeOf = (node: Node): Tree[] => {
    const parts = node.getChildren(file).filter(({ kind }) => !within(kind, "FirstJSDocNode", "LastJSDocNode"));
    if (parts.length > 0) return [parts.flatMap(treeOf)];
    const start = node.getStart(file);
    const told = [...passedOver(start), text.slice(start, node.end)];
    read = Math.max(read, node.end);
    return told;
  };
  const said = JSON.stringify(treeOf(file));
  known.set(text, said);
  return said;
}
